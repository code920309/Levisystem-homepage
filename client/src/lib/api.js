/* 백엔드(server, Spring Boot) API 호출. 서버 컴포넌트에서만 씁니다(src/data/*.js 가 부름).
   주소는 환경변수 API_BASE_URL 로 바꿉니다. 없으면 로컬 서버(http://localhost:8080). */
import { redirect } from "next/navigation";
import ContentBody from "@/components/ContentBody";
import { currentAdminPath, getSessionToken, loginPath } from "@/lib/auth";

const BASE_URL = (process.env.API_BASE_URL || "http://localhost:8080").replace(/\/+$/, "");

/* DB 를 고친 뒤 화면에 반영되기까지의 시간(초). 개발 중에는 거의 바로 보이게 합니다. */
const REVALIDATE = process.env.NODE_ENV === "development" ? 1 : 60;

/** GET 요청. 404 는 null, 그 밖의 실패는 오류를 던집니다(빈 목록과 장애를 구분하기 위해). */
export async function apiGet(path) {
  const res = await fetch(`${BASE_URL}/home${path}`, {
    next: { revalidate: REVALIDATE },
    signal: AbortSignal.timeout(10_000),
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`API 오류 ${res.status}: ${path}`);
  return res.json();
}

/** 관리자·CRM/ERP API 가 거절한 요청. message 는 화면에 보여도 되는 문장입니다. */
export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/** 관리자가 올린 이미지 원본 응답 */
export function fetchUpload(name) {
  return fetch(`${BASE_URL}/home/uploads/${encodeURIComponent(name)}`, {
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
}

/** 관리자(/admin)·CRM/ERP(/crm-erp) 요청. 항상 최신 값을 읽습니다(캐시 안 함). body 는 객체(JSON) 또는 FormData(파일)

    로그인 쿠키의 세션 토큰을 Authorization: Bearer 로 붙여 보냅니다. 토큰은 브라우저로 내려보내지 않습니다.
    - 401(로그인 안 됨·만료): 로그인 화면으로 보냅니다(redirect 는 예외를 던지는 방식이라, 이 함수를 try/catch 로
      감싼 곳은 unstable_rethrow 로 다시 던져야 합니다).
    - 403(메뉴 권한 없음): ApiError(403) 를 던집니다. */
export async function apiRequest(path, { method = "GET", body } = {}) {
  const isForm = body instanceof FormData;
  const token = await getSessionToken();
  const headers = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(body === undefined || isForm ? {} : { "Content-Type": "application/json" }),
  };
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    cache: "no-store",
    headers,
    body: body === undefined || isForm ? body : JSON.stringify(body),
    signal: AbortSignal.timeout(isForm ? 30_000 : 10_000),
  });
  if (res.status === 401) {
    const fallback = path.startsWith("/crm-erp") ? "/crm-erp" : "/admin/dashboard";
    redirect(loginPath((await currentAdminPath()) ?? fallback));
  }
  if (!res.ok) {
    const problem = await res.json().catch(() => null);
    throw new ApiError(res.status, problem?.detail || `API 오류 ${res.status}`);
  }
  return res.status === 204 ? null : res.json();
}

/* API 응답 → 화면 컴포넌트가 쓰는 필드 이름. 날짜는 화면 표기(2026.11.25)로 바꿉니다. */
function toItem(c) {
  return {
    id: c.slug,
    cat: c.category,
    title: c.title,
    sum: c.summary ?? null,
    lead: c.lead ?? null,
    thumb: c.thumbnailUrl ?? null,
    badge: c.badge ?? null,
    result: c.result ?? null,
    read: c.readTime ?? null,
    date: c.publishedAt?.replaceAll("-", ".") ?? null,
    facets: c.facets ?? null,
    body: c.body ? <ContentBody html={c.body} /> : null,
  };
}

/** 콘텐츠 목록 (본문 없음). 배열 순서 = 화면 순서 */
export async function fetchContents(path) {
  return ((await apiGet(path)) ?? []).map(toItem);
}

/** 콘텐츠 하나 (본문 포함). 없으면 null */
export async function fetchContent(path, id) {
  // 페이지의 params 는 한글 등이 이미 인코딩된 채로 올 수 있어 한 번 풀고 다시 인코딩합니다.
  let slug = id;
  try {
    slug = decodeURIComponent(id);
  } catch {
    /* 잘못된 % 표기는 그대로 보냅니다(서버가 404) */
  }
  const content = await apiGet(`${path}/${encodeURIComponent(slug)}`);
  return content && toItem(content);
}
