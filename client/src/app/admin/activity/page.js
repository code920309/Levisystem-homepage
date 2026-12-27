import { ApiError, apiRequest } from "@/lib/api";
import { AdminSection } from "../_components/ContentManager";

const ACTIONS = {
  LOGIN: "로그인",
  CREATE: "등록",
  UPDATE: "수정",
  DELETE: "삭제",
  STATUS_CHANGE: "상태 변경",
};

export default async function ActivityPage() {
  const [logs, users] = await Promise.all([
    apiRequest("/admin/activity-logs?size=200"),
    // 처리자 이름을 보여 주려고 읽습니다. 계정(users) 조회 권한이 없으면 이름 대신 ID 를 보여 줍니다.
    apiRequest("/admin/users?size=200").catch(error => {
      if (error instanceof ApiError && error.status === 403) return { items: [] };
      throw error;
    }),
  ]);
  const names = new Map(users.items.map(user => [user.id, user.displayName]));
  const rows = logs.items.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <AdminSection title="활동 기록" description="관리자 콘텐츠 변경 및 로그인 이력을 확인합니다.">
      <section className="admin-panel">
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr><th scope="col">활동</th><th scope="col">대상</th><th scope="col">처리자</th><th scope="col">일시</th></tr>
            </thead>
            <tbody>
              {rows.map(log => (
                <tr key={log.id}>
                  <td><b>{ACTIONS[log.action] ?? log.action}</b><small>{log.detail}</small></td>
                  <td>{[log.targetType, log.targetId].filter(Boolean).join(" #")}</td>
                  <td>{names.get(log.actorId) ?? log.actorId}</td>
                  <td>{log.createdAt.slice(0, 16).replace("T", " ").replaceAll("-", ".")}</td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr><td colSpan={4} className="empty-row">활동 기록이 없습니다.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </AdminSection>
  );
}
