/* 로그인은 했지만 이 워크스페이스(CMS 또는 CRM/ERP)의 역할이 없는 관리자에게 보이는 화면.
   WorkspaceError 와 같은 모양(인라인 스타일)으로, 새 CSS 를 추가하지 않습니다. */
import Link from "next/link";
import { logout } from "@/app/admin-login/actions";

export default function WorkspaceForbidden({ workspaceLabel }) {
  return (
    <div role="alert" style={{ padding: "80px 20px", textAlign: "center" }}>
      <h1 style={{ fontSize: 20 }}>접근 권한이 없습니다</h1>
      <p style={{ margin: "10px 0 20px" }}>
        {workspaceLabel}에 접근할 수 있는 역할이 없습니다. 관리자에게 권한을 요청해 주세요.
      </p>
      <form action={logout} style={{ display: "inline-flex", gap: 8 }}>
        <Link className="btn" href="/admin/dashboard">
          콘텐츠 관리로
        </Link>
        <button type="submit" className="btn primary">
          다른 계정으로 로그인
        </button>
      </form>
    </div>
  );
}
