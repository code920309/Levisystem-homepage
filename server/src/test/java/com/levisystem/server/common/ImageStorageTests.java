package com.levisystem.server.common;

import static org.assertj.core.api.Assertions.assertThat;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

class ImageStorageTests {

    private static final byte[] GIF = "GIF89a-------".getBytes(StandardCharsets.ISO_8859_1);

    @TempDir
    Path temp;

    @Test
    void 이미지를_저장하고_다시_읽는다() throws Exception {
        ImageStorage storage = new ImageStorage(temp.resolve("uploads").toString());
        String name = storage.save(GIF).orElseThrow();
        assertThat(name).endsWith(".gif");
        assertThat(storage.find(name).orElseThrow().getContentAsByteArray()).isEqualTo(GIF);
    }

    @Test
    void 이미지가_아니면_저장하지_않는다() {
        ImageStorage storage = new ImageStorage(temp.toString());
        assertThat(storage.save("<svg onload='x()'></svg>".getBytes(StandardCharsets.UTF_8))).isEmpty();
        assertThat(storage.save(new byte[0])).isEmpty();
        assertThat(temp).isEmptyDirectory();
    }

    @Test
    void 폴더_밖의_파일은_읽을_수_없다() throws Exception {
        Files.writeString(temp.resolve("secret.txt"), "x");
        ImageStorage storage = new ImageStorage(temp.resolve("uploads").toString());
        assertThat(storage.find("../secret.txt")).isEmpty();
        assertThat(storage.find("secret.txt")).isEmpty();
    }
}
