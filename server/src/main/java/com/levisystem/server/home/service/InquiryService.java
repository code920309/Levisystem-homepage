package com.levisystem.server.home.service;

import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.regex.Pattern;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.levisystem.server.common.table.TableService;
import com.levisystem.server.home.dto.InquiryRequest;
import com.levisystem.server.home.dto.InquiryResponse;

import lombok.RequiredArgsConstructor;

/** 공개 견적·상담 문의를 inquiry 및 inquiry_extra 테이블에 저장합니다. */
@Service
@RequiredArgsConstructor
public class InquiryService {

    private static final Pattern EMAIL_RE = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");
    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.BASIC_ISO_DATE;
    private static final String CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final SecureRandom RANDOM = new SecureRandom();

    private final JdbcClient jdbc;

    @Transactional
    public InquiryResponse create(InquiryRequest req) {
        if (req == null) {
            throw TableService.badRequest("요청 본문이 비어 있습니다.");
        }
        String businessArea = requireText(req.businessArea(), "사업 분야", 50);
        String inquiryKind = requireText(req.inquiryKind(), "문의 유형", 50);
        String companyName = requireText(req.companyName(), "회사명", 100);
        String contactName = requireText(req.contactName(), "담당자명", 50);
        String email = requireText(req.email(), "이메일", 100);
        String phone = requireText(req.phone(), "연락처", 30);
        String message = requireText(req.message(), "문의 내용", 10000);
        if (!EMAIL_RE.matcher(email).matches()) {
            throw TableService.badRequest("이메일 형식을 확인해 주세요.");
        }
        if (!req.privacyConsent()) {
            throw TableService.badRequest("개인정보 수집·이용에 동의해 주세요.");
        }

        String inquiryNo = generateInquiryNo();
        String subject = "[" + businessArea + "] " + inquiryKind;
        if (subject.length() > 200) {
            subject = subject.substring(0, 200);
        }

        KeyHolder keys = new GeneratedKeyHolder();
        jdbc.sql("""
                insert into inquiry (
                    inquiry_no, business_area, inquiry_kind, company_name, contact_name,
                    email, phone, message, privacy_consent, status, source_channel, subject
                ) values (
                    :inquiryNo, :businessArea, :inquiryKind, :companyName, :contactName,
                    :email, :phone, :message, true, 'NEW', 'WEBSITE', :subject
                )
                """)
                .param("inquiryNo", inquiryNo)
                .param("businessArea", businessArea)
                .param("inquiryKind", inquiryKind)
                .param("companyName", companyName)
                .param("contactName", contactName)
                .param("email", email)
                .param("phone", phone)
                .param("message", message)
                .param("subject", subject)
                .update(keys, "inquiry_id");

        Number key = keys.getKey();
        if (key == null) {
            throw new IllegalStateException("문의 ID를 생성하지 못했습니다.");
        }
        long inquiryId = key.longValue();

        List<InquiryRequest.ExtraItem> extras = req.extras();
        if (extras != null && !extras.isEmpty()) {
            int count = 0;
            for (InquiryRequest.ExtraItem item : extras) {
                if (item == null || count >= 30) {
                    continue;
                }
                String name = trimToNull(item.itemName());
                String value = trimToNull(item.itemValue());
                if (name == null || value == null) {
                    continue;
                }
                if (name.length() > 100) {
                    name = name.substring(0, 100);
                }
                if (value.length() > 500) {
                    value = value.substring(0, 500);
                }
                jdbc.sql("""
                        insert into inquiry_extra (inquiry_id, item_name, item_value)
                        values (:inquiryId, :itemName, :itemValue)
                        """)
                        .param("inquiryId", inquiryId)
                        .param("itemName", name)
                        .param("itemValue", value)
                        .update();
                count++;
            }
        }
        return new InquiryResponse(inquiryNo);
    }

    private String generateInquiryNo() {
        String date = LocalDate.now().format(DATE_FMT);
        for (int attempt = 0; attempt < 5; attempt++) {
            StringBuilder suffix = new StringBuilder(6);
            for (int i = 0; i < 6; i++) {
                suffix.append(CODE_CHARS.charAt(RANDOM.nextInt(CODE_CHARS.length())));
            }
            String candidate = "INQ-" + date + "-" + suffix;
            long exists = jdbc.sql("select count(*) from inquiry where inquiry_no = :no")
                    .param("no", candidate)
                    .query(Long.class)
                    .single();
            if (exists == 0) {
                return candidate;
            }
        }
        throw new IllegalStateException("접수번호를 생성하지 못했습니다.");
    }

    private static String requireText(String raw, String label, int maxLen) {
        String value = trimToNull(raw);
        if (value == null) {
            throw TableService.badRequest(label + " 항목을 입력해 주세요.");
        }
        if (value.length() > maxLen) {
            throw TableService.badRequest(label + " 항목은 " + maxLen + "자 이하로 입력해 주세요.");
        }
        return value;
    }

    private static String trimToNull(String raw) {
        if (raw == null) {
            return null;
        }
        String trimmed = raw.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
