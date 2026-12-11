/* 관리자(CMS) 화면 (원본: kkk/admin.html + kkk/js/admin.js)
   metadata 는 서버 컴포넌트에서만 내보낼 수 있어서 이 파일은 서버 컴포넌트로 두고,
   클릭·상태가 필요한 화면은 클라이언트 컴포넌트 components/admin/AdminShell.js 가 그립니다. */
import AdminShell from "@/components/admin/AdminShell";

export const metadata = {
  title: { absolute: "관리자 | 리바이시스템 CMS" },
  description:
    "리바이시스템 웹사이트의 시공사례, 상담신청, 일반 콘텐츠, 계정·권한을 관리하는 CMS 화면입니다.",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminShell />;
}
