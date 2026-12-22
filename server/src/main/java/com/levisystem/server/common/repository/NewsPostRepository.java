package com.levisystem.server.common.repository;

import java.util.List;

import org.springframework.data.jpa.repository.Query;

import com.levisystem.server.common.entity.NewsPost;

public interface NewsPostRepository extends ContentRepository<NewsPost> {

    @Override
    @Query("select c from NewsPost c where c.status = PUBLISHED order by c.publishedAt desc nulls last, c.id desc")
    List<NewsPost> findPublished();
}
