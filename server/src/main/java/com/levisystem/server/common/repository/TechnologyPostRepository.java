package com.levisystem.server.common.repository;

import java.util.List;

import org.springframework.data.jpa.repository.Query;

import com.levisystem.server.common.entity.TechnologyPost;

public interface TechnologyPostRepository extends ContentRepository<TechnologyPost> {

    @Override
    @Query("select c from TechnologyPost c where c.status = PUBLISHED order by c.publishedAt asc nulls last, c.id asc")
    List<TechnologyPost> findPublished();
}
