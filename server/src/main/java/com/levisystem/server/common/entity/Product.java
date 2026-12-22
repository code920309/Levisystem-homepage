package com.levisystem.server.common.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "product")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Product implements Content {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "product_id")
    private Long id;

    @Column(nullable = false)
    private String slug;

    @Column(nullable = false)
    private String category;

    @Column(nullable = false)
    private String summary;

    private String badge;

    /** 목록 거르기 값(JSON 문자열). 예: {"method":["Ar 대기압"],"width":["300mm 초과"],"gas":["Ar"]} */
    @Column(name = "facets_json")
    private String facetsJson;

    @Column(name = "sort_order", nullable = false)
    private Integer sortOrder;

    @Column(name = "published_at")
    private LocalDateTime publishedAt;

    @Column(nullable = false)
    private String title;

    private String lead;

    @Column(nullable = false)
    private String body;

    @Column(name = "thumbnail_url")
    private String thumbnailUrl;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ContentStatus status;
}
