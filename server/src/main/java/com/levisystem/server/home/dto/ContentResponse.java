package com.levisystem.server.home.dto;

import java.time.LocalDate;

import com.fasterxml.jackson.annotation.JsonInclude;

import tools.jackson.databind.JsonNode;

/** 공개 콘텐츠 응답. 값이 없는 칸은 JSON 에서 빠지고, body 는 상세 응답에만 들어갑니다. */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record ContentResponse(
        String slug,
        String category,
        String title,
        String summary,
        String lead,
        String thumbnailUrl,
        String badge,
        String result,
        String readTime,
        LocalDate publishedAt,
        JsonNode facets,
        String body) {
}
