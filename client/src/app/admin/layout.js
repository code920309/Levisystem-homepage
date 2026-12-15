import AdminShell from "./_components/AdminShell";

export const metadata = {
  title: { absolute: "관리자 | 리바이시스템 CMS" },
  description: "리바이시스템 웹사이트의 공개 콘텐츠를 관리합니다.",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }) {
  return <AdminShell>{children}</AdminShell>;
}
