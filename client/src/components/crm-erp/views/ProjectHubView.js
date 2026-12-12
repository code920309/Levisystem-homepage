"use client";

/* 프로젝트 관리(핵심 허브) 뷰
   - 상단: 프로젝트 목록 + 17단계 필터
   - 하단: 프로젝트 통합 상세 허브 스켈레톤 (17단계 진행 타임라인 + 6개 통합 탭) */
import { useState } from "react";
import { PROJECT_HUB_TABS, PROJECT_STAGES } from "@/config/crmErp";
import { ArrowRight, Plus } from "@/components/icons";

export default function ProjectHubView({ moduleConfig, records = [], onNavigate }) {
  const [stageFilter, setStageFilter] = useState("ALL");
  const [showHubPreview, setShowHubPreview] = useState(true);
  const [activeTabId, setActiveTabId] = useState(PROJECT_HUB_TABS[0].id);

  const columns = moduleConfig.columns || [];
  const activeTab = PROJECT_HUB_TABS.find(t => t.id === activeTabId) || PROJECT_HUB_TABS[0];

  const filtered =
    stageFilter === "ALL"
      ? records
      : records.filter(r => r.stageCode === stageFilter);

  return (
    <>
      <div className="admin-toolbar">
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span className="badge progress">{moduleConfig.domain}</span>
          <span className="badge new">{moduleConfig.phase}</span>
          <span style={{ fontSize: 12, color: "#67777b" }}>
            {`총 ${filtered.length}건`}
          </span>
        </div>
        <div className="toolbar-right">
          <select
            aria-label="단계 필터"
            value={stageFilter}
            onChange={e => setStageFilter(e.target.value)}
          >
            <option value="ALL">전체 단계 (01-17)</option>
            {PROJECT_STAGES.map(s => (
              <option key={s.code} value={s.code}>
                {`${s.code}. ${s.label}`}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="btn outline"
            onClick={() => setShowHubPreview(v => !v)}
          >
            {showHubPreview ? "상세 허브 구조 접기" : "상세 허브 구조 보기"}
          </button>
          <button type="button" className="btn primary" disabled title="데이터 연동 후 활성화">
            <Plus size={15} />
            {moduleConfig.primaryAction}
          </button>
        </div>
      </div>

      <section className="admin-panel table-wrap" style={{ marginBottom: 16 }}>
        <table className="admin-table">
          <thead>
            <tr>
              {columns.map(col => (
                <th key={col}>{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={Math.max(columns.length, 1)}
                  style={{ textAlign: "center", padding: "36px 16px", color: "#78868a" }}
                >
                  <b style={{ fontSize: 13, color: "#25373d", marginBottom: 6 }}>
                    수주 프로젝트 목록 대기 중
                  </b>
                  <small style={{ fontSize: 11 }}>
                    계약 체결/PO 접수 후 등록된 프로젝트가 이곳에 표시되며, 행 선택 시 아래 통합 허브로 연결됩니다.
                  </small>
                </td>
              </tr>
            ) : (
              filtered.map((row, idx) => (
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

      {showHubPreview && (
        <section className="admin-panel">
          <div className="panel-heading">
            <div>
              <h2>프로젝트 통합 상세 허브 (구조 미리보기)</h2>
              <p>하나의 프로젝트 코드 아래 17단계 진행 상태와 6개 업무 탭이 연결됩니다.</p>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                type="button"
                className="link-button"
                onClick={() => onNavigate("designs")}
              >
                도면 관리 <ArrowRight size={13} />
              </button>
              <button
                type="button"
                className="link-button"
                onClick={() => onNavigate("bom")}
              >
                BOM/재고 <ArrowRight size={13} />
              </button>
            </div>
          </div>

          <div className="crm-stage-grid" style={{ marginBottom: 18 }}>
            {PROJECT_STAGES.map(stage => (
              <div
                key={stage.code}
                className={`crm-stage-btn${stage.code === "06" ? " is-current" : ""}`}
                style={{ cursor: "default" }}
              >
                <small>{`${stage.code} / ${stage.phase}`}</small>
                <b>{stage.label}</b>
              </div>
            ))}
          </div>

          <div className="crm-tabs" role="tablist" aria-label="프로젝트 통합 상세 탭">
            {PROJECT_HUB_TABS.map(tab => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab.id === tab.id}
                className={`crm-tab${activeTab.id === tab.id ? " active" : ""}`}
                onClick={() => setActiveTabId(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <p style={{ fontSize: 12, color: "#52646a", marginBottom: 14 }}>{activeTab.desc}</p>

          {activeTab.fields && (
            <div className="crm-kv-grid">
              {activeTab.fields.map(([label, desc]) => (
                <div key={label} className="crm-kv-card">
                  <span>{label}</span>
                  <b>{desc}</b>
                </div>
              ))}
            </div>
          )}

          {activeTab.columns && (
            <div className="table-wrap" style={{ border: "1px solid #eef1f1", borderRadius: 4 }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    {activeTab.columns.map(col => (
                      <th key={col}>{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td
                      colSpan={activeTab.columns.length}
                      style={{ textAlign: "center", padding: "28px 16px", color: "#859195" }}
                    >
                      {`${activeTab.label} 데이터 연동 대기 중`}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </>
  );
}
