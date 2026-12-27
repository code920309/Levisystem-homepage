"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Activity,
  Bell,
  Eye,
  FileText,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  Menu,
  Package,
  PanelTop,
  Shield,
  Users,
} from "@/components/icons";
import AdminWorkspaceSwitcher from "@/components/AdminWorkspaceSwitcher";
import { logout } from "@/app/admin-login/actions";

/* menu = 조회 권한을 확인할 메뉴 키(_lib/menus.js 의 CMS_MENU_KEYS 와 같음). 대시보드는 안내 화면이라 누구나 봅니다. */
const navigation = [
  { label: "대시보드", href: "/admin/dashboard", Icon: LayoutDashboard },
  { label: "주요제품", href: "/admin/products", Icon: Package, menu: "products" },
  { label: "적용사례", href: "/admin/projects", Icon: FileText, menu: "projects" },
  { label: "최신기술", href: "/admin/technology", Icon: PanelTop, menu: "technology" },
  { label: "뉴스·자료", href: "/admin/news", Icon: FileText, menu: "news" },
  { label: "관리자 계정", href: "/admin/users", Icon: Users, menu: "users" },
  { label: "역할·권한", href: "/admin/roles", Icon: Shield, menu: "roles" },
  { label: "활동 기록", href: "/admin/activity", Icon: Activity, menu: "activity-logs" },
];

const roles = ["최고관리자", "관리자", "사례 작성자", "문의 담당자"];

/* 서버 레이아웃이 넘겨 주는 값
   userName = 로그인한 관리자 이름, roleNames = 실제 역할 이름(쉼표로 구분),
   allowedMenus = 조회 권한이 있는 메뉴 키. 없는 메뉴는 사이드바에서 숨깁니다(보안이 아니라 안내용. 막는 것은 서버). */
export default function AdminShell({ children, userName, roleNames, allowedMenus = [] }) {
  const pathname = usePathname();
  const [mobile, setMobile] = useState(false);
  const [role, setRole] = useState(roles[0]);
  const visibleNavigation = navigation.filter(item => !item.menu || allowedMenus.includes(item.menu));
  const selected = navigation.find(
    item => pathname === item.href || pathname.startsWith(`${item.href}/`)
  );

  return (
    <div id="admin-root">
      <div className="admin-shell">
        <aside className={`admin-sidebar ${mobile ? "show" : ""}`}>
          <Link className="admin-brand" href="/admin/dashboard" aria-label="관리자 대시보드">
            <img 
              src="/images/levi-logo.png" 
              alt="Levi system" 
              width={168} height={30}
            />
          </Link>
          <AdminWorkspaceSwitcher activeWorkspace="admin" />
          <div className="side-label">WORKSPACE</div>
          <nav aria-label="관리자 메뉴">
            {visibleNavigation.map(({ label, href, Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMobile(false)}
                className={`side-link ${selected?.href === href ? "active" : ""}`}
                aria-current={selected?.href === href ? "page" : undefined}
              >
                <Icon size={17} />
                {label}
              </Link>
            ))}
          </nav>
          <div className="sidebar-bottom">
            <div className="user-mini">
              <div className="avatar">{userName?.slice(0, 1) || "K"}</div>
              <div>
                <b>{userName || "[담당자명]"}</b>
                <small>{roleNames || role}</small>
              </div>
            </div>
            <Link className="side-link" href="/admin-password" onClick={() => setMobile(false)}>
              <LockKeyhole size={16} />
              비밀번호 변경
            </Link>
            {/* 로그아웃은 서버 세션을 끝내야 하므로 링크가 아니라 서버 액션(POST)입니다. */}
            <form action={logout} style={{ display: "contents" }}>
              <button type="submit" className="side-link">
                <LogOut size={16} />
                로그아웃
              </button>
            </form>
          </div>
        </aside>
        <main className="admin-main">
          <header className="admin-topbar">
            <button
              type="button"
              className="admin-menu-toggle"
              aria-label="관리자 메뉴 열기"
              aria-expanded={mobile}
              onClick={() => setMobile(value => !value)}
            >
              <Menu size={24} />
            </button>
            <div className="admin-breadcrumb">
              관리자 / <b>{selected?.label ?? "대시보드"}</b>
            </div>
            <div className="admin-top-actions">
              <Link className="preview-link" href="/" target="_blank">
                <Eye size={15} /> 사이트 미리보기
              </Link>
              <button type="button" className="icon-button" aria-label="알림">
                <Bell size={17} />
              </button>
              <label className="role-switch">
                <span>시안 역할</span>
                <select value={role} onChange={event => setRole(event.target.value)}>
                  {roles.map(item => <option key={item}>{item}</option>)}
                </select>
              </label>
            </div>
          </header>
          <div className="admin-content">{children}</div>
        </main>
      </div>
      <style jsx global>{`
        #admin-root .admin-menu-toggle { display: none; }
        #admin-root .toolbar-left { display: flex; gap: 8px; }
        #admin-root .toolbar-left select,
        #admin-root .toolbar-right input {
          min-height: 38px; border: 1px solid var(--line); background: #fff;
          padding: 0 10px; font-size: 11px; border-radius: 3px;
        }
        #admin-root .toolbar-right input { width: min(250px, 100%); }
        #admin-root .admin-resource-grid {
          display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px;
        }
        #admin-root .admin-resource-card { display: block; color: inherit; }
        #admin-root .admin-resource-card > span { font-size: 15px; font-weight: 700; }
        #admin-root .admin-resource-card p,
        #admin-root .admin-data-note { color: #77868a; font-size: 11px; line-height: 1.7; }
        #admin-root .admin-resource-card b { color: var(--brand-dark); font-size: 10px; }
        #admin-root .admin-data-note { margin: 14px 0 0; }
        #admin-root .empty-row { padding: 26px; text-align: center; color: #77868a; }
        #admin-root .editor-panel { margin-bottom: 20px; }
        #admin-root .editor-grid { margin-top: 20px; }
        #admin-root .editor-grid .field > span { display: block; }
        #admin-root .editor-footer { flex-wrap: wrap; gap: 12px; }
        #admin-root .editor-footer p { flex: 1 1 100%; margin: 0; color: #52646a; }
        #admin-root .editor-footer .form-actions { display: flex; gap: 8px; margin: 0 0 0 auto; }
        #admin-root .editor-footer p.form-error,
        #admin-root .form-error { color: #b14338; font-size: 11px; }
        #admin-root .link-button.danger { color: #b14338; margin-left: 12px; cursor: pointer; }
        #admin-root .btn.danger { border-color: #d9a29c; background: transparent; color: #b14338; }
        #admin-root .btn.danger:hover { border-color: #b14338; background: #fbefee; }
        #admin-root .link-button:disabled,
        #admin-root .btn:disabled { opacity: .55; cursor: default; }
        #admin-root .editor-grid .field .btn { min-height: 35px; padding: 0 11px; font-size: 10px; }
        #admin-root .thumbnail-field { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
        #admin-root .thumbnail-field img,
        #admin-root .thumbnail-empty {
          width: 160px; height: 100px; border: 1px solid #cbd5d6; border-radius: 3px;
          background: #f4f6f6; object-fit: contain;
        }
        #admin-root .thumbnail-empty { display: grid; place-items: center; color: #7a898d; font-weight: 400; }
        #admin-root .body-editor-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; color: #34484d; }
        #admin-root .body-editor-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
        #admin-root .mode-switch { display: inline-flex; border: 1px solid #cbd5d6; border-radius: 3px; overflow: hidden; }
        #admin-root .mode-btn {
          border: 0; background: #f4f6f6; color: #52646a; font-size: 11px; padding: 6px 10px; cursor: pointer;
        }
        #admin-root .mode-btn.active { background: #1f5e99; color: #fff; font-weight: 600; }
        #admin-root .editor-info-banner {
          margin: 6px 0 0; padding: 8px 12px; border: 1px solid #c9dce9; border-radius: 3px;
          background: #f2f7fb; color: #2b5070; font-size: 11px;
        }
        #admin-root .tiptap-wrap {
          border: 1px solid #cbd5d6; border-radius: 3px; background: #fff; overflow: hidden;
        }
        #admin-root .tiptap-toolbar {
          display: flex; flex-wrap: wrap; align-items: center; gap: 4px; padding: 8px;
          border-bottom: 1px solid #dce3e5; background: #f7f9fa;
        }
        #admin-root .tiptap-toolbar button {
          min-height: 28px; padding: 0 8px; border: 1px solid #d5dde0; border-radius: 3px;
          background: #fff; color: #34484d; font-size: 11px; cursor: pointer;
        }
        #admin-root .tiptap-toolbar button:hover:not(:disabled) { border-color: #1f5e99; color: #1f5e99; }
        #admin-root .tiptap-toolbar button.is-active { background: #1f5e99; border-color: #1f5e99; color: #fff; }
        #admin-root .tiptap-toolbar button:disabled { opacity: 0.45; cursor: default; }
        #admin-root .tiptap-toolbar .toolbar-sep { width: 1px; height: 18px; background: #d5dde0; margin: 0 2px; }
        #admin-root .tiptap-editor {
          min-height: 300px; max-height: 70vh; padding: 20px; overflow: auto;
          font-size: 15px; font-weight: 400; line-height: 1.7; cursor: text;
        }
        #admin-root .tiptap-editor:focus { outline: 0; }
        #admin-root .tiptap-editor p { margin: 0 0 12px; }
        #admin-root .tiptap-editor h2 { font-size: 22px; margin: 22px 0 10px; }
        #admin-root .tiptap-editor h3 { font-size: 18px; margin: 18px 0 8px; }
        #admin-root .tiptap-editor ul,
        #admin-root .tiptap-editor ol { margin: 0 0 12px; padding-left: 22px; }
        #admin-root .tiptap-editor blockquote {
          margin: 12px 0; padding: 8px 14px; border-left: 3px solid #1f5e99; background: #f7f9fa; color: #465a60;
        }
        #admin-root .tiptap-editor img { max-width: 100%; height: auto; border-radius: 4px; margin: 8px 0; }
        #admin-root .tiptap-editor table { width: 100%; border-collapse: collapse; margin: 12px 0; }
        #admin-root .tiptap-editor th,
        #admin-root .tiptap-editor td { border: 1px solid #cbd5d6; padding: 8px 10px; font-size: 13px; text-align: left; }
        #admin-root .tiptap-editor th { background: #f4f6f6; font-weight: 600; }
        #admin-root .html-source-editor {
          width: 100%; padding: 14px; border: 1px solid #cbd5d6; border-radius: 3px;
          background: #fafbfc; font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
          font-size: 12px; line-height: 1.6;
        }
        #admin-root .checkbox-field {
          flex-direction: row; align-items: center; gap: 8px; align-self: end; min-height: 38px;
        }
        #admin-root .checkbox-field input[type="checkbox"] { width: 16px; height: 16px; margin: 0; }
        #admin-root .admin-inline-form {
          display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 10px;
          margin-top: 14px; padding: 14px; border: 1px solid #e1e6e8; border-radius: 4px; background: #f9fbfb;
        }
        #admin-root .admin-inline-actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-top: 10px; }
        #admin-root .admin-pill-list { display: flex; flex-wrap: wrap; gap: 6px; }
        #admin-root .admin-pill {
          display: inline-flex; align-items: center; gap: 4px; padding: 3px 8px;
          border: 1px solid #d5dde0; border-radius: 999px; background: #f4f6f6; font-size: 11px;
        }
        #admin-root .perm-table th,
        #admin-root .perm-table td { text-align: center; padding: 8px; }
        #admin-root .perm-table th:first-child,
        #admin-root .perm-table td:first-child { text-align: left; }
        #admin-root .admin-ok { color: #1f6b4b; font-size: 11px; margin: 8px 0 0; }
        #admin-root .sr-only {
          position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
          overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0;
        }
        @media (max-width: 700px) {
          #admin-root .admin-menu-toggle { display: inline-flex; border: 0; background: transparent; padding: 4px; }
          #admin-root .admin-resource-grid { grid-template-columns: 1fr; }
          #admin-root .toolbar-left { flex-wrap: wrap; }
          #admin-root .toolbar-left select { flex: 1; min-width: 130px; }
          #admin-root .toolbar-right input { width: 100%; }
          #admin-root .admin-toolbar .toolbar-right { width: 100%; }
          #admin-root .editor-grid { grid-template-columns: 1fr; }
          #admin-root .editor-grid .field.full { grid-column: auto; }
          #admin-root .editor-footer { flex-direction: row; align-items: center; }
          #admin-root .editor-footer .form-actions { width: auto; }
        }
      `}</style>
    </div>
  );
}
