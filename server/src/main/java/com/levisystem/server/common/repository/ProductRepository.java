package com.levisystem.server.common.repository;

import java.util.List;

import org.springframework.data.jpa.repository.Query;

import com.levisystem.server.common.entity.Product;

public interface ProductRepository extends ContentRepository<Product> {

    @Override
    @Query("select c from Product c where c.status = PUBLISHED order by c.sortOrder, c.id")
    List<Product> findPublished();
}
