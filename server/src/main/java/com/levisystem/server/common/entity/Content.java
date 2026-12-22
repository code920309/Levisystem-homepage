package com.levisystem.server.common.entity;

import java.time.LocalDateTime;

/**
 * 제품·적용사례·기술·뉴스 테이블의 공통 모양.
 * 테이블에 없는 칸은 기본값(null)을 그대로 쓰고, 응답 JSON 에서는 빠집니다.
 */
public interface Content {
    String getSlug();

    String getCategory();

    String getTitle();

    String getLead();

    String getBody();

    String getThumbnailUrl();

    default String getSummary() {
        return null;
    }

    default String getBadge() {
        return null;
    }

    default String getResult() {
        return null;
    }

    default String getReadTime() {
        return null;
    }

    default String getFacetsJson() {
        return null;
    }

    default LocalDateTime getPublishedAt() {
        return null;
    }
}
