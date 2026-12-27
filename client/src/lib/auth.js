/* 관리자 인증 (서버 전용: 서버 컴포넌트·서버 액션에서만 부릅니다)

   구조
   브라우저 ──(HttpOnly 쿠키)──▶ Next.js 서버 ──(Authorization: Bearer 토큰)──▶ Spring 서버(/auth, /admin, /crm-erp)

   - 브라우저는 토큰을 볼 수 없습니다(HttpOnly). localStorage 등 브라우저 저장소에는 아무것도 두지 않습니다.
   - 진짜 인증·인가는 Spring 서버가 요청마다 합니다. 여기의 확인은 화면을 그리기 전에 미리 걸러 내는 용도이며,
     여기를 통과해도 Spring 이 거절하면 요청은 실패합니다(이중 확인).
   - proxy.js 는 쿠키가 있는지만 봅니다(빠른 1차 차단). 쿠키가 진짜인지는 여기와 Spring 이 확인합니다. */
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { PATH_HEADER, SESSION_COOKIE } from "@/lib/sessionCookie";

const BASE_URL = (process.env.API_BASE_URL || "http://localhost:8080").replace(/\/+$/, "");

export const WORKSPACES = { CMS: "CMS", CRM_ERP: "CRM_ERP" };

/** 로그인 후 돌아갈 주소로 받아도 되는지. 다른 사이트 주소(//evil.com 등)로 보내는 오픈 리다이렉트를 막습니다. */
export function safeNextPath(value) {
  if (typeof value !== "string" || value.length > 300) return null;
  if (!/^\/(admin|crm-erp)(\/|\?|$)/.test(value)) return null;
  if (value.includes("//") || value.includes("\\")) return null;
  return value;
}

/** 돌아갈 주소가 속한 워크스페이스 */
export function workspaceOf(path) {
  return path?.startsWith("/crm-erp") ? WORKSPACES.CRM_ERP : WORKSPACES.CMS;
}

/** 로그인 화면 주소. next 가 있으면 로그인 후 그 주소로 돌아갑니다. */
export function loginPath(next) {
  const safe = safeNextPath(next);
  return safe ? `/admin-login?next=${encodeURIComponent(safe)}` : "/admin-login";
}

/** 지금 요청의 세션 토큰(쿠키). 없으면 null */
export async function getSessionToken() {
  return (await cookies()).get(SESSION_COOKIE)?.value ?? null;
}

/** proxy.js 가 알려 준, 사용자가 원래 열려던 관리자 주소 */
export async function currentAdminPath() {
  return (await headers()).get(PATH_HEADER);
}

/** Spring /auth API 호출. 토큰이 있으면 Bearer 로 붙입니다. 응답(Response)을 그대로 돌려줍니다. */
export async function authFetch(path, { method = "GET", token, body, extraHeaders } = {}) {
  return fetch(`${BASE_URL}/auth${path}`, {
    method,
    cache: "no-store",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...extraHeaders,
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(10_000),
  });
}

/**
 * Spring 에 넘길 사용자 정보 헤더(User-Agent, X-Forwarded-For). 로그인·비밀번호 변경의 시도 제한과 기록에 씁니다.
 * X-Forwarded-For 는 가장 오른쪽 값(가장 가까운 프록시가 붙인 값)만 넘깁니다.
 * 맨 앞 값은 브라우저가 마음대로 지어 보낼 수 있어 IP 별 시도 제한을 피하는 데 쓰일 수 있습니다.
 */
export async function clientInfoHeaders() {
  const incoming = await headers();
  const last = incoming.get("x-forwarded-for")?.split(",").at(-1)?.trim();
  return {
    "User-Agent": incoming.get("user-agent") ?? "",
    ...(last ? { "X-Forwarded-For": last } : {}),
  };
}

/**
 * 로그인한 관리자(/auth/me). 같은 요청 안에서는 한 번만 부릅니다(React cache).
 * @returns {Promise<object | null>} 사용자. 쿠키가 없거나 세션이 없거나 만료되면 null
 * @throws API 서버에 연결하지 못하면 오류(화면의 오류 안내로 이어짐)
 */
export const getCurrentUser = cache(async () => {
  const token = await getSessionToken();
  if (!token) return null;
  const res = await authFetch("/me", { token });
  if (res.status === 401) return null;
  if (!res.ok) throw new Error(`인증 API 오류 ${res.status}`);
  return res.json();
});

/**
 * 메뉴 권한 확인. Spring 의 AuthUser.can 과 같은 규칙입니다("*" 는 모든 메뉴).
 * @param {object} user getCurrentUser() 결과
 * @param {"CMS"|"CRM_ERP"} workspace
 * @param {string} menu 메뉴 키 (예: products)
 * @param {"view"|"create"|"edit"|"delete"|"export"} action
 */
export function can(user, workspace, menu, action) {
  const menus = user?.permissions?.[workspace] ?? {};
  return Boolean(menus[menu]?.[action] || menus["*"]?.[action]);
}

/**
 * 화면(레이아웃·페이지)용: 로그인하지 않았으면 로그인 화면으로 보냅니다.
 * @returns {Promise<{ user: object, allowed: boolean }>} allowed = 이 워크스페이스의 역할이 있는지
 */
export async function requireWorkspace(workspace) {
  const user = await getCurrentUser();
  if (!user) redirect(loginPath(await currentAdminPath()));
  return { user, allowed: user.workspaces?.includes(workspace) ?? false };
}

/**
 * 서버 액션용: 로그인과 메뉴 권한을 확인합니다. menus·actions 중 하나라도 허용되면 통과입니다.
 * 서버 액션은 화면의 버튼이 아니라 누구나 직접 호출할 수 있는 POST 주소라서, 화면에서 버튼을 숨기는 것만으로는
 * 막을 수 없습니다. 그래서 액션 안에서도 확인합니다(Spring 도 다시 확인합니다).
 * @returns {Promise<{ user: object } | { error: string }>}
 */
export async function authorize(workspace, menus, actions) {
  const user = await getCurrentUser();
  if (!user) redirect(loginPath(await currentAdminPath()));
  const allowed = [menus].flat().some(menu => [actions].flat().some(action => can(user, workspace, menu, action)));
  return allowed ? { user } : { error: "이 작업을 할 권한이 없습니다." };
}
