package com.levisystem.server.auth.security;

import java.util.Set;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import jakarta.servlet.http.HttpServletRequest;

/**
 * 실제 사용자(브라우저)의 IP 를 찾습니다. 로그인 기록(admin_session.ip_address, activity_log.ip_address)과
 * IP 별 로그인 시도 제한에 씁니다.
 *
 * <p>로그인 요청은 Next.js 서버를 거쳐 오므로, 이 서버가 보는 접속 주소(remoteAddr)는 Next.js 서버의 주소입니다.
 * Next.js 가 X-Forwarded-For 헤더에 사용자 IP 를 담아 보내지만, 이 헤더는 아무나 지어서 보낼 수 있습니다.
 * 그래서 접속 주소가 신뢰하는 프록시(app.auth.trusted-proxies, 기본: 같은 컴퓨터)일 때만 헤더를 믿습니다.
 * 운영에서 Next.js 와 이 서버가 다른 컴퓨터에 있으면 그 주소를 설정에 넣어야 합니다.
 */
@Component
public class ClientAddress {

    private final Set<String> trustedProxies;

    /** @param trustedProxies X-Forwarded-For 를 믿을 접속 주소 목록(쉼표로 구분) */
    public ClientAddress(
            @Value("${app.auth.trusted-proxies:127.0.0.1,0:0:0:0:0:0:0:1,::1}") Set<String> trustedProxies) {
        this.trustedProxies = Set.copyOf(trustedProxies);
    }

    /**
     * @param request HTTP 요청
     * @return 사용자 IP (최대 45자)
     */
    public String of(HttpServletRequest request) {
        String remote = request.getRemoteAddr();
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && trustedProxies.contains(remote)) {
            // "사용자, 프록시1, 프록시2" 순서이므로 맨 앞 값이 사용자 IP 입니다.
            String first = forwarded.split(",")[0].trim();
            if (!first.isEmpty() && first.length() <= 45 && first.matches("[0-9a-fA-F:.]+")) {
                return first;
            }
        }
        return remote;
    }
}
