package com.levisystem.server.home.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.levisystem.server.home.dto.InquiryRequest;
import com.levisystem.server.home.dto.InquiryResponse;
import com.levisystem.server.home.service.InquiryService;

import lombok.RequiredArgsConstructor;

/** 공개 홈페이지 견적·상담 접수 API. */
@RestController
@RequestMapping("/home/inquiries")
@RequiredArgsConstructor
public class InquiryController {

    private final InquiryService inquiryService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public InquiryResponse create(@RequestBody InquiryRequest request) {
        return inquiryService.create(request);
    }
}
