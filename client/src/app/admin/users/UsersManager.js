"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createAdminUser, forceLogoutUser, updateAdminUser, updateUserRoles } from "./actions";

const STATUS_OPTIONS = ["ACTIVE", "INACTIVE", "LOCKED"];

export default function UsersManager({ users, roles, rolesByUser }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [ok, setOk] = useState("");
  const [pending, startTransition] = useTransition();
  const [newUser, setNewUser] = useState({ email: "", displayName: "", password: "", status: "ACTIVE" });
  const [editing, setEditing] = useState(null);
  const [selectedRoles, setSelectedRoles] = useState([]);

  function openEdit(user) {
    setEditing({ id: user.id, email: user.email, displayName: user.displayName, status: user.status, password: "" });
    setSelectedRoles((rolesByUser[user.id] ?? []).map(r => r.id));
    setMessage("");
    setOk("");
  }

  function handleCreate(event) {
    event.preventDefault();
    setMessage("");
    setOk("");
    startTransition(async () => {
      const result = await createAdminUser(newUser);
      if (result.error) {
        setMessage(result.error);
        return;
      }
      setOk("관리자 계정이 생성되었습니다.");
      setNewUser({ email: "", displayName: "", password: "", status: "ACTIVE" });
      router.refresh();
    });
  }

  function handleSaveEdit(event) {
    event.preventDefault();
    if (!editing) return;
    setMessage("");
    setOk("");
    startTransition(async () => {
      const userRes = await updateAdminUser(editing.id, {
        displayName: editing.displayName,
        status: editing.status,
        password: editing.password || undefined,
      });
      if (userRes.error) {
        setMessage(userRes.error);
        return;
      }
      const roleRes = await updateUserRoles(editing.id, selectedRoles);
      if (roleRes.error) {
        setMessage(roleRes.error);
        return;
      }
      setOk("계정 정보와 역할이 저장되었습니다.");
      setEditing(null);
      router.refresh();
    });
  }

  function handleForceLogout(user) {
    if (!window.confirm(`"${user.displayName}" 계정의 모든 활성 세션을 로그아웃시킬까요?`)) return;
    setMessage("");
    setOk("");
    startTransition(async () => {
      const result = await forceLogoutUser(user.id);
      if (result.error) setMessage(result.error);
      else setOk("모든 세션을 종료했습니다.");
    });
  }

  function toggleRole(roleId) {
    setSelectedRoles(prev => (prev.includes(roleId) ? prev.filter(id => id !== roleId) : [...prev, roleId]));
  }

  return (
    <>
      <div className="admin-page-heading">
        <div>
          <span className="admin-label">LEVI SYSTEM CMS / 계정</span>
          <h1>관리자 계정 관리</h1>
          <p>관리자 계정 생성·상태 변경·비밀번호 재설정·역할 부여 및 강제 로그아웃을 처리합니다.</p>
        </div>
      </div>

      <section className="admin-panel">
        <h2 style={{ fontSize: 14, margin: 0 }}>새 계정 등록</h2>
        <form className="admin-inline-form" onSubmit={handleCreate}>
          <label className="field">
            <span>이메일</span>
            <input type="email" required value={newUser.email} onChange={e => setNewUser(u => ({ ...u, email: e.target.value }))} placeholder="user@levisystem.co.kr" />
          </label>
          <label className="field">
            <span>담당자명</span>
            <input required value={newUser.displayName} onChange={e => setNewUser(u => ({ ...u, displayName: e.target.value }))} placeholder="홍길동" />
          </label>
          <label className="field">
            <span>초기 비밀번호 (8자 이상)</span>
            <input type="password" required minLength={8} value={newUser.password} onChange={e => setNewUser(u => ({ ...u, password: e.target.value }))} />
          </label>
          <label className="field">
            <span>상태</span>
            <select value={newUser.status} onChange={e => setNewUser(u => ({ ...u, status: e.target.value }))}>
              {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
          <div className="admin-inline-actions">
            <button type="submit" className="btn primary" disabled={pending}>계정 생성</button>
          </div>
        </form>

        {editing && (
          <form className="admin-inline-form" style={{ marginTop: 16, borderColor: "#1f5e99" }} onSubmit={handleSaveEdit}>
            <label className="field">
              <span>수정 대상</span>
              <input value={editing.email} readOnly />
            </label>
            <label className="field">
              <span>담당자명</span>
              <input required value={editing.displayName} onChange={e => setEditing(u => ({ ...u, displayName: e.target.value }))} />
            </label>
            <label className="field">
              <span>상태</span>
              <select value={editing.status} onChange={e => setEditing(u => ({ ...u, status: e.target.value }))}>
                {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
            <label className="field">
              <span>새 비밀번호 (선택)</span>
              <input type="password" minLength={8} value={editing.password} onChange={e => setEditing(u => ({ ...u, password: e.target.value }))} placeholder="변경 시에만 입력" />
            </label>
            <div className="field" style={{ gridColumn: "1 / -1" }}>
              <span>역할 부여</span>
              <div className="admin-pill-list">
                {roles.map(role => (
                  <label key={role.id} className="admin-pill">
                    <input
                      type="checkbox"
                      checked={selectedRoles.includes(role.id)}
                      onChange={() => toggleRole(role.id)}
                    />
                    {role.roleName} ({role.roleScope})
                  </label>
                ))}
              </div>
            </div>
            <div className="admin-inline-actions" style={{ gridColumn: "1 / -1" }}>
              <button type="submit" className="btn primary" disabled={pending}>변경 저장</button>
              <button type="button" className="btn outline" onClick={() => setEditing(null)}>취소</button>
            </div>
          </form>
        )}

        {message && <p className="form-error" role="alert">{message}</p>}
        {ok && <p className="admin-ok">{ok}</p>}

        <div className="table-wrap" style={{ marginTop: 18 }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col">이메일 / 이름</th>
                <th scope="col">상태</th>
                <th scope="col">역할</th>
                <th scope="col">최근 로그인</th>
                <th scope="col">관리</th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user.id}>
                  <td><b>{user.displayName}</b><small>{user.email}</small></td>
                  <td><span className="badge published">{user.status}</span></td>
                  <td>
                    <div className="admin-pill-list">
                      {(rolesByUser[user.id] ?? []).map(r => (
                        <span key={r.id} className="admin-pill">{r.roleName}</span>
                      ))}
                      {(rolesByUser[user.id] ?? []).length === 0 && <span className="admin-data-note" style={{ margin: 0 }}>미지정</span>}
                    </div>
                  </td>
                  <td>{user.lastLoginAt ? String(user.lastLoginAt).replace("T", " ").slice(0, 16) : "-"}</td>
                  <td>
                    <button type="button" className="link-button" onClick={() => openEdit(user)}>수정</button>
                    <button type="button" className="link-button danger" disabled={pending} onClick={() => handleForceLogout(user)}>
                      강제 로그아웃
                    </button>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr><td colSpan={5} className="empty-row">등록된 관리자 계정이 없습니다.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
