"use client";

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus } from "@/components/icons";

const statuses = ["전체 상태", "공개", "임시저장", "보관"];
const storageKey = slug => `levisystem-admin-${slug}`;
const unavailableStorage = "__storage_unavailable__";

function subscribeToSavedItems(slug, callback) {
  const eventName = `levisystem-admin-content-${slug}`;
  window.addEventListener("storage", callback);
  window.addEventListener(eventName, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(eventName, callback);
  };
}

function getSavedItemsSnapshot(slug) {
  try {
    return window.localStorage.getItem(storageKey(slug)) ?? "";
  } catch {
    return unavailableStorage;
  }
}

function getServerSnapshot() {
  return "";
}

function parseSavedItems(raw) {
  if (raw === unavailableStorage) {
    return { items: [], error: "브라우저 저장소를 사용할 수 없습니다." };
  }
  if (!raw) return { items: [], error: "" };
  try {
    const items = JSON.parse(raw);
    if (!Array.isArray(items) || items.some(item =>
      !item ||
      !(typeof item.id === "string" || Number.isSafeInteger(item.id)) ||
      typeof item.title !== "string"
    )) {
      throw new Error("저장된 콘텐츠 데이터 형식이 올바르지 않습니다.");
    }
    return { items, error: "" };
  } catch (error) {
    return { items: [], error: `저장 데이터를 읽지 못했습니다: ${error.message}` };
  }
}

function normalizeSavedItemIds(savedItems, items, slug) {
  return savedItems.map(saved => {
    if (Number.isSafeInteger(saved.id)) return saved;

    const baseItem = items.find(item => item.legacyId === saved.id);
    if (baseItem) return { ...saved, id: baseItem.id };

    const prefix = `${slug}-`;
    if (typeof saved.id === "string" && saved.id.startsWith(prefix)) {
      const numericId = Number(saved.id.slice(prefix.length));
      if (Number.isSafeInteger(numericId)) return { ...saved, id: numericId };
    }

    return saved;
  });
}

function useSavedItems(slug) {
  const subscribe = useCallback(callback => subscribeToSavedItems(slug, callback), [slug]);
  const getSnapshot = useCallback(() => getSavedItemsSnapshot(slug), [slug]);
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return useMemo(() => parseSavedItems(raw), [raw]);
}

function writeSavedItems(slug, items) {
  window.localStorage.setItem(storageKey(slug), JSON.stringify(items));
  window.dispatchEvent(new Event(`levisystem-admin-content-${slug}`));
}

export function ContentManager({ resource, categories, items }) {
  const [category, setCategory] = useState("전체");
  const [status, setStatus] = useState("전체 상태");
  const [search, setSearch] = useState("");
  const { items: savedItems, error: storageError } = useSavedItems(resource.slug);
  const normalizedSavedItems = useMemo(
    () => normalizeSavedItemIds(savedItems, items, resource.slug),
    [items, resource.slug, savedItems]
  );
  const categoryOptions = categories.filter(option => option !== "전체");

  const visibleItems = useMemo(() => {
    const savedById = new Map(normalizedSavedItems.map(item => [item.id, item]));
    const baseIds = new Set(items.map(item => item.id));
    return [
      ...items.map(item => ({ ...item, ...savedById.get(item.id) })),
      ...normalizedSavedItems.filter(item => !baseIds.has(item.id)),
    ];
  }, [items, normalizedSavedItems]);
  const filteredItems = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return visibleItems.filter(item => {
      const matchesCategory = category === "전체" || item.category === category;
      const matchesStatus = status === "전체 상태" || item.status === status;
      const matchesSearch = !query || item.title.toLocaleLowerCase().includes(query);
      return matchesCategory && matchesStatus && matchesSearch;
    });
  }, [category, search, status, visibleItems]);

  return (
    <>
      <div className="admin-page-heading">
        <div>
          <span className="admin-label">LEVI SYSTEM CMS / 콘텐츠 관리</span>
          <h1>{resource.label} 관리</h1>
          <p>{resource.description}</p>
        </div>
        <Link className="btn primary" href={`/admin/${resource.slug}/new`}>
          <Plus size={16} /> 새 {resource.singular} 등록
        </Link>
      </div>
      <section className="admin-panel">
        {storageError && <p className="notice" role="alert">{storageError}</p>}
        <div className="admin-toolbar">
          <div className="toolbar-left">
            <label>
              <span className="sr-only">분류 필터</span>
              <select value={category} onChange={event => setCategory(event.target.value)}>
                <option value="전체">전체 분류</option>
                {categoryOptions.map(option => <option key={option}>{option}</option>)}
              </select>
            </label>
            <label>
              <span className="sr-only">공개 상태 필터</span>
              <select value={status} onChange={event => setStatus(event.target.value)}>
                {statuses.map(option => <option key={option}>{option}</option>)}
              </select>
            </label>
          </div>
          <div className="toolbar-right">
            <label>
              <span className="sr-only">콘텐츠 검색</span>
              <input
                type="search"
                placeholder="제목 검색"
                value={search}
                onChange={event => setSearch(event.target.value)}
              />
            </label>
          </div>
        </div>
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col">콘텐츠명</th>
                <th scope="col">분류</th>
                <th scope="col">게시일</th>
                <th scope="col">상태</th>
                <th scope="col">관리</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map(item => (
                <tr key={item.id}>
                  <td><b>{item.title}</b><small>{item.id}</small></td>
                  <td>{categoryOptions.includes(item.category) ? item.category : "분류 미지정"}</td>
                  <td>{item.date || "-"}</td>
                  <td><span className="badge published">{item.status}</span></td>
                  <td>
                    <Link
                      className="link-button"
                      href={`/admin/${resource.slug}/new?id=${encodeURIComponent(item.id)}`}
                    >
                      수정
                    </Link>
                  </td>
                </tr>
              ))}
              {filteredItems.length === 0 && (
                <tr>
                  <td colSpan={5} className="empty-row">조건에 맞는 콘텐츠가 없습니다.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="admin-data-note">
          목록은 사용자 페이지의 정적 콘텐츠와 이 브라우저에 저장한 관리자 변경사항을 표시합니다. 사용자 페이지 반영과 서버 저장은 연결되지 않았습니다.
        </p>
      </section>
    </>
  );
}

export function ContentEditor({ resource, categories, items, initialItem, editId }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const { items: savedItems, error: storageError } = useSavedItems(resource.slug);
  const normalizedSavedItems = useMemo(
    () => normalizeSavedItemIds(savedItems, items, resource.slug),
    [items, resource.slug, savedItems]
  );
  const currentItem = normalizedSavedItems.find(item => item.id === editId) ?? initialItem ?? null;
  const [form, setForm] = useState(() => ({
    title: initialItem?.title ?? "",
    category: categories.includes(initialItem?.category) ? initialItem.category : "",
    status: initialItem?.status ?? "임시저장",
    date: initialItem?.date ?? "",
    thumbnail: initialItem?.thumbnail ?? "",
    summary: initialItem?.summary ?? "",
    body: "",
  }));
  const [dirty, setDirty] = useState(false);
  const values = dirty ? form : {
    title: currentItem?.title ?? "",
    category: categories.includes(currentItem?.category) ? currentItem.category : "",
    status: currentItem?.status ?? "임시저장",
    date: currentItem?.date ?? "",
    thumbnail: currentItem?.thumbnail ?? "",
    summary: currentItem?.summary ?? "",
    body: currentItem?.body ?? "",
  };

  function updateField(name, value) {
    setDirty(true);
    setForm(current => ({ ...current, [name]: value }));
  }

  function submit(event) {
    event.preventDefault();
    if (!values.title.trim() || !values.category) {
      setMessage("콘텐츠명과 사용자 페이지 분류를 입력해 주세요.");
      return;
    }
    const nextId = normalizedSavedItems.reduce(
      (maxId, saved) => Number.isSafeInteger(saved.id) ? Math.max(maxId, saved.id) : maxId,
      Date.now() - 1
    ) + 1;
    const item = {
      id: currentItem?.id ?? nextId,
      title: values.title.trim(),
      category: values.category,
      status: values.status,
      date: values.date.trim(),
      thumbnail: values.thumbnail.trim(),
      summary: values.summary.trim(),
      body: values.body,
    };
    if (storageError) {
      setMessage(storageError);
      return;
    }
    try {
      const existing = normalizedSavedItems;
      writeSavedItems(resource.slug, [...existing.filter(saved => saved.id !== item.id), item]);
      router.push(`/admin/${resource.slug}`);
    } catch (error) {
      setMessage(`콘텐츠를 브라우저에 저장하지 못했습니다: ${error.message}`);
    }
  }

  return (
    <>
      <div className="admin-page-heading">
        <div>
          <span className="admin-label">LEVI SYSTEM CMS / {resource.label}</span>
          <h1>{currentItem ? `${resource.singular} 수정` : `새 ${resource.singular} 등록`}</h1>
          <p>사용자 페이지에 표시할 콘텐츠 정보를 입력합니다.</p>
        </div>
        <Link className="btn outline" href={`/admin/${resource.slug}`}>목록으로</Link>
      </div>
      <form className="admin-panel editor-panel" onSubmit={submit}>
        <div className="editor-grid">
          <label className="field">
            <span>콘텐츠명 <b aria-hidden="true">*</b></span>
            <input name="title" value={values.title} onChange={event => updateField("title", event.target.value)} required />
          </label>
          <label className="field">
            <span>사용자 페이지 분류 <b aria-hidden="true">*</b></span>
            <select value={values.category} onChange={event => updateField("category", event.target.value)} required>
              <option value="">분류 선택</option>
              {categories.filter(option => option !== "전체").map(option => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>상태</span>
            <select name="status" value={values.status} onChange={event => updateField("status", event.target.value)}>
              {statuses.slice(1).map(option => <option key={option}>{option}</option>)}
            </select>
          </label>
          <label className="field">
            <span>날짜</span>
            <input name="date" value={values.date} onChange={event => updateField("date", event.target.value)} placeholder="YYYY.MM.DD" />
          </label>
          <label className="field full">
            <span>썸네일 경로</span>
            <input name="thumbnail" value={values.thumbnail} onChange={event => updateField("thumbnail", event.target.value)} placeholder="/images/example.jpg" />
          </label>
          <label className="field full">
            <span>요약</span>
            <textarea name="summary" rows={3} value={values.summary} onChange={event => updateField("summary", event.target.value)} />
          </label>
          <label className="field full">
            <span>본문</span>
            <textarea name="body" rows={10} value={values.body} onChange={event => updateField("body", event.target.value)} placeholder="콘텐츠 본문을 입력하세요." />
          </label>
        </div>
        <div className="editor-footer">
          {message && <p role="status">{message}</p>}
          <div className="form-actions">
            <Link className="btn outline" href={`/admin/${resource.slug}`}>취소</Link>
            <button className="btn primary" type="submit">{currentItem ? "수정 저장" : "등록 저장"}</button>
          </div>
        </div>
      </form>
    </>
  );
}

export function AdminSection({ title, description, children }) {
  return (
    <>
      <div className="admin-page-heading">
        <div>
          <span className="admin-label">LEVI SYSTEM CMS / WORKSPACE</span>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
      </div>
      {children}
    </>
  );
}
