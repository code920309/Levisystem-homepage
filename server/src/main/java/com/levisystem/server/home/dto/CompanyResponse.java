package com.levisystem.server.home.dto;

import com.fasterxml.jackson.annotation.JsonInclude;

/** 회사 기본 정보. site_setting 의 setting_key = 'company' 행에 같은 모양의 JSON 으로 저장합니다. */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record CompanyResponse(
        String name,
        String nameEn,
        String ceo,
        String bizNo,
        String tel,
        String fax,
        String sms,
        String email,
        String address,
        String youtube,
        String blog,
        String founded) {

    public static final CompanyResponse EMPTY = new CompanyResponse(
            null, null, null, null, null, null, null, null, null, null, null, null);
}
