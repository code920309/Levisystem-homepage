"use client";

/* 프로젝트 관리(핵심 허브) 뷰
   - 상단: 프로젝트 목록 + 16단계 필터
   - 하단: 선택한 프로젝트의 통합 상세 허브 (16단계 진행 타임라인 + 6개 통합 탭) */
import { useRef, useState, useTransition } from "react";
import { loadProjectHub } from "@/app/crm-erp/actions";
import { PROJECT_HUB_TABS, PROJECT_STAGES } from "@/config/crmErp";
import { getCrmErpCrudAction, getCrmErpCrudActionsForModule, getCrmErpCrudActionsForHubTab } from "@/config/crmErpCrud";
import { ArrowRight, Plus } from "@/components/icons";

export default function ProjectHubView({ moduleConfig, records = [], onNavigate, onCreate, onManage, onEdit, onDelete }) {
  const [stageFilter, setStageFilter] = useState("ALL");
  const [showHubPreview, setShowHubPreview] = useState(true);
  const [activeTabId, setActiveTabId] = useState(PROJECT_HUB_TABS[0].id);
  const [selected, setSelected] = useState(null); // { id, hub, error }
  const [selectedActions, setSelectedActions] = useState({});
  const [rowError, setRowError] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [loading, startLoading] = useTransition();
  const lastRequest = useRef(0);

  const columns = moduleConfig.columns || [];
  const activeTab = PROJECT_HUB_TABS.find(t => t.id === activeTabId) || PROJECT_HUB_TABS[0];
  const hub = selected?.hub;
  const tabRows = hub?.tabs[activeTab.id] ?? [];
  const tabFields = hub ? hub.fields : activeTab.fields;
  const projectActions = getCrmErpCrudActionsForModule(moduleConfig.id);
  const tabActions = getCrmErpCrudActionsForHubTab(activeTab.id);
  const selectedActionId = selectedActions[activeTab.id] || tabActions[0]?.id || "";
  const hasProjectRowActions = records.some(row => row._crudActionId);
  const hasTabRowActions = tabRows.some(row => row._crudActionId);

  const filtered =
    stageFilter === "ALL"
      ? records
      : records.filter(r => r.stageCode === stageFilter);

  function selectProject(id) {
    const request = ++lastRequest.current;
    setSelected({ id });
    setShowHubPreview(true);
    startLoading(async () => {
      const result = await loadProjectHub(id);
      // 빠르게 여러 개를 누르면 마지막에 고른 프로젝트만 보여 줍니다.
      if (request === lastRequest.current) setSelected({ id, ...result });
    });
  }

  function emptyText() {
    if (loading) return "불러오는 중입니다…";
    if (!hub) return "위 목록에서 프로젝트를 선택하세요.";
    return `${activeTab.label} 데이터가 없습니다.`;
  }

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
            <option value="ALL">전체 단계 (01-16)</option>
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
            {showHubPreview ? "상세 허브 접기" : "상세 허브 보기"}
          </button>
          {projectActions.length > 0 && (
            <>
              <button
                type="button"
                className="btn primary"
                onClick={() => onCreate?.(projectActions[0].id)}
              >
                <Plus size={15} /> 프로젝트 등록
              </button>
              <button type="button" className="btn outline" onClick={() => onManage?.(projectActions[0].id)}>
                기존 프로젝트 관리
              </button>
            </>
          )}
        </div>
      </div>

      <section className="admin-panel table-wrap" style={{ marginBottom: 16 }}>
        <table className="admin-table">
          <thead>
            <tr>
              {columns.map(col => (
                <th key={col}>{col}</th>
              ))}
              {hasProjectRowActions && <th>관리</th>}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={Math.max(columns.length + (hasProjectRowActions ? 1 : 0), 1)}
                  style={{ textAlign: "center", padding: "36px 16px", color: "#78868a" }}
                >
                  <b style={{ fontSize: 13, color: "#25373d", marginBottom: 6 }}>
                    해당하는 프로젝트가 없습니다
                  </b>
                  <small style={{ fontSize: 11 }}>
                    계약 체결/PO 접수 후 등록된 프로젝트가 이곳에 표시되며, 행 선택 시 아래 통합 허브로 연결됩니다.
                  </small>
                </td>
              </tr>
            ) : (
              filtered.map((row, idx) => (
                <tr key={row.id || idx} aria-selected={selected?.id === row.id}>
                  {columns.map((col, colIdx) => (
                    <td key={col}>
                      {colIdx === 0 ? (
                        <button type="button" className="link-button" onClick={() => selectProject(row.id)}>
                          {row[col]}
                        </button>
                      ) : (
                        row[col] ?? "-"
                      )}
                    </td>
                  ))}
                  {hasProjectRowActions && (
                    <td>
                      {row._crudActionId ? (
                        <div className="crm-crud-row-actions">
                          <button type="button" className="btn outline" onClick={() => onEdit?.(row._crudActionId, row._crudId, () => selectProject(row.id))}>
                            수정
                          </button>
                          <button
                            type="button"
                            className="btn outline danger"
                            disabled={deletingId === row._crudId}
                            onClick={async () => {
                              if (!window.confirm("선택한 프로젝트를 실제 삭제할까요? 연결된 데이터가 있으면 삭제되지 않습니다.")) return;
                              setDeletingId(row._crudId);
                              setRowError("");
                              const result = await onDelete?.(row._crudActionId, row._crudId);
                              setDeletingId(null);
                              if (result?.error) setRowError(result.error);
                              else if (selected?.id === row.id) setSelected(null);
                            }}
                          >
                            삭제
                          </button>
                        </div>
                      ) : "-"}
                    </td>
                  )}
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
              <h2>{hub ? hub.title : "프로젝트 통합 상세 허브"}</h2>
              <p>하나의 프로젝트 코드 아래 16단계 진행 상태와 6개 업무 탭이 연결됩니다.</p>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                type="button"
                className="link-button"
                onClick={() => onNavigate("bom")}
              >
                BOM/재고 <ArrowRight size={13} />
              </button>
            </div>
          </div>

          {selected?.error && <p className="notice" role="alert">{selected.error}</p>}
          {rowError && <p className="crm-crud-error" role="alert">{rowError}</p>}

          <div className="crm-stage-grid" style={{ marginBottom: 18 }}>
            {PROJECT_STAGES.map(stage => (
              <div
                key={stage.code}
                className={`crm-stage-btn${stage.code === hub?.stageCode ? " is-current" : ""}`}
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

          {tabActions.length > 0 && (
            <div className="crm-crud-tab-toolbar">
              <select
                aria-label="프로젝트 업무 등록 유형"
                value={selectedActionId}
                onChange={event => setSelectedActions(current => ({ ...current, [activeTab.id]: event.target.value }))}
              >
                {tabActions.map(action => (
                  <option key={action.id} value={action.id}>
                    {action.stageCode ? `${action.stageCode}단계 · ` : ""}{action.title}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="btn primary"
                disabled={!selectedActionId || !hub}
                onClick={() => onCreate?.(
                  selectedActionId,
                  hub ? { projectId: hub.projectId, contractId: hub.contractId } : {},
                  () => selected?.id && selectProject(selected.id),
                )}
              >
                <Plus size={15} /> 등록
              </button>
              <button
                type="button"
                className="btn outline"
                disabled={!selectedActionId}
                onClick={() => onManage?.(selectedActionId, () => selected?.id && selectProject(selected.id))}
              >
                기존 기록 관리
              </button>
            </div>
          )}

          {activeTab.fields && (
            <div className="crm-kv-grid">
              {tabFields.map(([label, desc]) => (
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
                    {hasTabRowActions && <th>관리</th>}
                  </tr>
                </thead>
                <tbody>
                  {tabRows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={activeTab.columns.length + (hasTabRowActions ? 1 : 0)}
                        style={{ textAlign: "center", padding: "28px 16px", color: "#859195" }}
                      >
                        {emptyText()}
                      </td>
                    </tr>
                  ) : (
                    tabRows.map(row => (
                      <tr key={row.id}>
                        {activeTab.columns.map(col => (
                          <td key={col}>{row[col] ?? "-"}</td>
                        ))}
                        {hasTabRowActions && (
                          <td>
                            {row._crudActionId ? (
                              <div className="crm-crud-row-actions">
                                <button type="button" className="btn outline" onClick={() => onEdit?.(row._crudActionId, row._crudId, () => selected?.id && selectProject(selected.id))}>
                                  수정
                                </button>
                                <button
                                  type="button"
                                  className="btn outline danger"
                                  disabled={deletingId === row._crudId}
                                  onClick={async () => {
                                    const action = getCrmErpCrudAction(row._crudActionId);
                                    if (!window.confirm(`선택한 ${action?.title || "레코드"}를 실제 삭제할까요? 이 작업은 되돌릴 수 없습니다.`)) return;
                                    setDeletingId(row._crudId);
                                    setRowError("");
                                    const result = await onDelete?.(row._crudActionId, row._crudId);
                                    setDeletingId(null);
                                    if (result?.error) setRowError(result.error);
                                    else if (selected?.id) selectProject(selected.id);
                                  }}
                                >
                                  삭제
                                </button>
                              </div>
                            ) : "-"}
                          </td>
                        )}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </>
  );
}
