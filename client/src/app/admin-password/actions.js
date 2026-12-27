"use server";
/* 비밀번호 변경 서버 액션.

   보안 처리
   - 비밀번호는 Spring 서버로 한 번 전달할 뿐, 저장하거나 기록(console)하지 않고 돌려주는 값(state)에도 넣지 않습니다.
   - 본인 확인으로 지금 비밀번호를 다시 받습니다. 틀린 횟수는 Spring 이 로그인 실패와 함께 세어 막습니다(429).
   - 바꾸면 Spring 이 같은 계정의 다른 기기 세션을 모두 끝냅니다. 지금 세션(이 쿠키)은 그대로 씁니다.
   - CSRF: 로그인 액션과 같습니다(Next.js 의 Origin 확인 + SameSite=Lax 쿠키). */
import { redirect } from "next/navigation";
import { authFetch, clientInfoHeaders, getSessionToken } from "@/lib/auth";

/** 화면에서 먼저 보는 규칙. 최종 판단은 Spring(AuthService.passwordPolicyProblem)이 합니다. */
const MIN_LENGTH = 8;

/**
 * 비밀번호 변경 폼 처리 (useActionState 용).
 * @param {object} _previous 이전 상태(쓰지 않음)
 * @param {FormData} form currentPassword, newPassword, confirmPassword
 * @returns {Promise<{ ok: true } | { error: string }>}
 */
export async function changePassword(_previous, form) {
  const currentPassword = String(form.get("currentPassword") ?? "");
  const newPassword = String(form.get("newPassword") ?? "");
  const confirmPassword = String(form.get("confirmPassword") ?? "");

  if (!currentPassword || !newPassword) return { error: "지금 비밀번호와 새 비밀번호를 입력해 주세요." };
  if (newPassword.length < MIN_LENGTH) return { error: `새 비밀번호는 ${MIN_LENGTH}자 이상이어야 합니다.` };
  if (newPassword !== confirmPassword) return { error: "새 비밀번호 확인이 일치하지 않습니다." };

  const token = await getSessionToken();
  if (!token) redirect("/admin-login");

  let res;
  try {
    res = await authFetch("/password", {
      method: "POST",
      token,
      body: { currentPassword, newPassword },
      extraHeaders: await clientInfoHeaders(),
    });
  } catch (error) {
    console.error("비밀번호 변경 API 연결 실패", error.name);
    return { error: "서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요." };
  }

  // 세션이 만료됐으면 다시 로그인하게 합니다.
  if (res.status === 401) redirect("/admin-login");
  if (!res.ok) {
    const problem = await res.json().catch(() => null);
    return {
      error:
        res.status < 500 && problem?.detail
          ? problem.detail
          : "비밀번호를 바꾸지 못했습니다. 잠시 후 다시 시도해 주세요.",
    };
  }
  return { ok: true };
}
