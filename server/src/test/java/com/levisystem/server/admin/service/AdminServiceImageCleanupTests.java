package com.levisystem.server.admin.service;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.contains;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.RETURNS_DEEP_STUBS;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;

import java.util.Map;
import java.util.Set;

import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.simple.JdbcClient;

import com.levisystem.server.common.ImageStorage;
import com.levisystem.server.common.table.TableResource;
import com.levisystem.server.common.table.TableService;

class AdminServiceImageCleanupTests {

    private static final String IMAGE_NAME = "3cbe0198-6cf8-4067-9894-b8cc384b4e19.png";
    private static final String IMAGE_PATTERN = "%/uploads/" + IMAGE_NAME + "%";

    @Test
    void deletingContentRemovesUnreferencedImagesFromStorage() {
        TableService tables = mock(TableService.class);
        JdbcClient jdbc = mock(JdbcClient.class, RETURNS_DEEP_STUBS);
        ImageStorage images = mock(ImageStorage.class);
        AdminService admin = new AdminService(tables, jdbc, images);
        assumeNoOtherImageReferences(jdbc);
        given(tables.get(any(TableResource.class), eq("12"))).willReturn(Map.of(
                "thumbnailUrl", "/uploads/" + IMAGE_NAME,
                "body", "<img src=\"/uploads/" + IMAGE_NAME + "\">"));

        admin.delete("products", "12");

        verify(images).deleteUploadedImages(Set.of(IMAGE_NAME));
    }

    @Test
    void keepsImagesReferencedByAnotherContentRecord() {
        TableService tables = mock(TableService.class);
        JdbcClient jdbc = mock(JdbcClient.class, RETURNS_DEEP_STUBS);
        ImageStorage images = mock(ImageStorage.class);
        AdminService admin = new AdminService(tables, jdbc, images);
        assumeNoOtherImageReferences(jdbc);
        given(tables.get(any(TableResource.class), eq("12"))).willReturn(Map.of(
                "thumbnailUrl", "/uploads/" + IMAGE_NAME,
                "body", ""));
        given(jdbc.sql(contains("from project_case"))
                .param(eq("imagePattern"), eq(IMAGE_PATTERN))
                .query(Boolean.class)
                .single()).willReturn(true);

        admin.delete("products", "12");

        verifyNoInteractions(images);
    }

    @Test
    void replacingAnImageRemovesOnlyTheOldUnreferencedObject() {
        TableService tables = mock(TableService.class);
        JdbcClient jdbc = mock(JdbcClient.class, RETURNS_DEEP_STUBS);
        ImageStorage images = mock(ImageStorage.class);
        AdminService admin = new AdminService(tables, jdbc, images);
        assumeNoOtherImageReferences(jdbc);
        given(tables.get(any(TableResource.class), eq("12"))).willReturn(Map.of(
                "thumbnailUrl", "/uploads/" + IMAGE_NAME,
                "body", ""));
        given(tables.update(any(TableResource.class), eq("12"), any())).willReturn(Map.of());

        admin.update("products", "12", Map.of("thumbnailUrl", "/uploads/new-image.png"));

        verify(images).deleteUploadedImages(Set.of(IMAGE_NAME));
    }

    private static void assumeNoOtherImageReferences(JdbcClient jdbc) {
        given(jdbc.sql(anyString())
                .param(anyString(), any())
                .query(Boolean.class)
                .single()).willReturn(false);
        given(jdbc.sql(anyString())
                .param(anyString(), any())
                .param(anyString(), any())
                .query(Boolean.class)
                .single()).willReturn(false);
    }
}
