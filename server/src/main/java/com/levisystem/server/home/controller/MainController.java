package com.levisystem.server.home.controller;

import java.net.URI;
import java.time.Duration;
import java.util.List;

import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.MediaTypeFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.levisystem.server.common.ImageStorage;
import com.levisystem.server.home.dto.CompanyResponse;
import com.levisystem.server.home.dto.ContentResponse;
import com.levisystem.server.home.service.CompanyService;
import com.levisystem.server.home.service.ContentService;
import lombok.RequiredArgsConstructor;

/** 공개 홈페이지가 읽는 API. 주소는 사이트 주소(/products, /projects …)와 같게 맞췄습니다. */
@RestController
@RequestMapping("/home")
@RequiredArgsConstructor
public class MainController {

    private final ContentService contentService;
    private final CompanyService companyService;
    private final ImageStorage images;

    /** 관리자가 올린 이미지. 파일 이름이 겹치지 않고 내용이 바뀌지 않아 오래 캐시합니다. */
    @GetMapping("/uploads/{name}")
    public ResponseEntity<?> upload(@PathVariable String name) {
        Resource image = images.find(name).orElse(null);
        if (image == null) {
            URI publicUrl = URI.create(images.publicUrl(name)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "이미지를 찾을 수 없습니다.")));
            return ResponseEntity.status(HttpStatus.TEMPORARY_REDIRECT)
                    .location(publicUrl)
                    .cacheControl(CacheControl.maxAge(Duration.ofDays(365)).cachePublic().immutable())
                    .header("X-Content-Type-Options", "nosniff")
                    .build();
        }
        return ResponseEntity.ok()
                .contentType(MediaTypeFactory.getMediaType(name).orElse(MediaType.APPLICATION_OCTET_STREAM))
                .cacheControl(CacheControl.maxAge(Duration.ofDays(365)).cachePublic().immutable())
                .header("X-Content-Type-Options", "nosniff")
                .body(image);
    }

    @GetMapping("/products")
    public List<ContentResponse> products() {
        return contentService.getProducts();
    }

    @GetMapping("/products/{slug}")
    public ContentResponse product(@PathVariable String slug) {
        return contentService.getProduct(slug);
    }

    @GetMapping("/projects")
    public List<ContentResponse> projects(@RequestParam(defaultValue = "false") boolean featured) {
        return contentService.getProjects(featured);
    }

    @GetMapping("/projects/{slug}")
    public ContentResponse project(@PathVariable String slug) {
        return contentService.getProject(slug);
    }

    @GetMapping("/technology")
    public List<ContentResponse> technologies() {
        return contentService.getTechnologies();
    }

    @GetMapping("/technology/{slug}")
    public ContentResponse technology(@PathVariable String slug) {
        return contentService.getTechnology(slug);
    }

    @GetMapping("/news")
    public List<ContentResponse> news() {
        return contentService.getNews();
    }

    @GetMapping("/news/{slug}")
    public ContentResponse newsPost(@PathVariable String slug) {
        return contentService.getNewsPost(slug);
    }

    @GetMapping("/company")
    public CompanyResponse company() {
        return companyService.getCompany();
    }
}
