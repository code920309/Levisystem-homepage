package com.levisystem.server.common.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.levisystem.server.common.entity.SiteSetting;

public interface SiteSettingRepository extends JpaRepository<SiteSetting, Long> {

    Optional<SiteSetting> findByKey(String key);
}
