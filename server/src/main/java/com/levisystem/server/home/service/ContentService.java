package com.levisystem.server.home.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.levisystem.server.home.dto.ContentResponse;
import com.levisystem.server.common.entity.Content;
import com.levisystem.server.common.entity.ContentStatus;
import com.levisystem.server.common.repository.ContentRepository;
import com.levisystem.server.common.repository.NewsPostRepository;
import com.levisystem.server.common.repository.ProductRepository;
import com.levisystem.server.common.repository.ProjectCaseRepository;
import com.levisystem.server.common.repository.TechnologyPostRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

/** 공개 화면용 콘텐츠 조회. 공개(PUBLISHED) 상태만 다룹니다. */
@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ContentService {

    private final ProductRepository products;
    private final ProjectCaseRepository projects;
    private final TechnologyPostRepository technologies;
    private final NewsPostRepository news;
    private final ObjectMapper objectMapper;

    public List<ContentResponse> getProducts() {
        return list(products.findPublished());
    }

    public ContentResponse getProduct(String slug) {
        return detail(products, slug);
    }

    public List<ContentResponse> getProjects(boolean featuredOnly) {
        return list(projects.findPublished().stream()
                .filter(project -> !featuredOnly || project.isFeatured())
                .toList());
    }

    public ContentResponse getProject(String slug) {
        return detail(projects, slug);
    }

    public List<ContentResponse> getTechnologies() {
        return list(technologies.findPublished());
    }

    public ContentResponse getTechnology(String slug) {
        return detail(technologies, slug);
    }

    public List<ContentResponse> getNews() {
        return list(news.findPublished());
    }

    public ContentResponse getNewsPost(String slug) {
        return detail(news, slug);
    }

    private List<ContentResponse> list(List<? extends Content> contents) {
        return contents.stream().map(content -> toResponse(content, false)).toList();
    }

    private ContentResponse detail(ContentRepository<?> repository, String slug) {
        return repository.findBySlugAndStatus(slug, ContentStatus.PUBLISHED)
                .map(content -> toResponse(content, true))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "글을 찾을 수 없습니다."));
    }

    private ContentResponse toResponse(Content content, boolean withBody) {
        LocalDateTime publishedAt = content.getPublishedAt();
        return new ContentResponse(
                content.getSlug(),
                content.getCategory(),
                content.getTitle(),
                content.getSummary(),
                content.getLead(),
                content.getThumbnailUrl(),
                content.getBadge(),
                content.getResult(),
                content.getReadTime(),
                publishedAt == null ? null : publishedAt.toLocalDate(),
                parseFacets(content),
                withBody ? content.getBody() : null);
    }

    /** 한 글의 facets_json 이 잘못돼도 목록 전체가 실패하지 않도록 그 글의 거르기 값만 비웁니다. */
    private JsonNode parseFacets(Content content) {
        String json = content.getFacetsJson();
        if (json == null || json.isBlank()) {
            return null;
        }
        try {
            return objectMapper.readTree(json);
        } catch (JacksonException e) {
            log.warn("facets_json 형식이 올바르지 않습니다. slug={}", content.getSlug(), e);
            return null;
        }
    }
}
