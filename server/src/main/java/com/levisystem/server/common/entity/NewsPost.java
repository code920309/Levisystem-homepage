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
@Table(name = "news_post")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class NewsPost implements Content {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "post_id")
    private Long id;

    @Column(nullable = false)
    private String slug;

    /** 다른 콘텐츠의 category 에 해당하는 칸 */
    @Column(name = "tag", nullable = false)
    private String category;

    @Column(nullable = false)
    private String summary;

    @Column(name = "read_time")
    private String readTime;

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
