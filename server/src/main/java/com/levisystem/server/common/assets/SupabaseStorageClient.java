package com.levisystem.server.common.assets;

import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.util.UriUtils;

/** 서버 전용 Supabase Storage 접근자. 서비스 키를 응답이나 로그에 포함하지 않습니다. */
@Component
public class SupabaseStorageClient {

    private final String url;
    private final String serviceRoleKey;
    private final String bucket;
    private final RestClient restClient;

    @Autowired
    public SupabaseStorageClient(
            @Value("${app.supabase.url:}") String url,
            @Value("${app.supabase.service-role-key:}") String serviceRoleKey,
            @Value("${app.supabase.bucket:}") String bucket) {
        this(url, serviceRoleKey, bucket, RestClient.builder().build());
    }

    SupabaseStorageClient(String url, String serviceRoleKey, String bucket, RestClient restClient) {
        this.url = url;
        this.serviceRoleKey = serviceRoleKey;
        this.bucket = bucket;
        this.restClient = restClient;
    }

    public void upload(String objectPath, byte[] contents, String mimeType) {
        String configuredBaseUrl = normalizeBaseUrl(url);
        String configuredBucket = requireBucket();
        String configuredServiceRoleKey = requireConfig(serviceRoleKey, "SUPABASE_SERVICE_ROLE_KEY");
        URI endpoint = URI.create(configuredBaseUrl + "/storage/v1/object/" + encodeSegment(configuredBucket) + "/" + encodePath(objectPath));
        try {
            restClient.post()
                    .uri(endpoint)
                    .header("apikey", configuredServiceRoleKey)
                    .header("Authorization", "Bearer " + configuredServiceRoleKey)
                    .header("x-upsert", "true")
                    .contentType(MediaType.parseMediaType(mimeType))
                    .body(contents)
                    .retrieve()
                    .toBodilessEntity();
        } catch (RestClientResponseException error) {
            String responseBody = error.getResponseBodyAsString();
            String details = responseBody.isBlank()
                    ? ""
                    : " Details: " + responseBody.substring(0, Math.min(responseBody.length(), 500));
            throw new IllegalStateException(
                    "Supabase Storage rejected an image upload (HTTP " + error.getStatusCode().value() + ")."
                            + details);
        }
    }

    public String publicUrl(String objectPath) {
        String configuredBaseUrl = normalizeBaseUrl(url);
        return configuredBaseUrl + "/storage/v1/object/public/" + encodeSegment(requireBucket()) + "/" + encodePath(objectPath);
    }

    public void deleteObjects(List<String> objectPaths) {
        if (objectPaths.isEmpty()) {
            return;
        }
        objectPaths.forEach(SupabaseStorageClient::encodePath);

        String configuredBaseUrl = normalizeBaseUrl(url);
        String configuredBucket = requireBucket();
        String configuredServiceRoleKey = requireConfig(serviceRoleKey, "SUPABASE_SERVICE_ROLE_KEY");
        URI endpoint = URI.create(configuredBaseUrl + "/storage/v1/object/" + encodeSegment(configuredBucket));
        try {
            restClient.method(HttpMethod.DELETE)
                    .uri(endpoint)
                    .header("apikey", configuredServiceRoleKey)
                    .header("Authorization", "Bearer " + configuredServiceRoleKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of("prefixes", objectPaths))
                    .retrieve()
                    .toBodilessEntity();
        } catch (RestClientResponseException error) {
            String responseBody = error.getResponseBodyAsString();
            String details = responseBody.isBlank()
                    ? ""
                    : " Details: " + responseBody.substring(0, Math.min(responseBody.length(), 500));
            throw new IllegalStateException(
                    "Supabase Storage rejected an image deletion (HTTP " + error.getStatusCode().value() + ")."
                            + details);
        }
    }

    private String requireBucket() {
        String configured = requireConfig(bucket, "SUPABASE_BUCKET");
        if (configured.contains("/")) {
            throw new IllegalStateException("SUPABASE_BUCKET must be a bucket name, not a path.");
        }
        return configured;
    }

    private static String normalizeBaseUrl(String value) {
        String configured = requireConfig(value, "SUPABASE_URL").replaceAll("/+$", "");
        URI uri = URI.create(configured);
        if (!"https".equalsIgnoreCase(uri.getScheme()) || uri.getHost() == null
                || uri.getRawQuery() != null || uri.getRawFragment() != null || !uri.getPath().isEmpty()) {
            throw new IllegalStateException("SUPABASE_URL must be an HTTPS project URL without a path.");
        }
        return configured;
    }

    private static String requireConfig(String value, String name) {
        if (value == null || value.isBlank()) {
            throw new IllegalStateException(name + " must be configured on the server.");
        }
        return value.trim();
    }

    private static String encodePath(String value) {
        if (value == null || value.isBlank() || value.startsWith("/") || value.endsWith("/")) {
            throw new IllegalArgumentException("Storage object path is invalid.");
        }
        return Arrays.stream(value.split("/", -1))
                .map(segment -> {
                    if (segment.isBlank() || segment.equals(".") || segment.equals("..")) {
                        throw new IllegalArgumentException("Storage object path is invalid.");
                    }
                    return encodeSegment(segment);
                })
                .collect(Collectors.joining("/"));
    }

    private static String encodeSegment(String value) {
        return UriUtils.encodePathSegment(value, StandardCharsets.UTF_8);
    }
}
