"use client";

/* CRM/ERP 개별 모듈 공통 스켈레톤 뷰
   모듈 메타데이터(src/config/crmErp.js)와 레코드 목록을 받아 툴바, 도메인/단계 배지,
   연계 모듈 이동 버튼, 컬럼 스키마 테이블을 렌더링합니다. */
import { ArrowRight, Plus } from "@/components/icons";

export default function ModuleView({ moduleConfig, records = [], onNavigate }) {
  const columns = moduleConfig.columns || [];
  const linksTo = moduleConfig.linksTo || [];
  const badgeClass =
    moduleConfig.domain === "CRM"
      ? "new"
      : moduleConfig.domain === "ERP"
        ? "progress"
        : "published";

  return (
    <>
      <div className="admin-toolbar">
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span className={`badge ${badgeClass}`}>{moduleConfig.domain}</span>
          {moduleConfig.phase && <span className="badge">{moduleConfig.phase}</span>}
          <span style={{ fontSize: 12, color: "#67777b" }}>
            {`총 ${records.length}건`}
          </span>
        </div>
        <div className="toolbar-right">
          {linksTo.map(link => (
            <button
              key={link.target}
              type="button"
              className="btn outline"
              onClick={() => onNavigate(link.target)}
            >
              {link.label}
              <ArrowRight size={14} />
            </button>
          ))}
          {moduleConfig.primaryAction && (
            <button type="button" className="btn primary" disabled title="데이터 연동 후 활성화">
              <Plus size={15} />
              {moduleConfig.primaryAction}
            </button>
          )}
        </div>
      </div>

      <section className="admin-panel table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              {columns.map(col => (
                <th key={col}>{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {records.length === 0 ? (
              <tr>
                <td
                  colSpan={Math.max(columns.length, 1)}
                  style={{ textAlign: "center", padding: "48px 16px", color: "#78868a" }}
                >
                  <b style={{ fontSize: 13, color: "#25373d", marginBottom: 6 }}>
                    {`${moduleConfig.label} 모듈 구조 준비 완료`}
                  </b>
                  <small style={{ fontSize: 11 }}>
                    데이터(API/DB) 연결 전 단계입니다. 상단 컬럼 구조에 맞춰 목록과 상세 기능이 연결됩니다.
                  </small>
                </td>
              </tr>
            ) : (
              records.map((row, idx) => (
                <tr key={row.id || idx}>
                  {columns.map(col => (
                    <td key={col}>{row[col] ?? "-"}</td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>
    </>
  );
}
