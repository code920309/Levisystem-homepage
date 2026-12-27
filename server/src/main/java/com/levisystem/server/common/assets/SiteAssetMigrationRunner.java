package com.levisystem.server.common.assets;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.ArrayList;
import java.util.HexFormat;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

/** One-shot, resumable migration of current site image files and CMS image references. */
@Component
@ConditionalOnProperty(name = "app.site-assets.migrate", havingValue = "true")
public class SiteAssetMigrationRunner implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(SiteAssetMigrationRunner.class);
    private static final Pattern LOCAL_IMAGE_PATH = Pattern.compile(
            "(?<![A-Za-z0-9:/])/(?:images|uploads)/[A-Za-z0-9._/-]+\\.(?i:jpg|jpeg|png|gif|webp)");
    private static final List<ContentTable> CONTENT_TABLES = List.of(
            new ContentTable("product", "product_id", "PRODUCT"),
            new ContentTable("project_case", "case_id", "PROJECT"),
            new ContentTable("technology_post", "tech_id", "TECH"),
            new ContentTable("news_post", "post_id", "NEWS"));

    private final JdbcClient jdbc;
    private final SupabaseStorageClient storage;
    private final TransactionTemplate transaction;
    private final Path publicImagesDirectory;
    private final Path uploadDirectory;
    private final List<Path> sourceDirectories;

    public SiteAssetMigrationRunner(
            JdbcClient jdbc,
            SupabaseStorageClient storage,
            PlatformTransactionManager transactionManager,
            @Value("${app.site-assets.public-dir:../client/public/images}") String publicImagesDirectory,
            @Value("${app.upload-dir:uploads}") String uploadDirectory,
            @Value("${app.site-assets.source-dirs:../client/src,db}") String sourceDirectories) {
        this.jdbc = jdbc;
        this.storage = storage;
        this.transaction = new TransactionTemplate(transactionManager);
        this.publicImagesDirectory = Path.of(publicImagesDirectory).toAbsolutePath().normalize();
        this.uploadDirectory = Path.of(uploadDirectory).toAbsolutePath().normalize();
        this.sourceDirectories = java.util.Arrays.stream(sourceDirectories.split(","))
                .map(String::trim)
                .filter(value -> !value.isEmpty())
                .map(Path::of)
                .map(Path::toAbsolutePath)
                .map(Path::normalize)
                .toList();
    }

    @Override
    public void run(ApplicationArguments args) throws Exception {
        List<ContentRecord> content = readContentRecords();
        Map<String, Path> sourceFiles = inventoryFiles(content);
        Set<String> cmsReferences = new LinkedHashSet<>();
        for (ContentRecord record : content) {
            cmsReferences.addAll(extractLocalImagePaths(record.thumbnailUrl()));
            cmsReferences.addAll(extractLocalImagePaths(record.body()));
        }
        Map<String, StoredAsset> storedAssets = uploadAndCatalog(sourceFiles, cmsReferences);

        int[] counts = { 0, 0 };
        transaction.executeWithoutResult(status -> {
            for (ContentRecord record : content) {
                counts[0] += updateContent(record, storedAssets);
                counts[1] += linkMediaAssets(record, storedAssets);
            }
        });

        log.info("Site image migration complete: {} files cataloged, {} content records updated, {} media links registered.",
                storedAssets.size(), counts[0], counts[1]);
    }

    private List<ContentRecord> readContentRecords() {
        List<ContentRecord> records = new ArrayList<>();
        for (ContentTable table : CONTENT_TABLES) {
            String sql = "select " + table.idColumn() + " as owner_id, thumbnail_url, body from " + table.name();
            records.addAll(jdbc.sql(sql)
                    .query((rs, row) -> new ContentRecord(
                            table,
                            rs.getLong("owner_id"),
                            rs.getString("thumbnail_url"),
                            rs.getString("body")))
                    .list());
        }
        return records;
    }

    private Map<String, Path> inventoryFiles(List<ContentRecord> content) throws IOException {
        if (!Files.isDirectory(publicImagesDirectory)) {
            throw new IllegalStateException("Site image directory does not exist: " + publicImagesDirectory);
        }

        Set<String> referencedPaths = sourceReferences();
        for (ContentRecord record : content) {
            referencedPaths.addAll(extractLocalImagePaths(record.thumbnailUrl()));
            referencedPaths.addAll(extractLocalImagePaths(record.body()));
        }

        Map<String, Path> availableImages = new TreeMap<>();
        try (var paths = Files.walk(publicImagesDirectory)) {
            paths.filter(Files::isRegularFile)
                    .filter(path -> !Files.isSymbolicLink(path))
                    .filter(SiteAssetMigrationRunner::isImage)
                    .forEach(path -> availableImages.put(
                            "/images/" + toPosix(publicImagesDirectory.relativize(path)),
                            path.toAbsolutePath().normalize()));
        }

        Map<String, Path> files = new TreeMap<>();
        for (String sourcePath : referencedPaths) {
            if (sourcePath.startsWith("/images/")) {
                Path image = availableImages.get(sourcePath);
                if (image == null) {
                    throw new IllegalStateException(
                            "An image referenced by site content is missing locally: " + sourcePath);
                }
                files.put(sourcePath, image);
            } else if (sourcePath.startsWith("/uploads/")) {
                Path upload = resolveUpload(sourcePath);
                if (!Files.isRegularFile(upload) || Files.isSymbolicLink(upload) || !isImage(upload)) {
                    throw new IllegalStateException(
                            "An image referenced by CMS content is missing locally: " + sourcePath);
                }
                files.put(sourcePath, upload);
            }
        }
        if (files.isEmpty()) {
            throw new IllegalStateException("No site images were found to migrate.");
        }
        return files;
    }

    private Set<String> sourceReferences() throws IOException {
        Set<String> references = new LinkedHashSet<>();
        for (Path directory : sourceDirectories) {
            if (!Files.isDirectory(directory)) {
                throw new IllegalStateException("Site image reference directory does not exist: " + directory);
            }
            try (var files = Files.walk(directory)) {
                for (Path file : files.filter(Files::isRegularFile).filter(SiteAssetMigrationRunner::isTextSource).toList()) {
                    for (String sourcePath : extractLocalImagePaths(Files.readString(file, StandardCharsets.UTF_8))) {
                        if (sourcePath.startsWith("/images/")) references.add(sourcePath);
                    }
                }
            }
        }
        return references;
    }

    private Path resolveUpload(String sourcePath) {
        String relativePath = sourcePath.substring("/uploads/".length());
        Path file = uploadDirectory.resolve(relativePath).normalize();
        if (!file.startsWith(uploadDirectory) || relativePath.contains("/")) {
            throw new IllegalStateException("An uploaded image path is invalid: " + sourcePath);
        }
        return file;
    }

    private Map<String, StoredAsset> uploadAndCatalog(
            Map<String, Path> sourceFiles,
            Set<String> cmsReferences) throws IOException {
        Map<String, StoredAsset> assets = new LinkedHashMap<>();
        for (Map.Entry<String, Path> entry : sourceFiles.entrySet()) {
            String sourcePath = entry.getKey();
            Path file = entry.getValue();
            byte[] bytes = Files.readAllBytes(file);
            String fileName = file.getFileName().toString();
            String mimeType = mimeType(file);
            String objectPath = "site" + sourcePath;
            String publicUrl = storage.publicUrl(objectPath);
            if (publicUrl.length() > 255 && cmsReferences.contains(sourcePath)) {
                throw new IllegalStateException(
                        "The public image URL exceeds media_asset.file_url capacity: " + sourcePath);
            }
            String checksum = sha256(bytes);

            storage.upload(objectPath, bytes, mimeType);
            jdbc.sql("""
                    insert into site_asset (
                        source_path, storage_path, public_url, file_name, mime_type, byte_size, sha256, migrated_at
                    ) values (
                        :sourcePath, :storagePath, :publicUrl, :fileName, :mimeType, :byteSize, :sha256, CURRENT_TIMESTAMP
                    )
                    on conflict (source_path) do update set
                        storage_path = excluded.storage_path,
                        public_url = excluded.public_url,
                        file_name = excluded.file_name,
                        mime_type = excluded.mime_type,
                        byte_size = excluded.byte_size,
                        sha256 = excluded.sha256,
                        migrated_at = CURRENT_TIMESTAMP
                    """)
                    .param("sourcePath", sourcePath)
                    .param("storagePath", objectPath)
                    .param("publicUrl", publicUrl)
                    .param("fileName", fileName)
                    .param("mimeType", mimeType)
                    .param("byteSize", (long) bytes.length)
                    .param("sha256", checksum)
                    .update();
            assets.put(sourcePath, new StoredAsset(sourcePath, fileName, mimeType, publicUrl));
        }
        return assets;
    }

    private int updateContent(ContentRecord record, Map<String, StoredAsset> assets) {
        String thumbnailUrl = replacePaths(record.thumbnailUrl(), assets);
        String body = replacePaths(record.body(), assets);
        if (java.util.Objects.equals(record.thumbnailUrl(), thumbnailUrl)
                && java.util.Objects.equals(record.body(), body)) {
            return 0;
        }

        ContentTable table = record.table();
        jdbc.sql("update " + table.name() + " set thumbnail_url = :thumbnailUrl, body = :body where "
                + table.idColumn() + " = :ownerId")
                .param("thumbnailUrl", thumbnailUrl)
                .param("body", body)
                .param("ownerId", record.ownerId())
                .update();
        return 1;
    }

    private int linkMediaAssets(ContentRecord record, Map<String, StoredAsset> assets) {
        Set<String> references = new LinkedHashSet<>(extractLocalImagePaths(record.thumbnailUrl()));
        references.addAll(extractLocalImagePaths(record.body()));
        int linked = 0;
        int sortOrder = 0;
        for (String sourcePath : references) {
            StoredAsset asset = assets.get(sourcePath);
            if (asset == null) continue;
            ContentTable table = record.table();
            jdbc.sql("""
                    update media_asset
                       set file_name = :fileName, file_url = :publicUrl, mime_type = :mimeType
                     where owner_type = :ownerType and owner_id = :ownerId and file_url = :sourcePath
                    """)
                    .param("fileName", asset.fileName())
                    .param("publicUrl", asset.publicUrl())
                    .param("mimeType", asset.mimeType())
                    .param("ownerType", table.ownerType())
                    .param("ownerId", record.ownerId())
                    .param("sourcePath", sourcePath)
                    .update();
            linked += jdbc.sql("""
                    insert into media_asset (owner_type, owner_id, file_name, file_url, mime_type, sort_order)
                    select :ownerType, :ownerId, :fileName, :publicUrl, :mimeType, :sortOrder
                     where not exists (
                         select 1 from media_asset
                          where owner_type = :ownerType and owner_id = :ownerId and file_url = :publicUrl
                     )
                    """)
                    .param("ownerType", table.ownerType())
                    .param("ownerId", record.ownerId())
                    .param("fileName", asset.fileName())
                    .param("publicUrl", asset.publicUrl())
                    .param("mimeType", asset.mimeType())
                    .param("sortOrder", sortOrder++)
                    .update();
        }
        return linked;
    }

    private static String replacePaths(String value, Map<String, StoredAsset> assets) {
        if (value == null || value.isEmpty()) return value;
        Matcher matcher = LOCAL_IMAGE_PATH.matcher(value);
        StringBuffer updated = new StringBuffer();
        while (matcher.find()) {
            StoredAsset asset = assets.get(matcher.group());
            if (asset == null) continue;
            matcher.appendReplacement(updated, Matcher.quoteReplacement(asset.publicUrl()));
        }
        matcher.appendTail(updated);
        return updated.toString();
    }

    private static Set<String> extractLocalImagePaths(String value) {
        Set<String> paths = new LinkedHashSet<>();
        if (value == null || value.isEmpty()) return paths;
        Matcher matcher = LOCAL_IMAGE_PATH.matcher(value);
        while (matcher.find()) {
            paths.add(matcher.group());
        }
        return paths;
    }

    private static boolean isImage(Path path) {
        String name = path.getFileName().toString().toLowerCase(java.util.Locale.ROOT);
        return name.endsWith(".jpg") || name.endsWith(".jpeg") || name.endsWith(".png")
                || name.endsWith(".gif") || name.endsWith(".webp");
    }

    private static boolean isTextSource(Path path) {
        String name = path.getFileName().toString().toLowerCase(java.util.Locale.ROOT);
        return name.endsWith(".js") || name.endsWith(".jsx") || name.endsWith(".ts")
                || name.endsWith(".tsx") || name.endsWith(".css") || name.endsWith(".json")
                || name.endsWith(".sql") || name.endsWith(".html");
    }

    private static String mimeType(Path path) {
        String name = path.getFileName().toString().toLowerCase(java.util.Locale.ROOT);
        if (name.endsWith(".jpg") || name.endsWith(".jpeg")) return "image/jpeg";
        if (name.endsWith(".png")) return "image/png";
        if (name.endsWith(".gif")) return "image/gif";
        if (name.endsWith(".webp")) return "image/webp";
        throw new IllegalArgumentException("Unsupported image type: " + path.getFileName());
    }

    private static String sha256(byte[] bytes) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bytes));
        } catch (NoSuchAlgorithmException error) {
            throw new IllegalStateException("SHA-256 is not available.", error);
        }
    }

    private static String toPosix(Path path) {
        return path.toString().replace('\\', '/');
    }

    private record ContentTable(String name, String idColumn, String ownerType) {
    }

    private record ContentRecord(ContentTable table, long ownerId, String thumbnailUrl, String body) {
    }

    private record StoredAsset(String sourcePath, String fileName, String mimeType, String publicUrl) {
    }
}
