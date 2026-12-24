package com.levisystem.server.auth.service;

import java.time.Duration;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;

/**
 * 오래된 로그인 세션(admin_session) 정리.
 *
 * <p>로그인할 때마다 세션 행이 하나씩 생기고, 로그아웃·만료돼도 접속 기록으로 남겨 둡니다. 그대로 두면 계속 쌓이므로
 * 만료·로그아웃한 지 보관 기간(app.auth.session-retention, 기본 30일)이 지난 행을 하루 한 번 지웁니다.
 * 원본 토큰은 DB 에 없으므로, 지우지 않아도 보안 문제는 아니고 용량·조회 속도 문제입니다.
 *
 * <p>실행 시각은 app.auth.session-cleanup-cron(기본 매일 새벽 3시 30분, 서버 시간대)으로 바꿉니다.
 * 서버를 여러 대 띄우면 각 서버가 같은 삭제를 하지만, 같은 행을 지우는 것이라 결과는 같습니다.
 */
@Configuration
@EnableScheduling
public class SessionCleanupJob {

    private static final Logger log = LoggerFactory.getLogger(SessionCleanupJob.class);

    private final AuthService auth;
    private final Duration retention;

    /**
     * @param auth      세션 삭제를 맡는 서비스
     * @param retention 만료·로그아웃 뒤 남겨 둘 기간
     */
    public SessionCleanupJob(AuthService auth, @Value("${app.auth.session-retention:30d}") Duration retention) {
        this.auth = auth;
        this.retention = retention;
    }

    /** 오래된 세션을 지웁니다. 실패해도 다음 날 다시 하므로 오류는 로그만 남깁니다. */
    @Scheduled(cron = "${app.auth.session-cleanup-cron:0 30 3 * * *}")
    public void deleteOldSessions() {
        try {
            int deleted = auth.deleteOldSessions(retention);
            if (deleted > 0) {
                log.info("오래된 관리자 세션 {}건을 지웠습니다(보관 기간 {}).", deleted, retention);
            }
        } catch (RuntimeException e) {
            log.warn("관리자 세션 정리에 실패했습니다. 다음 실행 때 다시 시도합니다.", e);
        }
    }
}
