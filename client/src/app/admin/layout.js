import { can, requireWorkspace, WORKSPACES } from "@/lib/auth";
import WorkspaceForbidden from "@/components/WorkspaceForbidden";
import AdminShell from "./_components/AdminShell";
import { CMS_MENU_KEYS } from "./_lib/menus";

export const metadata = {
  title: { absolute: "관리자 | 리바이시스템 CMS" },
  description: "리바이시스템 웹사이트의 공개 콘텐츠를 관리합니다.",
  robots: { index: false, follow: false },
};

/* 로그인 확인: 세션이 없거나 만료되면 로그인 화면으로, CMS 역할이 없으면 권한 안내를 보여 줍니다.
   메뉴별 권한: 조회 권한이 있는 메뉴만 사이드바에 보이고(allowedMenus), 주소로 직접 열면 메뉴 폴더의
   layout.js(MenuGuard)가 안내를 보여 줍니다. 최종 확인은 각 API 요청을 받는 Spring 이 합니다. */
export default async function AdminLayout({ children }) {
  const { user, allowed } = await requireWorkspace(WORKSPACES.CMS);
  if (!allowed) return <WorkspaceForbidden workspaceLabel="홈페이지 콘텐츠 관리(CMS)" />;

  const allowedMenus = CMS_MENU_KEYS.filter(menu => can(user, WORKSPACES.CMS, menu, "view"));
  const roleNames = user.roles?.map(role => role.roleName).join(", ");
  return (
    <AdminShell userName={user.displayName} roleNames={roleNames} allowedMenus={allowedMenus}>
      {children}
    </AdminShell>
  );
}
