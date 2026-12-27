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
        #admin-root .body-editor-head { display: flex; align-items: center; justify-content: space-between; color: #34484d; }
        #admin-root .body-editor {
          min-height: 260px; max-height: 70vh; margin: 0; padding: 20px; overflow: auto;
          border: 1px solid #cbd5d6; border-radius: 3px; background: #fff;
          font-size: 15px; font-weight: 400; cursor: text;
        }
        #admin-root .body-editor:focus { outline: 0; border-color: #1f5e99; }
        #admin-root .body-editor p { margin: 0; }
        #admin-root .body-editor b { color: inherit; }
        #admin-root .body-editor .lv-fig img { max-width: 480px; cursor: pointer; }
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
