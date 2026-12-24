"use client";

/* CRM/ERP 개별 모듈 공통 스켈레톤 뷰
   모듈 메타데이터(src/config/crmErp.js)와 레코드 목록을 받아 툴바, 도메인/단계 배지,
   연계 모듈 이동 버튼, 컬럼 스키마 테이블을 렌더링합니다. */
import { useState } from "react";
import { ArrowRight, Plus } from "@/components/icons";
import { getCrmErpCrudAction, getCrmErpCrudActionsForModule } from "@/config/crmErpCrud";

const uploadHref = value =>
  typeof value === "string" && /^\/uploads\/[0-9a-f-]{36}\.(jpg|png|gif|webp)$/i.test(value)
    ? value
    : null;

export default function ModuleView({ moduleConfig, records = [], onNavigate, onCreate, onManage, onEdit, onDelete }) {
  const columns = moduleConfig.columns || [];
  const linksTo = moduleConfig.linksTo || [];
  const crudActions = getCrmErpCrudActionsForModule(moduleConfig.id);
  const [selectedActionId, setSelectedActionId] = useState(crudActions[0]?.id || "");
  const [rowError, setRowError] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const hasRowActions = records.some(row => row._crudActionId);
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
          {crudActions.length > 0 && (
            <>
              <select
                aria-label="등록할 업무 선택"
                value={selectedActionId}
                onChange={event => setSelectedActionId(event.target.value)}
              >
                {crudActions.map(action => (
                  <option key={action.id} value={action.id}>
                    {action.stageCode ? `${action.stageCode}단계 · ` : ""}{action.title}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="btn primary"
                onClick={() => onCreate?.(selectedActionId)}
                disabled={!selectedActionId}
              >
                <Plus size={15} />
                등록
              </button>
              <button
                type="button"
                className="btn outline"
                onClick={() => onManage?.(selectedActionId)}
                disabled={!selectedActionId}
              >
                기존 기록 관리
              </button>
            </>
          )}
        </div>
      </div>

      {rowError && <p className="crm-crud-error" role="alert">{rowError}</p>}
      <section className="admin-panel table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              {columns.map(col => (
                <th key={col}>{col}</th>
              ))}
              {hasRowActions && <th>관리</th>}
            </tr>
          </thead>
          <tbody>
            {records.length === 0 ? (
              <tr>
                <td
                  colSpan={Math.max(columns.length + (hasRowActions ? 1 : 0), 1)}
                  style={{ textAlign: "center", padding: "48px 16px", color: "#78868a" }}
                >
                  <b style={{ fontSize: 13, color: "#25373d", marginBottom: 6 }}>
                    등록된 데이터가 없습니다
                  </b>
                </td>
              </tr>
            ) : (
              records.map((row, idx) => (
                <tr key={row.id || idx}>
                  {columns.map(col => (
                    <td key={col}>
                      {moduleConfig.id === "documents" && col === "파일명" && uploadHref(row.fileUrl) ? (
                        <a href={uploadHref(row.fileUrl)} target="_blank" rel="noopener noreferrer">
                          {row[col] ?? "파일 열기"}
                        </a>
                      ) : (
                        row[col] ?? "-"
                      )}
                    </td>
                  ))}
                  {hasRowActions && (
                    <td>
                      {row._crudActionId ? (
                        <div className="crm-crud-row-actions">
                          <button
                            type="button"
                            className="btn outline"
                            onClick={() => onEdit?.(row._crudActionId, row._crudId)}
                          >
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
    </>
  );
}
