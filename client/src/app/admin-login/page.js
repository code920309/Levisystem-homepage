/* 관리자 로그인 화면 (원본: kkk/admin-login.html)
   공개 사이트 헤더·푸터가 없는 화면이라 (site) 그룹 밖에 둡니다. 검색 노출을 막았습니다.
   이미 로그인되어 있으면 원래 가려던 화면(next)으로 바로 보냅니다. */
import { redirect } from "next/navigation";
import { getCurrentUser, safeNextPath, workspaceOf } from "@/lib/auth";
import LoginForm from "./LoginForm";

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

export default async function AdminLoginPage({ searchParams }) {
  const next = safeNextPath((await searchParams)?.next);

  // 쿠키가 남아 있어도 만료됐을 수 있으므로 서버에 물어봅니다. 서버가 꺼져 있으면 폼을 그대로 보여 줍니다.
  const user = await getCurrentUser().catch(() => null);
  if (user && user.workspaces?.includes(workspaceOf(next))) {
    redirect(next ?? "/admin/dashboard");
  }

  return (
    <>
      <div className="login-screen">
        <LoginForm next={next} />
      </div>
    </>
  );
}
