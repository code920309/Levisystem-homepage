package com.levisystem.server.home.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.levisystem.server.home.dto.CompanyResponse;
import com.levisystem.server.common.repository.SiteSettingRepository;
import lombok.RequiredArgsConstructor;
import tools.jackson.databind.ObjectMapper;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CompanyService {

    private static final String COMPANY_KEY = "company";

    private final SiteSettingRepository settings;
    private final ObjectMapper objectMapper;

    /** 아직 등록 전이면 빈 객체({})를 돌려줍니다. */
    public CompanyResponse getCompany() {
        return settings.findByKey(COMPANY_KEY)
                .map(setting -> objectMapper.readValue(setting.getValue(), CompanyResponse.class))
                .orElse(CompanyResponse.EMPTY);
    }
}
