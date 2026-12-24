"use client";

import { useEffect, useState } from "react";
import {
  deleteCrmErpRecord,
  loadCrmErpFormData,
  loadCrmErpLookupOptions,
  loadCrmErpRecords,
  saveCrmErpRecord,
} from "@/app/crm-erp/actions";
import { getCrmErpCrudAction } from "@/config/crmErpCrud";

function inputValue(field, value) {
  if (value === null || value === undefined) return "";
  const text = String(value);
  if (field.type === "date") return text.slice(0, 10);
  if (field.type === "datetime-local") return text.slice(0, 16);
  return text;
}

const optionLabels = {
  CUSTOMER: "고객",
  SUPPLIER: "공급처",
  OUTSOURCE: "외주처",
  RESEARCH: "연구기관",
  ACTIVE: "활성",
  INACTIVE: "비활성",
  DRAFT: "작성 중",
  SENT: "제출",
  ACCEPTED: "승인",
  REJECTED: "반려",
  EXPIRED: "만료",
  CONTRACT: "계약",
  PO: "고객 발주서",
  PURCHASE: "구매",
  READY: "대기",
  IN_PROGRESS: "진행 중",
  BLOCKED: "중단",
  COMPLETED: "완료",
  PARTIAL: "부분 입고/정산",
  RECEIVED: "입고 완료",
  CANCELLED: "취소",
  PLANNED: "예정",
  DELIVERED: "납품 완료",
  INSTALLED: "설치 완료",
  SAT_DONE: "SAT 완료",
  INTERNAL: "사내 시험",
  FAT: "FAT",
  SAT: "SAT",
  PASS: "합격",
  FAIL: "불합격",
  HOLD: "보류",
  LOW: "낮음",
  NORMAL: "보통",
  HIGH: "높음",
  URGENT: "긴급",
  NEW: "신규",
  ASSIGNED: "담당 배정",
  WAITING: "대기",
  DONE: "처리 완료",
  CLOSED: "종료",
  PHONE: "전화",
  ONLINE: "온라인",
  VISIT: "방문",
  MANUAL: "직접 등록",
  WEBSITE: "홈페이지",
  EMAIL: "이메일",
  ETO: "주문설계생산(ETO)",
  MTO: "주문생산(MTO)",
  REVIEW: "검토",
  OBSOLETE: "폐기",
  RECEIPT: "입고/수금",
  ISSUE: "출고",
  RESERVE: "할당",
  RELEASE: "할당 해제",
  ADJUSTMENT: "재고 조정",
  MATERIAL: "자재",
  LABOR: "인건비",
  EXPENSE: "경비",
  SETTLED: "정산 완료",
  OVERDUE: "연체",
  POSSIBLE: "가능",
  PENDING: "검토 대기",
  IMPOSSIBLE: "불가",
  QUALIFIED: "영업 기회",
  CONVERTED: "전환 완료",
  LOST: "실패",
};

export default function CrmErpCrudDialog({
  actionId,
  mode = "create",
  recordId = null,
  defaults = {},
  onClose,
  onSaved,
}) {
  const action = getCrmErpCrudAction(actionId);
  const [values, setValues] = useState({});
  const [lookups, setLookups] = useState({});
  const [lookupInfo, setLookupInfo] = useState({});
  const [loadingLookup, setLoadingLookup] = useState(null);
  const [recordOptions, setRecordOptions] = useState([]);
  const [selectedId, setSelectedId] = useState(recordId === null ? "" : String(recordId));
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const isManage = mode === "manage";
  const isEditing = isManage ? selectedId !== "" : recordId !== null;
  const currentId = isManage ? selectedId || null : recordId;

  useEffect(() => {
    let active = true;
    async function loadFormData() {
      setLoading(true);
      setError("");
      const result = await loadCrmErpFormData(actionId, isManage ? null : recordId);
      if (!active) return;
      if (result.error) {
        setError(result.error);
      } else {
        setLookups(result.lookups || {});
        setLookupInfo(result.lookupInfo || {});
        const initial = {};
        for (const field of action.fields) {
          const value = result.record?.[field.name];
          const initialValue = value === undefined
            ? (defaults[field.name] ?? field.defaultValue ?? (field.type === "checkbox" ? false : ""))
            : value;
          initial[field.name] = field.type === "checkbox"
            ? Boolean(initialValue)
            : inputValue(field, initialValue);
        }
        setValues(initial);
      }
      setLoading(false);
    }
    loadFormData();
    return () => {
      active = false;
    };
  }, [actionId, recordId, isManage, defaults, action.fields]);

  useEffect(() => {
    if (!isManage) return undefined;
    let active = true;
    async function loadRecords() {
      setLoading(true);
      const result = await loadCrmErpRecords(actionId, page);
      if (!active) return;
      if (result.error) {
        setError(result.error);
      } else {
        setRecordOptions(result.records || []);
        setTotal(result.total || 0);
      }
      setLoading(false);
    }
    loadRecords();
    return () => {
      active = false;
    };
  }, [actionId, isManage, page]);

  useEffect(() => {
    if (!isManage || !selectedId) return undefined;
    let active = true;
    async function loadRecord() {
      setLoading(true);
      setError("");
      const result = await loadCrmErpFormData(actionId, selectedId);
      if (!active) return;
      if (result.error) {
        setError(result.error);
      } else {
        setLookups(result.lookups || {});
        setLookupInfo(result.lookupInfo || {});
        const initial = {};
        for (const field of action.fields) {
          const value = result.record?.[field.name];
          const initialValue = value === undefined
            ? (field.defaultValue ?? (field.type === "checkbox" ? false : ""))
            : value;
          initial[field.name] = field.type === "checkbox"
            ? Boolean(initialValue)
            : inputValue(field, initialValue);
        }
        setValues(initial);
      }
      setLoading(false);
    }
    loadRecord();
    return () => {
      active = false;
    };
  }, [actionId, action.fields, isManage, selectedId]);

  function setValue(name, value) {
    setValues(current => ({ ...current, [name]: value }));
  }

  async function loadMoreLookup(fieldName) {
    const current = lookupInfo[fieldName];
    if (!current || (current.page + 1) * current.size >= current.total) return;
    setLoadingLookup(fieldName);
    const result = await loadCrmErpLookupOptions(actionId, fieldName, current.page + 1);
    setLoadingLookup(null);
    if (result.error) {
      setError(result.error);
      return;
    }
    setLookups(existing => ({
      ...existing,
      [fieldName]: [
        ...(existing[fieldName] || []),
        ...result.options.filter(option => !(existing[fieldName] || []).some(item => String(item.value) === String(option.value))),
      ],
    }));
    setLookupInfo(existing => ({
      ...existing,
      [fieldName]: { page: result.page, size: result.size, total: result.total },
    }));
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const result = await saveCrmErpRecord(actionId, currentId, values);
    setSaving(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    onSaved?.();
  }

  async function removeRecord() {
    if (!currentId || !window.confirm(`선택한 ${action.title} 레코드를 실제 삭제할까요? 이 작업은 되돌릴 수 없습니다.`)) {
      return;
    }
    setSaving(true);
    setError("");
    const result = await deleteCrmErpRecord(actionId, currentId);
    setSaving(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    onSaved?.();
  }

  if (!action) return null;

  return (
    <div className="crm-crud-backdrop">
      <section
        className="crm-crud-dialog admin-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="crm-crud-title"
      >
        <div className="panel-heading">
          <div>
            <h2 id="crm-crud-title">
              {isManage ? `기존 ${action.title} 관리` : `${action.title} ${isEditing ? "수정" : "등록"}`}
            </h2>
            <p>
              {action.stageCode ? `${action.stageCode}단계 · ` : ""}
              연결 데이터가 있는 레코드는 삭제할 수 없습니다.
            </p>
          </div>
          <button type="button" className="btn outline" onClick={onClose} disabled={saving}>
            닫기
          </button>
        </div>

        {isManage && (
          <div className="crm-crud-record-picker">
            <label className="field">
              <span>관리할 레코드</span>
              <select
                value={selectedId}
                onChange={event => setSelectedId(event.target.value)}
                disabled={loading || saving}
              >
                <option value="">레코드를 선택하세요</option>
                {recordOptions.map(option => (
                  <option key={option.id} value={option.id}>{option.label}</option>
                ))}
              </select>
            </label>
            <div className="crm-crud-pagination">
              <button
                type="button"
                className="btn outline"
                disabled={page === 0 || loading}
                onClick={() => setPage(current => Math.max(0, current - 1))}
              >
                이전
              </button>
              <span>{`${total === 0 ? 0 : page * 200 + 1}-${Math.min((page + 1) * 200, total)} / ${total}건`}</span>
              <button
                type="button"
                className="btn outline"
                disabled={(page + 1) * 200 >= total || loading}
                onClick={() => setPage(current => current + 1)}
              >
                다음
              </button>
            </div>
          </div>
        )}

        {error && <p className="crm-crud-error" role="alert">{error}</p>}
        {loading ? (
          <p className="crm-crud-loading">데이터를 불러오는 중입니다…</p>
        ) : (!isManage || selectedId) ? (
          <form onSubmit={submit}>
            <div className="crm-crud-fields">
              {action.fields.map(field => (
                <div
                  key={field.name}
                  className={`field${field.type === "textarea" ? " full" : ""}${field.type === "checkbox" ? " crm-crud-checkbox" : ""}`}
                >
                  {field.type === "checkbox" ? (
                    <label className="crm-crud-checkbox-label">
                      <input
                        type="checkbox"
                        checked={Boolean(values[field.name])}
                        onChange={event => setValue(field.name, event.target.checked)}
                        disabled={saving}
                      />
                      <span>{field.label}</span>
                    </label>
                  ) : (
                    <>
                      <label htmlFor={`crm-crud-${field.name}`}>
                        {field.label}{field.required ? " *" : ""}
                      </label>
                      {field.type === "textarea" ? (
                        <textarea
                          id={`crm-crud-${field.name}`}
                          value={values[field.name] ?? ""}
                          required={field.required}
                          rows={3}
                          onChange={event => setValue(field.name, event.target.value)}
                          disabled={saving}
                        />
                      ) : field.type === "select" || field.type === "lookup" ? (
                        <select
                          id={`crm-crud-${field.name}`}
                          value={values[field.name] ?? ""}
                          required={field.required}
                          onChange={event => setValue(field.name, event.target.value)}
                          disabled={saving}
                        >
                          <option value="">선택하세요</option>
                          {values[field.name] !== "" && field.type === "lookup" &&
                            !(lookups[field.name] || []).some(option => String(option.value) === String(values[field.name])) && (
                              <option key={`current-${field.name}`} value={values[field.name]}>
                                {`현재 연결된 항목 (#${values[field.name]})`}
                              </option>
                            )}
                          {(field.type === "lookup" ? lookups[field.name] || [] : field.options.map(option => ({ value: option, label: optionLabels[option] || option }))).map(option => (
                            <option key={option.value} value={option.value}>{option.label}</option>
                          ))}
                        </select>
                      ) : (
                        <input
                          id={`crm-crud-${field.name}`}
                          type={field.inputType || field.type}
                          value={values[field.name] ?? ""}
                          required={field.required}
                          step={field.type === "number" ? (field.integer ? "1" : "any") : undefined}
                          onChange={event => setValue(field.name, event.target.value)}
                          disabled={saving}
                        />
                      )}
                      {field.type === "lookup" && (lookupInfo[field.name]?.page + 1) * lookupInfo[field.name]?.size < lookupInfo[field.name]?.total && (
                        <button
                          type="button"
                          className="crm-crud-load-more"
                          disabled={loadingLookup === field.name || saving}
                          onClick={() => loadMoreLookup(field.name)}
                        >
                          {loadingLookup === field.name
                            ? "불러오는 중…"
                            : `선택 항목 더 불러오기 (${Math.min((lookupInfo[field.name].page + 1) * lookupInfo[field.name].size, lookupInfo[field.name].total)}/${lookupInfo[field.name].total})`}
                        </button>
                      )}
                    </>
                  )}
                </div>
              ))}
            </div>
            <div className="crm-crud-footer">
              {isEditing && (
                <button type="button" className="btn outline danger" onClick={removeRecord} disabled={saving}>
                  삭제
                </button>
              )}
              <div />
              <button type="button" className="btn outline" onClick={onClose} disabled={saving}>
                취소
              </button>
              <button type="submit" className="btn primary" disabled={saving || (isManage && !selectedId)}>
                {saving ? "저장 중…" : isEditing ? "수정 저장" : "등록"}
              </button>
            </div>
          </form>
        ) : (
          <p className="crm-crud-loading">수정하거나 삭제할 레코드를 선택하세요.</p>
        )}
      </section>
    </div>
  );
}
