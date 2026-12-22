package com.levisystem.server.common.repository;

import java.util.List;

import org.springframework.data.jpa.repository.Query;

import com.levisystem.server.common.entity.ProjectCase;

public interface ProjectCaseRepository extends ContentRepository<ProjectCase> {

    @Override
    @Query("select c from ProjectCase c where c.status = PUBLISHED order by c.sortOrder, c.id desc")
    List<ProjectCase> findPublished();
}
