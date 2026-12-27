package com.levisystem.server.common.assets;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatIllegalArgumentException;
import static org.assertj.core.api.Assertions.assertThatIllegalStateException;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.content;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.header;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;

import java.nio.charset.StandardCharsets;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

class SupabaseStorageClientTests {

    @Test
    void uploadsWithServerKeyAndEncodesEachObjectPathSegment() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        SupabaseStorageClient storage = new SupabaseStorageClient(
                "https://project.supabase.co",
                "server-only-test-key",
                "LEVISYSTEM-BUCKET",
                builder.build());
        byte[] contents = "image".getBytes(StandardCharsets.UTF_8);

        server.expect(requestTo(
                        "https://project.supabase.co/storage/v1/object/LEVISYSTEM-BUCKET/site/images/hero/a%20b.png"))
                .andExpect(method(HttpMethod.POST))
                .andExpect(header("apikey", "server-only-test-key"))
                .andExpect(header("Authorization", "Bearer server-only-test-key"))
                .andExpect(header("x-upsert", "true"))
                .andExpect(content().bytes(contents))
                .andRespond(withSuccess());

        storage.upload("site/images/hero/a b.png", contents, "image/png");

        server.verify();
    }

    @Test
    void createsPublicUrlForBucketObject() {
        SupabaseStorageClient storage = new SupabaseStorageClient(
                "https://project.supabase.co/",
                "server-only-test-key",
                "LEVISYSTEM-BUCKET",
                RestClient.builder().build());

        assertThat(storage.publicUrl("site/images/hero/wafer.png"))
                .isEqualTo("https://project.supabase.co/storage/v1/object/public/LEVISYSTEM-BUCKET/site/images/hero/wafer.png");
    }

    @Test
    void allowsServerStartupWithoutSupabaseConfigButFailsClearlyWhenStorageIsUsed() {
        SupabaseStorageClient storage = new SupabaseStorageClient("", "", "", RestClient.builder().build());

        assertThatIllegalStateException()
                .isThrownBy(() -> storage.publicUrl("site/uploads/image.png"))
                .withMessageContaining("SUPABASE_URL must be configured");
    }

    @Test
    void rejectsUnsafeObjectPaths() {
        SupabaseStorageClient storage = new SupabaseStorageClient(
                "https://project.supabase.co",
                "server-only-test-key",
                "LEVISYSTEM-BUCKET",
                RestClient.builder().build());

        assertThatIllegalArgumentException().isThrownBy(() -> storage.publicUrl("site/../secret.png"));
    }

    @Test
    void includesStorageErrorDetailsWhenUploadIsRejected() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        SupabaseStorageClient storage = new SupabaseStorageClient(
                "https://project.supabase.co",
                "server-only-test-key",
                "LEVISYSTEM-BUCKET",
                builder.build());

        server.expect(requestTo(
                        "https://project.supabase.co/storage/v1/object/LEVISYSTEM-BUCKET/site/images/hero/a.png"))
                .andRespond(withStatus(HttpStatus.BAD_REQUEST).body("{\"message\":\"Bucket not found\"}"));

        assertThatIllegalStateException()
                .isThrownBy(() -> storage.upload("site/images/hero/a.png", new byte[] { 1 }, "image/png"))
                .withMessageContaining("Bucket not found");
    }

    @Test
    void deletesBucketObjectsWithServerCredentials() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        SupabaseStorageClient storage = new SupabaseStorageClient(
                "https://project.supabase.co",
                "server-only-test-key",
                "LEVISYSTEM-BUCKET",
                builder.build());

        server.expect(requestTo("https://project.supabase.co/storage/v1/object/LEVISYSTEM-BUCKET"))
                .andExpect(method(HttpMethod.DELETE))
                .andExpect(header("apikey", "server-only-test-key"))
                .andExpect(header("Authorization", "Bearer server-only-test-key"))
                .andExpect(content().json("{\"prefixes\":[\"site/uploads/image.png\"]}"))
                .andRespond(withSuccess());

        storage.deleteObjects(List.of("site/uploads/image.png"));

        server.verify();
    }

    @Test
    void reportsStorageDeletionErrors() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        SupabaseStorageClient storage = new SupabaseStorageClient(
                "https://project.supabase.co",
                "server-only-test-key",
                "LEVISYSTEM-BUCKET",
                builder.build());

        server.expect(requestTo("https://project.supabase.co/storage/v1/object/LEVISYSTEM-BUCKET"))
                .andExpect(method(HttpMethod.DELETE))
                .andRespond(withStatus(HttpStatus.FORBIDDEN).body("{\"message\":\"Not allowed\"}"));

        assertThatIllegalStateException()
                .isThrownBy(() -> storage.deleteObjects(List.of("site/uploads/image.png")))
                .withMessageContaining("Not allowed");
    }
}
