package com.levisystem.server.common.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.repository.NoRepositoryBean;

import com.levisystem.server.common.entity.Content;
import com.levisystem.server.common.entity.ContentStatus;

/** 콘텐츠 네 종류의 공통 조회. 목록 순서(= 화면 순서)만 종류마다 다릅니다. */
@NoRepositoryBean
public interface ContentRepository<T extends Content> extends JpaRepository<T, Long> {

    List<T> findPublished();

    Optional<T> findBySlugAndStatus(String slug, ContentStatus status);
}
