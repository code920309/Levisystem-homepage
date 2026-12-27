package com.levisystem.server.auth.security;

import org.springframework.beans.factory.ObjectProvider;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import com.levisystem.server.auth.service.AuthService;

/**
 * 관리자 API 주소에 인증·권한 검사({@link AuthInterceptor})를 붙입니다.
 * 공개 API(/home)와 로그인 API(/auth)는 검사하지 않습니다(/auth/me·/auth/logout 은 컨트롤러에서 직접 확인).
 */
@Configuration
public class AuthWebConfig implements WebMvcConfigurer {

    private final ObjectProvider<AuthService> authService;

    public AuthWebConfig(ObjectProvider<AuthService> authService) {
        this.authService = authService;
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new AuthInterceptor(authService))
                .addPathPatterns("/admin", "/admin/**", "/crm-erp", "/crm-erp/**");
    }
}
