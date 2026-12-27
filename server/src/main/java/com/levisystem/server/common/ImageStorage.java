package com.levisystem.server.common;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.regex.Pattern;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Component;

import com.levisystem.server.common.assets.SupabaseStorageClient;

/** 관리자가 올린 이미지를 Supabase Storage에 저장하고 이전 로컬 이미지도 읽습니다. */
@Component
public class ImageStorage {

    private static final Pattern NAME = Pattern.compile("[0-9a-f-]{36}\\.(jpg|png|gif|webp)");

    private final Path directory;
    private final SupabaseStorageClient storage;

    public ImageStorage(@Value("${app.upload-dir}") String directory, SupabaseStorageClient storage) {
        this.directory = Path.of(directory).toAbsolutePath().normalize();
        this.storage = storage;
    }

    /** 저장한 파일 이름. 지원하지 않는 이미지면 비어 있습니다. */
    public Optional<String> save(byte[] bytes) {
        String extension = extension(bytes);
        if (extension == null) {
            return Optional.empty();
        }
        String name = UUID.randomUUID() + "." + extension;
        storage.upload("site/uploads/" + name, bytes, mimeType(extension));
        return Optional.of(name);
    }

    public Optional<Resource> find(String name) {
        if (!NAME.matcher(name).matches()) {
            return Optional.empty();
        }
        Resource file = new FileSystemResource(directory.resolve(name));
        return file.exists() ? Optional.of(file) : Optional.empty();
    }

    public Optional<String> publicUrl(String name) {
        if (!NAME.matcher(name).matches()) {
            return Optional.empty();
        }
        return Optional.of(storage.publicUrl("site/uploads/" + name));
    }

    public void deleteUploadedImages(Set<String> names) {
        if (names.isEmpty()) {
            return;
        }
        List<String> objectPaths = names.stream()
                .map(name -> {
                    if (!NAME.matcher(name).matches()) {
                        throw new IllegalArgumentException("Uploaded image name is invalid.");
                    }
                    return "site/uploads/" + name;
                })
                .toList();
        storage.deleteObjects(objectPaths);
    }

    private static String mimeType(String extension) {
        return switch (extension) {
            case "jpg" -> "image/jpeg";
            case "png" -> "image/png";
            case "gif" -> "image/gif";
            case "webp" -> "image/webp";
            default -> throw new IllegalArgumentException("Unsupported image extension.");
        };
    }

    /** 확장자나 Content-Type 은 속일 수 있어 파일 앞부분으로 판단합니다. 스크립트를 담을 수 있는 SVG 는 받지 않습니다. */
    private static String extension(byte[] b) {
        if (b.length < 12) {
            return null;
        }
        if ((b[0] & 0xFF) == 0xFF && (b[1] & 0xFF) == 0xD8 && (b[2] & 0xFF) == 0xFF) {
            return "jpg";
        }
        if ((b[0] & 0xFF) == 0x89 && ascii(b, 1, 4).equals("PNG")) {
            return "png";
        }
        if (ascii(b, 0, 4).equals("GIF8")) {
            return "gif";
        }
        if (ascii(b, 0, 4).equals("RIFF") && ascii(b, 8, 12).equals("WEBP")) {
            return "webp";
        }
        return null;
    }

    private static String ascii(byte[] bytes, int from, int to) {
        return new String(Arrays.copyOfRange(bytes, from, to), StandardCharsets.ISO_8859_1);
    }
}
