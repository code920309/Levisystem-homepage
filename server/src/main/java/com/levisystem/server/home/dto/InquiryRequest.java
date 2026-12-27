package com.levisystem.server.home.dto;

import java.util.List;

/** 공개 견적·상담 신청 요청 DTO */
public record InquiryRequest(
        String businessArea,
        String inquiryKind,
        String companyName,
        String contactName,
        String email,
        String phone,
        String message,
        boolean privacyConsent,
        List<ExtraItem> extras) {

    /** 사업 분야별 추가 질문 항목 */
    public record ExtraItem(String itemName, String itemValue) {
    }
}
