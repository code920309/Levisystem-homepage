/* 비밀번호 변경 화면 (/admin-password)
   CMS 사용자와 CRM/ERP 사용자가 모두 쓰도록 /admin 레이아웃 밖에 둡니다(/admin 은 CMS 역할이 있어야 들어감).
   proxy.js 대상이 아니므로 여기서 직접 로그인을 확인합니다. 실제 확인은 Spring(/auth/password)이 다시 합니다. */
import { redirect } from "next/navigation";
import { getCurrentUser, WORKSPACES } from "@/lib/auth";
import PasswordForm from "./PasswordForm";

export const metadata = {
  title: { absolute: "비밀번호 변경 | 리바이시스템 관리자" },
  robots: { index: false, follow: false },
};

export default async function AdminPasswordPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/admin-login");

  // 로그인한 워크스페이스로 돌아갑니다.
  const backHref = user.workspace === WORKSPACES.CRM_ERP ? "/crm-erp" : "/admin/dashboard";
  return (
    <div className="login-screen">
      <PasswordForm email={user.email} backHref={backHref} />
    </div>
  );
}
