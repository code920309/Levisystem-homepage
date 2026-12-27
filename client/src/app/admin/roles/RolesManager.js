"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createRole, deleteRole, saveRolePermissions } from "./actions";

const SCOPES = ["CMS", "CRM_ERP", "BOTH"];
const SUGGESTED_MENUS = [
  "*",
  "products",
  "projects",
  "technology",
  "news",
  "users",
  "roles",
  "activity-logs",
  "dashboard",
  "customers",
  "inquiries",
  "contracts",
  "bom",
  "purchases",
  "production-qc",
  "as-tickets",
  "settlements",
  "documents",
  "system",
];

export default function RolesManager({ roles, permissionsByRole }) {
  const router = useRouter();
  const [newRole, setNewRole] = useState({ roleName: "", roleScope: "CMS" });
  const [activeRoleId, setActiveRoleId] = useState(roles[0]?.id ?? null);
  const [rows, setRows] = useState(() => permissionsByRole[roles[0]?.id] ?? []);
  const [newMenuKey, setNewMenuKey] = useState("");
  const [message, setMessage] = useState("");
  const [ok, setOk] = useState("");
  const [pending, startTransition] = useTransition();

  const activeRole = roles.find(r => r.id === activeRoleId) ?? null;

  function selectRole(roleId) {
    setActiveRoleId(roleId);
    setRows(permissionsByRole[roleId] ?? []);
    setMessage("");
    setOk("");
  }

  function handleCreateRole(event) {
    event.preventDefault();
    setMessage("");
    setOk("");
    startTransition(async () => {
      const result = await createRole(newRole);
      if (result.error) setMessage(result.error);
      else {
        setOk("역할이 추가되었습니다.");
        setNewRole({ roleName: "", roleScope: "CMS" });
        router.refresh();
      }
    });
  }

  function handleDeleteRole(role) {
    if (!window.confirm(`"${role.roleName}" 역할을 삭제할까요?`)) return;
    setMessage("");
    setOk("");
    startTransition(async () => {
      const result = await deleteRole(role.id);
      if (result.error) setMessage(result.error);
      else {
        setOk("역할이 삭제되었습니다.");
        router.refresh();
      }
    });
  }

  function togglePerm(menuKey, field) {
    setRows(prev => prev.map(row => (row.menuKey === menuKey ? { ...row, [field]: !row[field] } : row)));
  }

  function addMenuRow() {
    const key = newMenuKey.trim();
    if (!key) return;
    if (rows.some(r => r.menuKey === key)) {
      setMessage("이미 목록에 있는 메뉴 키입니다.");
      return;
    }
    setMessage("");
    setRows(prev => [...prev, { menuKey: key, canView: true, canCreate: false, canEdit: false, canDelete: false, canExport: false }]);
    setNewMenuKey("");
  }

  function removeMenuRow(menuKey) {
    setRows(prev => prev.filter(r => r.menuKey !== menuKey));
  }

  function handleSavePerms() {
    if (!activeRoleId) return;
    setMessage("");
    setOk("");
    startTransition(async () => {
      const result = await saveRolePermissions(activeRoleId, rows);
      if (result.error) setMessage(result.error);
      else {
        setOk("권한이 저장되었습니다.");
        router.refresh();
      }
    });
  }

  return (
    <>
      <div className="admin-page-heading">
        <div>
          <span className="admin-label">LEVI SYSTEM CMS / 권한</span>
          <h1>역할·권한 관리</h1>
          <p>역할(CMS / CRM_ERP / BOTH)을 만들고 메뉴별 조회·등록·수정·삭제·내보내기 권한을 설정합니다.</p>
        </div>
      </div>

      <section className="admin-panel">
        <form className="admin-inline-form" onSubmit={handleCreateRole}>
          <label className="field">
            <span>새 역할명</span>
            <input required value={newRole.roleName} onChange={e => setNewRole(r => ({ ...r, roleName: e.target.value }))} placeholder="예: 콘텐츠 편집자" />
          </label>
          <label className="field">
            <span>범위</span>
            <select value={newRole.roleScope} onChange={e => setNewRole(r => ({ ...r, roleScope: e.target.value }))}>
              {SCOPES.map(scope => <option key={scope} value={scope}>{scope}</option>)}
            </select>
          </label>
          <div className="admin-inline-actions">
            <button type="submit" className="btn primary" disabled={pending}>역할 추가</button>
          </div>
        </form>

        <div className="table-wrap" style={{ marginTop: 14 }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col">역할명</th>
                <th scope="col">범위</th>
                <th scope="col">권한 수</th>
                <th scope="col">관리</th>
              </tr>
            </thead>
            <tbody>
              {roles.map(role => (
                <tr key={role.id} style={role.id === activeRoleId ? { background: "#f2f7fb" } : undefined}>
                  <td><b>{role.roleName}</b></td>
                  <td>{role.roleScope}</td>
                  <td>{(permissionsByRole[role.id] ?? []).length}</td>
                  <td>
                    <button type="button" className="link-button" onClick={() => selectRole(role.id)}>권한 편집</button>
                    <button type="button" className="link-button danger" disabled={pending} onClick={() => handleDeleteRole(role)}>삭제</button>
                  </td>
                </tr>
              ))}
              {roles.length === 0 && (
                <tr><td colSpan={4} className="empty-row">등록된 역할이 없습니다.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {activeRole && (
          <div style={{ marginTop: 22 }}>
            <div className="body-editor-head">
              <h2 style={{ fontSize: 15, margin: 0 }}>{activeRole.roleName} ({activeRole.roleScope}) 메뉴 권한</h2>
              <div className="body-editor-actions">
                <input
                  list="menu-key-options"
                  value={newMenuKey}
                  onChange={e => setNewMenuKey(e.target.value)}
                  placeholder="메뉴 키 추가 (예: products, *)"
                  style={{ minHeight: 34, padding: "0 10px", border: "1px solid #cbd5d6", borderRadius: 3, fontSize: 12 }}
                />
                <datalist id="menu-key-options">
                  {SUGGESTED_MENUS.map(key => <option key={key} value={key} />)}
                </datalist>
                <button type="button" className="btn outline" onClick={addMenuRow}>메뉴 추가</button>
                <button type="button" className="btn primary" disabled={pending} onClick={handleSavePerms}>권한 저장</button>
              </div>
            </div>

            <div className="table-wrap" style={{ marginTop: 10 }}>
              <table className="admin-table perm-table">
                <thead>
                  <tr>
                    <th scope="col">메뉴 키</th>
                    <th scope="col">조회</th>
                    <th scope="col">등록</th>
                    <th scope="col">수정</th>
                    <th scope="col">삭제</th>
                    <th scope="col">내보내기</th>
                    <th scope="col">제거</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(row => (
                    <tr key={row.menuKey}>
                      <td><b>{row.menuKey}</b></td>
                      {["canView", "canCreate", "canEdit", "canDelete", "canExport"].map(field => (
                        <td key={field}>
                          <input type="checkbox" checked={Boolean(row[field])} onChange={() => togglePerm(row.menuKey, field)} aria-label={`${row.menuKey} ${field}`} />
                        </td>
                      ))}
                      <td>
                        <button type="button" className="link-button danger" onClick={() => removeMenuRow(row.menuKey)}>제거</button>
                      </td>
                    </tr>
                  ))}
                  {rows.length === 0 && (
                    <tr><td colSpan={7} className="empty-row">지정된 메뉴 권한이 없습니다.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {message && <p className="form-error" role="alert">{message}</p>}
        {ok && <p className="admin-ok">{ok}</p>}
      </section>
    </>
  );
}
