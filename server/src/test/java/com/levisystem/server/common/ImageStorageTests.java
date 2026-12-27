package com.levisystem.server.common;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatIllegalArgumentException;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Set;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import com.levisystem.server.common.assets.SupabaseStorageClient;

class ImageStorageTests {

    private static final byte[] GIF = "GIF89a-------".getBytes(StandardCharsets.ISO_8859_1);

    @TempDir
    Path temp;

    @Test
    void 이미지를_Supabase에_올리고_파일명과_형식을_반환한다() throws Exception {
        SupabaseStorageClient supabase = mock(SupabaseStorageClient.class);
        ImageStorage storage = new ImageStorage(temp.resolve("uploads").toString(), supabase);

        String name = storage.save(GIF).orElseThrow();
        assertThat(name).endsWith(".gif");
        verify(supabase).upload("site/uploads/" + name, GIF, "image/gif");
        assertThat(temp.resolve("uploads")).doesNotExist();
    }

    @Test
    void 이미지가_아니면_저장하지_않는다() {
        SupabaseStorageClient supabase = mock(SupabaseStorageClient.class);
        ImageStorage storage = new ImageStorage(temp.toString(), supabase);

        assertThat(storage.save("<svg onload='x()'></svg>".getBytes(StandardCharsets.UTF_8))).isEmpty();
        assertThat(storage.save(new byte[0])).isEmpty();
        assertThat(temp).isEmptyDirectory();
        verifyNoInteractions(supabase);
    }

    @Test
    void 폴더_밖의_파일은_읽을_수_없다() throws Exception {
        Files.writeString(temp.resolve("secret.txt"), "x");
        ImageStorage storage = new ImageStorage(temp.resolve("uploads").toString(), mock(SupabaseStorageClient.class));
        assertThat(storage.find("../secret.txt")).isEmpty();
        assertThat(storage.find("secret.txt")).isEmpty();
    }

    @Test
    void 이전_로컬_이미지는_계속_읽을_수_있다() throws Exception {
        Path uploads = Files.createDirectory(temp.resolve("uploads"));
        String name = "3cbe0198-6cf8-4067-9894-b8cc384b4e19.gif";
        Files.write(uploads.resolve(name), GIF);
        ImageStorage storage = new ImageStorage(uploads.toString(), mock(SupabaseStorageClient.class));

        assertThat(storage.find(name).orElseThrow().getContentAsByteArray()).isEqualTo(GIF);
    }

    @Test
    void 유효한_업로드_이름만_Supabase에서_삭제한다() {
        SupabaseStorageClient supabase = mock(SupabaseStorageClient.class);
        ImageStorage storage = new ImageStorage(temp.resolve("uploads").toString(), supabase);

        storage.deleteUploadedImages(Set.of("3cbe0198-6cf8-4067-9894-b8cc384b4e19.png"));

        verify(supabase).deleteObjects(List.of("site/uploads/3cbe0198-6cf8-4067-9894-b8cc384b4e19.png"));
    }

    @Test
    void 잘못된_이름은_Supabase_삭제에_사용하지_않는다() {
        SupabaseStorageClient supabase = mock(SupabaseStorageClient.class);
        ImageStorage storage = new ImageStorage(temp.resolve("uploads").toString(), supabase);

        assertThatIllegalArgumentException()
                .isThrownBy(() -> storage.deleteUploadedImages(Set.of("../secret.png")));
        verifyNoInteractions(supabase);
    }
}
