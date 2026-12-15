import { AdminSection } from "../_components/ContentManager";

export default function ActivityPage() {
  return (
    <AdminSection title="활동 기록" description="관리자 콘텐츠 변경 및 로그인 이력을 확인합니다.">
      <section className="admin-panel">
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr><th scope="col">활동</th><th scope="col">대상</th><th scope="col">처리자</th><th scope="col">일시</th></tr>
            </thead>
            <tbody>
              <tr><td colSpan={4}>실제 활동 기록은 서버 로그 연동 후 표시됩니다.</td></tr>
            </tbody>
          </table>
        </div>
      </section>
    </AdminSection>
  );
}
