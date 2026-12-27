"use client";

/* CRM + ERP 통합 워크스페이스 셸
   설계 기준: docs/crm-erp-architecture.md
   홈페이지 관리 CMS(/admin)와 분리된 사내 CRM + ERP 통합 화면입니다. */
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CRM_ERP_ROLES,
  getCrmErpModule,
  getVisibleGroupsForRole,
} from "@/config/crmErp";
import { renderCrmErpView } from "@/components/crm-erp/views";
import {
  Building2,
  CheckSquare,
  ClipboardList,
  Eye,
  FileText,
  FolderOpen,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  PanelTop,
  Receipt,
  Shield,
  ShoppingCart,
  Wrench,
} from "@/components/icons";
import AdminWorkspaceSwitcher from "@/components/AdminWorkspaceSwitcher";
import { logout } from "@/app/admin-login/actions";
import CrmErpCrudDialog from "@/components/crm-erp/CrmErpCrudDialog";
import { deleteCrmErpRecord } from "@/app/crm-erp/actions";

const MODULE_ICONS = {
  dashboard: LayoutDashboard,
  customers: Building2,
  inquiries: MessageSquare,
  contracts: FileText,
  projects: Package,
  bom: ClipboardList,
  purchases: ShoppingCart,
  "production-qc": CheckSquare,
  "as-tickets": Wrench,
  settlements: Receipt,
  documents: FolderOpen,
  system: Shield,
};

/* 서버 페이지가 넘겨 주는 값
   allowedModules = 로그인한 관리자가 조회 권한을 가진 모듈 id. 없는 모듈은 메뉴에서 숨깁니다
                    (안내용. 실제로 막는 것은 Spring). 넘기지 않으면 모두 보입니다.
   userName·roleNames = 로그인한 관리자 이름과 실제 역할 이름 */
export default function CrmErpShell({
  initialSummary,
  initialRecordsByModule = {},
  allowedModules,
  userName,
  roleNames,
}) {
  const router = useRouter();
  const [role, setRole] = useState(CRM_ERP_ROLES[0]);
  const [activeId, setActiveId] = useState("dashboard");
  const [mobile, setMobile] = useState(false);
  const [crudDialog, setCrudDialog] = useState(null);

  // 시안 역할(role) 필터와 실제 권한(allowedModules) 필터를 함께 적용합니다.
  const visibleGroups = getVisibleGroupsForRole(role)
    .map(group => ({
      ...group,
      items: allowedModules ? group.items.filter(item => allowedModules.includes(item.id)) : group.items,
    }))
    .filter(group => group.items.length > 0);
  const visibleIds = visibleGroups.flatMap(g => g.items.map(i => i.id));
  const currentId = visibleIds.includes(activeId) ? activeId : (visibleIds[0] ?? "dashboard");
  const activeModule = getCrmErpModule(currentId);

  function navigate(nextId) {
    setActiveId(nextId);
    setMobile(false);
    window.scrollTo(0, 0);
  }

  function changeRole(nextRole) {
    setRole(nextRole);
    const nextIds = getVisibleGroupsForRole(nextRole)
      .flatMap(g => g.items.map(i => i.id))
      .filter(id => !allowedModules || allowedModules.includes(id));
    if (!nextIds.includes(currentId)) {
      navigate("dashboard");
    }
  }

  function openCreate(actionId, defaults = {}, afterSave) {
    setCrudDialog({ actionId, mode: "create", defaults, afterSave });
  }

  function openManage(actionId, afterSave) {
    setCrudDialog({ actionId, mode: "manage", afterSave });
  }

  function openEdit(actionId, recordId, afterSave) {
    setCrudDialog({ actionId, mode: "edit", recordId, afterSave });
  }

  async function removeRecord(actionId, recordId) {
    const result = await deleteCrmErpRecord(actionId, recordId);
    if (!result.error) router.refresh();
    return result;
  }

  function finishCrud() {
    const afterSave = crudDialog?.afterSave;
    setCrudDialog(null);
    router.refresh();
    afterSave?.();
  }

  return (
    <div id="crm-erp-root">
      <div className="admin-shell">
        <aside className={`admin-sidebar ${mobile ? "show" : ""}`}>
          <div className="admin-brand">
            <img
              src="/images/levi-logo.png"
              alt="Levi system"
              width={168} height={30}
             />
          </div>

          <AdminWorkspaceSwitcher activeWorkspace="crm-erp" />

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
              <div className="avatar">{userName?.slice(0, 1) || "L"}</div>
              <div>
                <b>{userName || "운영 워크스페이스"}</b>
                <small>{roleNames || role}</small>
              </div>
            </div>
            <Link className="side-link" href="/admin">
              <PanelTop size={16} />
              홈페이지 CMS (/admin)
            </Link>
            <Link className="side-link" href="/admin-password">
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
              onCreate: openCreate,
              onManage: openManage,
              onEdit: openEdit,
              onDelete: removeRecord,
            })}
          </div>
        </main>
      </div>
      {crudDialog && (
        <CrmErpCrudDialog
          key={`${crudDialog.actionId}:${crudDialog.mode}:${crudDialog.recordId ?? "new"}`}
          actionId={crudDialog.actionId}
          mode={crudDialog.mode}
          recordId={crudDialog.recordId ?? null}
          defaults={crudDialog.defaults || {}}
          onClose={() => setCrudDialog(null)}
          onSaved={finishCrud}
        />
      )}
    </div>
  );
}
