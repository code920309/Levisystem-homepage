"use client";
/* 비밀번호 변경 폼. 로그인 화면과 같은 카드 모양(login-card·field 클래스)을 써서 새 CSS 를 추가하지 않습니다.
   비밀번호는 폼 입력에만 있고, 상태(state)·브라우저 저장소에 남기지 않습니다. 성공하면 입력칸을 비웁니다. */
import { useActionState } from "react";
import Link from "next/link";
import { changePassword } from "./actions";

/**
 * @param {string} email 로그인한 계정 (비밀번호 관리자가 계정을 알 수 있게 숨은 칸으로 둠)
 * @param {string} backHref 돌아갈 화면
 */
export default function PasswordForm({ email, backHref }) {
  const [state, formAction, isPending] = useActionState(changePassword, null);

  return (
    <form className="login-card" action={formAction}>
      <div className="brand-mark">
        <img src="/images/levi-logo.png" alt="Levi system" style={{ height: "30px", width: "auto" }} />
      </div>
      <span className="admin-label">ACCOUNT</span>
      <h1>비밀번호 변경</h1>
      <p>{email} 계정의 비밀번호를 바꿉니다. 바꾸면 다른 기기의 로그인은 모두 끝납니다.</p>
      {/* 브라우저 비밀번호 관리자가 어느 계정의 비밀번호인지 알 수 있게 둡니다(type=hidden 은 무시되어 숨긴 텍스트 칸). */}
      <input type="text" name="username" value={email} autoComplete="username" readOnly hidden />
      <label className="field">
        <span>지금 비밀번호 </span>
        <input type="password" name="currentPassword" autoComplete="current-password" required />
      </label>
      <label className="field">
        <span>새 비밀번호 (8자 이상) </span>
        <input type="password" name="newPassword" autoComplete="new-password" minLength={8} required />
      </label>
      <label className="field">
        <span>새 비밀번호 확인 </span>
        <input type="password" name="confirmPassword" autoComplete="new-password" minLength={8} required />
      </label>
      {state?.error && (
        <p role="alert" style={{ color: "#B42318", fontSize: "14px", margin: "0 0 12px" }}>
          {state.error}
        </p>
      )}
      {state?.ok && (
        <p role="status" style={{ color: "#067647", fontSize: "14px", margin: "0 0 12px" }}>
          비밀번호를 바꿨습니다. 다음 로그인부터 새 비밀번호를 쓰세요.
        </p>
      )}
      <button type="submit" className="btn primary login-submit" disabled={isPending} aria-busy={isPending}>
        {isPending ? "변경 중…" : "비밀번호 변경"}
      </button>
      <p className="prototype-note">
        <Link href={backHref}>← 관리 화면으로 돌아가기</Link>
      </p>
    </form>
  );
}
