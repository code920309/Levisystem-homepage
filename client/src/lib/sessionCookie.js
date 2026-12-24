/* 관리자 세션 쿠키 설정. proxy.js(요청 전 검사)와 서버 코드(src/lib/auth.js)가 함께 씁니다.
   브라우저 코드에서는 쓰지 않습니다(쿠키가 HttpOnly 라 브라우저 스크립트는 읽을 수 없습니다).

   운영(HTTPS)에서는 이름 앞에 __Host- 를 붙입니다. 브라우저는 이 이름의 쿠키를 Secure·Path=/·Domain 없음일 때만
   받아 주므로, 하위 도메인이나 HTTP 페이지가 같은 이름의 쿠키를 덮어쓰는 공격을 막습니다.
   개발(http://localhost)에서는 Secure 쿠키를 쓸 수 없어 접두사 없이 씁니다. */

const IS_PRODUCTION = process.env.NODE_ENV === "production";

export const SESSION_COOKIE = IS_PRODUCTION ? "__Host-levi_admin_session" : "levi_admin_session";

/** proxy.js 가 원래 가려던 주소를 서버 코드에 알려 줄 때 쓰는 요청 헤더 */
export const PATH_HEADER = "x-levi-admin-path";

/**
 * 쿠키 옵션.
 * - httpOnly: 브라우저 스크립트(XSS)가 토큰을 읽지 못하게 합니다.
 * - sameSite "lax": 다른 사이트에서 보낸 POST 요청에는 쿠키가 붙지 않습니다(CSRF 완화).
 *   "strict" 로 하면 메일·메신저의 링크로 관리자 화면을 열 때마다 다시 로그인해야 해서 lax 를 씁니다.
 * - secure: 운영에서는 HTTPS 로만 보냅니다.
 * @param {number | undefined} maxAge 초. 없으면 브라우저를 닫을 때 지워지는 쿠키
 */
export function sessionCookieOptions(maxAge) {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: IS_PRODUCTION,
    path: "/",
    ...(maxAge ? { maxAge } : {}),
  };
}
