"use client";
/* 관리자 로그인 폼. 화면 모양(클래스·문구)은 기존 시안 그대로 두고, 입력을 서버 액션 login 으로 보냅니다.
   비밀번호·토큰을 브라우저 저장소(localStorage 등)나 상태에 남기지 않습니다. 실패해도 이메일만 다시 채웁니다. */
import { useActionState } from "react";
import { login } from "./actions";

export default function LoginForm({ next }) {
  const [state, formAction, isPending] = useActionState(login, null);

  return (
    <form className="login-card" action={formAction}>
      <div className="brand-mark">
        <img
          src="/images/levi-logo.png"
          alt="Levi system"
          style={{ height: "30px", width: "auto" }}
        />
      </div>
      <span className="admin-label">CONTENT MANAGEMENT</span>
      <h1>관리자 로그인</h1>
      <p>등록된 계정으로 로그인해 주세요.</p>
      {next && <input type="hidden" name="next" value={next} />}
      <label className="field">
        <span>이메일 </span>
        <input
          type="email"
          name="email"
          placeholder="admin@company.com"
          autoComplete="username"
          defaultValue={state?.email ?? ""}
          required
        />
      </label>
      <label className="field">
        <span>비밀번호 </span>
        <input
          type="password"
          name="password"
          placeholder="비밀번호 입력"
          autoComplete="current-password"
          required
        />
      </label>
      {state?.error && (
        <p role="alert" style={{ color: "#B42318", fontSize: "14px", margin: "0 0 12px" }}>
          {state.error}
        </p>
      )}
      <div className="login-help">
        <label>
          <input type="checkbox" name="remember" /> 로그인 상태 유지
        </label>
        <a>비밀번호 찾기</a>
      </div>
      <button type="submit" className="btn primary login-submit" disabled={isPending} aria-busy={isPending}>
        {isPending ? "로그인 중…" : "로그인"}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="lucide lucide-arrow-right"
        >
          <path d="M5 12h14" />
          <path d="m12 5 7 7-7 7" />
        </svg>
      </button>
      <div className="otp-demo">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="lucide lucide-lock-keyhole"
        >
          <circle cx="12" cy="16" r="1" />
          <rect x="3" y="10" width="18" height="12" rx="2" />
          <path d="M7 10V7a5 5 0 0 1 10 0v3" />
        </svg>
        <div>
          <b>2단계 인증 코드</b>
          <small>인증 앱의 6자리 코드 입력 (UI 시안)</small>
        </div>
        <input placeholder="000 000" maxLength="7" />
      </div>
      <p className="prototype-note">2단계 인증은 화면 시안입니다 · 이메일·비밀번호 로그인만 연결되어 있습니다.</p>
    </form>
  );
}
