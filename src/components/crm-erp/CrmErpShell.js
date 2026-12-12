"use client";

/* CRM + ERP 통합 워크스페이스 셸
   설계 기준: doc/crm-erp-architecture.md
   홈페이지 관리 CMS(/admin)와 분리된 사내 CRM + ERP 통합 화면입니다. */
import { useState } from "react";
import Link from "next/link";
import {
  CRM_ERP_ROLES,
  getCrmErpModule,
  getVisibleGroupsForRole,
} from "@/config/crmErp";
import { renderCrmErpView } from "@/components/crm-erp/views";
import {
  Building2,
  CheckSquare,
  ChevronDown,
  ClipboardList,
  Eye,
  FileText,
  FolderOpen,
  Layers,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Package,
  PanelTop,
  Receipt,
  Shield,
  ShoppingCart,
  Wrench,
} from "@/components/icons";

const MODULE_ICONS = {
  dashboard: LayoutDashboard,
  customers: Building2,
  inquiries: MessageSquare,
  contracts: FileText,
  projects: Package,
  designs: Layers,
  bom: ClipboardList,
  purchases: ShoppingCart,
  "production-qc": CheckSquare,
  "as-tickets": Wrench,
  settlements: Receipt,
  documents: FolderOpen,
  system: Shield,
};

export default function CrmErpShell({ initialSummary, initialRecordsByModule = {} }) {
  const [role, setRole] = useState(CRM_ERP_ROLES[0]);
  const [activeId, setActiveId] = useState("dashboard");
  const [mobile, setMobile] = useState(false);

  const visibleGroups = getVisibleGroupsForRole(role);
  const visibleIds = visibleGroups.flatMap(g => g.items.map(i => i.id));
  const currentId = visibleIds.includes(activeId) ? activeId : "dashboard";
  const activeModule = getCrmErpModule(currentId);

  function navigate(nextId) {
    setActiveId(nextId);
    setMobile(false);
    window.scrollTo(0, 0);
  }

  function changeRole(nextRole) {
    setRole(nextRole);
    const nextIds = getVisibleGroupsForRole(nextRole).flatMap(g => g.items.map(i => i.id));
    if (!nextIds.includes(currentId)) {
      navigate("dashboard");
    }
  }

  return (
    <div id="crm-erp-root">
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
            <span>CRM / ERP</span>
          </div>

          <div className="admin-workspace">
            LEVI SYSTEM 통합 운영
            <ChevronDown size={14} />
          </div>

          <div style={{ overflowY: "auto", flex: 1 }}>
            {visibleGroups.map(group => (
              <div key={group.key} style={{ marginBottom: 14 }}>
                <div className="side-label">{group.label}</div>
                {group.items.map(item => {
                  const Icon = MODULE_ICONS[item.id] || LayoutDashboard;
                  const isActive = currentId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`side-link ${isActive ? "active" : ""}`}
                      onClick={() => navigate(item.id)}
                    >
                      <Icon size={17} />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="sidebar-bottom">
            <div className="user-mini">
              <div className="avatar">L</div>
              <div>
                <b>운영 워크스페이스</b>
                <small>{role}</small>
              </div>
            </div>
            <Link className="side-link" href="/admin">
              <PanelTop size={16} />
              홈페이지 CMS (/admin)
            </Link>
          </div>
        </aside>

        <main className="admin-main">
          <header className="admin-topbar">
            <button
              type="button"
              className="admin-menu-toggle"
              aria-label="메뉴"
              onClick={() => setMobile(m => !m)}
            >
              <Menu size={24} />
            </button>
            <div className="admin-breadcrumb">
              {`CRM + ERP / ${activeModule.domain} / `}
              <b>{activeModule.label}</b>
            </div>
            <div className="admin-top-actions">
              <Link href="/" className="preview-link">
                <Eye size={15} /> 공개 사이트
              </Link>
              <div className="role-switch">
                <span>역할 보기</span>
                <select value={role} onChange={e => changeRole(e.target.value)}>
                  {CRM_ERP_ROLES.map(r => (
                    <option key={r}>{r}</option>
                  ))}
                </select>
              </div>
            </div>
          </header>

          <div className="admin-content">
            <div className="admin-page-heading">
              <div>
                <span className="admin-label">
                  {`LEVI SYSTEM WORKSPACE / ${activeModule.domain}${activeModule.phase ? ` / ${activeModule.phase}` : ""}`}
                </span>
                <h1>{activeModule.label}</h1>
                <p>{activeModule.desc}</p>
              </div>
            </div>

            {renderCrmErpView({
              activeId: currentId,
              moduleConfig: activeModule,
              summary: initialSummary,
              records: initialRecordsByModule[currentId] || [],
              onNavigate: navigate,
            })}
          </div>
        </main>
      </div>
    </div>
  );
}
