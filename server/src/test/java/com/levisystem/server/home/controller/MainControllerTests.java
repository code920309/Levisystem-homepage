package com.levisystem.server.home.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.mock;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import com.levisystem.server.common.ImageStorage;
import com.levisystem.server.common.assets.SupabaseStorageClient;
import com.levisystem.server.common.entity.ContentStatus;
import com.levisystem.server.common.entity.Product;
import com.levisystem.server.common.entity.ProjectCase;
import com.levisystem.server.common.entity.SiteSetting;
import com.levisystem.server.common.repository.NewsPostRepository;
import com.levisystem.server.common.repository.ProductRepository;
import com.levisystem.server.common.repository.ProjectCaseRepository;
import com.levisystem.server.common.repository.SiteSettingRepository;
import com.levisystem.server.common.repository.TechnologyPostRepository;
import com.levisystem.server.home.service.CompanyService;
import com.levisystem.server.home.service.ContentService;

/** DB 없이 응답 모양만 확인합니다. */
@WebMvcTest(MainController.class)
@Import({ ContentService.class, CompanyService.class, ImageStorage.class })
class MainControllerTests {

    @Autowired
    MockMvc mvc;

    @MockitoBean
    ProductRepository products;
    @MockitoBean
    ProjectCaseRepository projects;
    @MockitoBean
    TechnologyPostRepository technologies;
    @MockitoBean
    NewsPostRepository news;
    @MockitoBean
    SiteSettingRepository settings;
    @MockitoBean
    SupabaseStorageClient storage;

    private Product product(String facets) {
        Product product = mock(Product.class);
        given(product.getSlug()).willReturn("lcd-1500p");
        given(product.getBody()).willReturn("<p>본문</p>");
        given(product.getFacetsJson()).willReturn(facets);
        given(product.getPublishedAt()).willReturn(LocalDateTime.of(2026, 11, 25, 10, 0));
        return product;
    }

    @Test
    void 데이터가_없으면_빈_목록() throws Exception {
        for (String path : List.of("products", "projects", "technology", "news")) {
            mvc.perform(get("/home/" + path)).andExpect(status().isOk()).andExpect(jsonPath("$").isEmpty());
        }
        mvc.perform(get("/home/company")).andExpect(status().isOk()).andExpect(jsonPath("$").isEmpty());
    }

    @Test
    void 목록에는_본문이_없고_상세에는_있다() throws Exception {
        Product product = product("{\"gas\":[\"Ar\"]}");
        given(products.findPublished()).willReturn(List.of(product));
        given(products.findBySlugAndStatus("lcd-1500p", ContentStatus.PUBLISHED)).willReturn(Optional.of(product));

        mvc.perform(get("/home/products"))
                .andExpect(jsonPath("$[0].slug").value("lcd-1500p"))
                .andExpect(jsonPath("$[0].publishedAt").value("2026-11-25"))
                .andExpect(jsonPath("$[0].facets.gas[0]").value("Ar"))
                .andExpect(jsonPath("$[0].body").doesNotExist());
        mvc.perform(get("/home/products/lcd-1500p")).andExpect(jsonPath("$.body").value("<p>본문</p>"));
    }

    @Test
    void facets_형식이_틀려도_목록은_나온다() throws Exception {
        Product product = product("{잘못된 값");
        given(products.findPublished()).willReturn(List.of(product));
        mvc.perform(get("/home/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].slug").value("lcd-1500p"))
                .andExpect(jsonPath("$[0].facets").doesNotExist());
    }

    @Test
    void featured_는_대표_사례만() throws Exception {
        ProjectCase normal = mock(ProjectCase.class);
        ProjectCase featured = mock(ProjectCase.class);
        given(featured.getSlug()).willReturn("best");
        given(featured.isFeatured()).willReturn(true);
        given(projects.findPublished()).willReturn(List.of(normal, featured));
        mvc.perform(get("/home/projects")).andExpect(jsonPath("$.length()").value(2));
        mvc.perform(get("/home/projects?featured=true"))
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].slug").value("best"));
    }

    @Test
    void 없는_글은_404() throws Exception {
        given(news.findBySlugAndStatus(any(), any())).willReturn(Optional.empty());
        mvc.perform(get("/home/news/none"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.detail").value("글을 찾을 수 없습니다."));
    }

    @Test
    void Supabase에_있는_관리자_이미지는_공개_URL로_리다이렉트한다() throws Exception {
        String name = UUID.randomUUID() + ".png";
        given(storage.publicUrl("site/uploads/" + name))
                .willReturn("https://project.supabase.co/storage/v1/object/public/bucket/site/uploads/" + name);

        mvc.perform(get("/home/uploads/" + name))
                .andExpect(status().isTemporaryRedirect())
                .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.header()
                        .string("Location",
                                "https://project.supabase.co/storage/v1/object/public/bucket/site/uploads/" + name));
    }

    @Test
    void 회사_정보는_설정의_JSON을_읽는다() throws Exception {
        SiteSetting setting = mock(SiteSetting.class);
        given(setting.getValue()).willReturn("{\"tel\":\"000-0000\",\"secret\":\"x\"}");
        given(settings.findByKey("company")).willReturn(Optional.of(setting));
        mvc.perform(get("/home/company"))
                .andExpect(jsonPath("$.tel").value("000-0000"))
                .andExpect(jsonPath("$.secret").doesNotExist());
    }
}
