"use client";
/* 관리자(CMS) 화면 (원본: kkk/js/admin.js)
   원본처럼 상태({ role, section, mobile, caseEdit })에 따라 화면을 다시 그립니다.
   관리자 화면은 /admin 주소 하나이고, 메뉴별 화면은 section 상태로 고릅니다(주소가 따로 없음).

   끊어 둔 화면 (views.js 에 화면 코드는 남겨 두었고, 여기서만 열리지 않게 막습니다)
   - 상담신청 관리, 상담신청 관리:detail  메뉴에서 뺐습니다 (상담은 ERP 에서 처리할 예정, ERP 미구현)
   - 계정·권한 관리                      메뉴에서 뺐습니다
   다시 쓰려면 DISCONNECTED 에서 빼고 navItems 에 메뉴를 되돌리면 됩니다.
   (상담 상세를 다시 쓰면 예전의 inquiryOpen 상태와 open-inquiry / close-inquiry 클릭 처리도 되살려야 합니다)
   views.js 안의 버튼은 data-go / data-act 속성만 갖고 있으므로,
   원본과 같이 바깥(#admin-root) 한 곳에서 클릭을 받아 속성을 보고 처리합니다. */
import { useState } from "react";
import Link from "next/link";
import adminViews from "@/components/admin/views";
import {
  Activity,
  Bell,
  ChevronDown,
  Eye,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  MoreHorizontal,
  PanelTop,
  Plus,
  Settings,
} from "@/components/icons";

const roles = ["최고관리자", "관리자", "사례 작성자", "문의 담당자"];
const superOnly = ["사이트 설정", "활동 기록"];
const navItems = [
  ["대시보드", LayoutDashboard],
  ["시공사례 관리", FileText],
  ["일반 콘텐츠", PanelTop],
  ["사이트 설정", Settings],
  ["활동 기록", Activity],
];
/* 관리자 화면 안에서 열지 않는 화면 (data-section / data-go 로 불려도 무시) */
const DISCONNECTED = ["상담신청 관리", "상담신청 관리:detail", "계정·권한 관리"];

function desc(section) {
  if (section === "대시보드") return "사이트 운영 현황을 한눈에 확인하세요.";
  if (section === "시공사례 관리") return "시공사례를 작성하고 공개 상태를 관리합니다.";
  return `${section}를 관리합니다.`;
}

export default function AdminShell() {
  const [role, setRole] = useState("최고관리자");
  const [section, setSection] = useState("대시보드");
  const [mobile, setMobile] = useState(false);
  const [caseEdit, setCaseEdit] = useState(false);

  const visible = navItems.filter(([name]) => !superOnly.includes(name) || role === "최고관리자");

  function go(next) {
    if (DISCONNECTED.includes(next)) return;
    setSection(next);
    setMobile(false);
    setCaseEdit(false); /* 메뉴를 옮기면 하위 화면 상태는 처음으로 */
    window.scrollTo(0, 0);
  }

  function changeRole(next) {
    setRole(next);
    /* 권한이 없는 메뉴를 보고 있었다면 대시보드로 */
    if (next !== "최고관리자" && superOnly.includes(section)) go("대시보드");
  }

  /* 원본 admin.js 의 document click 처리와 같은 순서 */
  function handleClick(e) {
    const t = e.target;
    let el;
    if ((el = t.closest("[data-section]"))) return go(el.getAttribute("data-section"));
    if ((el = t.closest("[data-go]"))) return go(el.getAttribute("data-go"));
    if (t.closest("[data-toggle-menu]")) return setMobile(m => !m);
    if (t.closest('[data-act="toggle-edit"]')) return setCaseEdit(v => !v);
    if (t.closest('[data-act="edit"]')) return setCaseEdit(true);
  }

  /* 끊어 둔 화면은 어떤 경로로도 그리지 않습니다 (go 에서 막지만 한 번 더) */
  const shown = DISCONNECTED.includes(section) ? "대시보드" : section;
  let content = adminViews[shown] ?? adminViews["활동 기록"];
  if (shown === "시공사례 관리" && caseEdit) content = adminViews["시공사례 관리:edit"];

  return (
    <div id="admin-root" onClick={handleClick}>
      <div className="admin-shell">
        <aside className={`admin-sidebar ${mobile ? "show" : ""}`}>
          <div className="admin-brand">
            <div className="brand-mark">
              <img
                src="/images/levi-logo.png"
                alt="Levi system"
                style={{ height: 30, width: "auto" }}
              />
            </div>
            <span>CMS</span>
          </div>
          <div className="admin-workspace">
            LEVI SYSTEM 웹사이트
            <ChevronDown size={14} />
          </div>
          <div className="side-label">WORKSPACE</div>
          {visible.map(([name, Icon]) => (
            <button
              key={name}
              type="button"
              className={`side-link ${shown === name ? "active" : ""}`}
              data-section={name}
            >
              <Icon size={17} />
              {name}
            </button>
          ))}
          <div className="sidebar-bottom">
            <div className="user-mini">
              <div className="avatar">K</div>
              <div>
                <b>[담당자명]</b>
                <small>{role}</small>
              </div>
              <MoreHorizontal size={18} />
            </div>
            <Link className="side-link" href="/admin-login">
              <LogOut size={16} />
              로그아웃
            </Link>
          </div>
        </aside>
        <main className="admin-main">
          <header className="admin-topbar">
            <button type="button" className="admin-menu-toggle" data-toggle-menu aria-label="메뉴">
              <Menu size={24} />
            </button>
            <div className="admin-breadcrumb">
              관리자 / <b>{shown}</b>
            </div>
            <div className="admin-top-actions">
              <button type="button" className="preview-link">
                <Eye size={15} /> 사이트 미리보기
              </button>
              <button type="button" className="icon-button">
                <Bell size={17} />
                <i />
              </button>
              <div className="role-switch">
                <span>시안 역할</span>
                <select data-role value={role} onChange={e => changeRole(e.target.value)}>
                  {roles.map(r => (
                    <option key={r}>{r}</option>
                  ))}
                </select>
              </div>
            </div>
          </header>
          <div className="admin-content">
            <div className="admin-page-heading">
              <div>
                <span className="admin-label">LEVI SYSTEM CMS　/　2026.[접수일 입력]</span>
                <h1>{shown}</h1>
                <p>{desc(shown)}</p>
              </div>
              {shown === "대시보드" && (
                <button type="button" className="btn primary">
                  <Plus size={16} /> 새 콘텐츠 등록
                </button>
              )}
            </div>
            {content}
          </div>
        </main>
      </div>
    </div>
  );
}
