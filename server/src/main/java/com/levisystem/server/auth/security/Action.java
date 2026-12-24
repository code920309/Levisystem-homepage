package com.levisystem.server.auth.security;

/**
 * 메뉴 안에서 하는 일. admin_role_permission 의 can_* 컬럼과 1:1 로 대응합니다.
 *
 * <p>HTTP 메서드 기준: GET = VIEW, POST = CREATE, PATCH·PUT = EDIT, DELETE = DELETE.
 * EXPORT(내보내기)는 아직 내보내기 API 가 없어 쓰는 곳이 없지만, 권한 응답(/auth/me)에는 포함합니다.
 */
public enum Action {
    VIEW, CREATE, EDIT, DELETE, EXPORT
}
