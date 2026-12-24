"use server";
/* 관리자 로그인·로그아웃 서버 액션.

   보안 처리
   - 비밀번호는 이 액션에서 Spring 서버로 한 번 전달할 뿐, 저장하거나 기록(console)하지 않습니다.
   - Spring 이 준 세션 토큰은 HttpOnly 쿠키에만 담습니다. 브라우저로 돌려주는 값(state)에는 넣지 않습니다.
   - CSRF: Next.js 는 서버 액션 요청의 Origin 과 Host 가 다르면 거절합니다. 쿠키도 SameSite=Lax 라서
     다른 사이트가 몰래 보낸 POST 에는 붙지 않습니다.
   - 무차별 대입: Spring 서버가 이메일·IP 별 실패 횟수를 세어 막습니다(429). 여기서는 사용자 IP 를 함께 보냅니다. */
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { authFetch, clientInfoHeaders, getSessionToken, safeNextPath, workspaceOf } from "@/lib/auth";
import { SESSION_COOKIE, sessionCookieOptions } from "@/lib/sessionCookie";

const DEFAULT_NEXT = "/admin/dashboard";

/**
 * 로그인 폼 처리 (useActionState 용).
 * @param {object} _previous 이전 상태(쓰지 않음)
 * @param {FormData} form email, password, remember, next
 * @returns {Promise<{ error: string, email: string }>} 실패했을 때만. 성공하면 원래 가려던 화면으로 이동합니다
 */
export async function login(_previous, form) {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const remember = form.get("remember") === "on";
  const next = safeNextPath(String(form.get("next") ?? "")) ?? DEFAULT_NEXT;

  if (!email || !password) return { error: "이메일과 비밀번호를 입력해 주세요.", email };

  let res;
  try {
    res = await authFetch("/login", {
      method: "POST",
      body: { email, password, remember, workspace: workspaceOf(next) },
      extraHeaders: await clientInfoHeaders(),
    });
  } catch (error) {
    console.error("로그인 API 연결 실패", error.name);
    return { error: "로그인 서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.", email };
  }

  if (!res.ok) {
    const problem = await res.json().catch(() => null);
    const message =
      res.status < 500 && problem?.detail
        ? problem.detail
        : "로그인하지 못했습니다. 잠시 후 다시 시도해 주세요.";
    return { error: message, email };
  }

  const { token, maxAgeSeconds } = await res.json();
  // "로그인 상태 유지"가 아니면 브라우저를 닫을 때 지워지는 쿠키로 둡니다(서버 세션은 따로 만료됨).
  (await cookies()).set(SESSION_COOKIE, token, sessionCookieOptions(remember ? maxAgeSeconds : undefined));
  redirect(next);
}

/** 로그아웃. 서버 세션을 끝내고 쿠키를 지운 뒤 로그인 화면으로 갑니다. 서버에 연결하지 못해도 쿠키는 지웁니다. */
export async function logout() {
  const token = await getSessionToken();
  if (token) {
    try {
      await authFetch("/logout", { method: "POST", token });
    } catch (error) {
      console.error("로그아웃 API 연결 실패", error.name);
    }
  }
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin-login");
}
