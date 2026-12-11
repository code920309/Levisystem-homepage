/* 관리자 로그인 화면 시안 (원본: kkk/admin-login.html)
   공개 사이트 헤더·푸터가 없는 화면이라 (site) 그룹 밖에 둡니다. 검색 노출을 막았습니다. */

export const metadata = {
  title: {
    absolute: "관리자 로그인 | 리바이시스템 CMS",
  },
  description: "리바이시스템 웹사이트 콘텐츠 관리 시스템(CMS)의 관리자 로그인 화면입니다.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLoginPage() {
  return (
    <>
      <div className="login-screen">
        <div className="login-card">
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
          <label className="field">
            <span>이메일 </span>
            <input type="text" placeholder="admin@company.com" />
          </label>
          <label className="field">
            <span>비밀번호 </span>
            <input type="password" placeholder="비밀번호 입력" />
          </label>
          <div className="login-help">
            <label>
              <input type="checkbox" /> 로그인 상태 유지
            </label>
            <a>비밀번호 찾기</a>
          </div>
          <button className="btn primary login-submit">
            로그인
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
          <p className="prototype-note">화면 시안 · 실제 인증 기능은 연결되지 않았습니다.</p>
        </div>
      </div>
    </>
  );
}
