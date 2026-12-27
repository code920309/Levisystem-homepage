"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { unstable_rethrow, useRouter } from "next/navigation";
import { Plus, Upload } from "@/components/icons";
import { deleteContent, saveContent } from "../actions";
import { IMAGE_TYPES, uploadImage } from "../_lib/uploadImage";
import BodyEditor from "./BodyEditor";

const statuses = ["전체 상태", "공개", "임시저장", "보관"];

const confirmDelete = title => window.confirm(`“${title}” 게시물을 삭제할까요?\n삭제하면 되돌릴 수 없습니다.`);

function createSlug(title) {
  const base = title.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 100);
  return `${base || "content"}-${window.crypto.randomUUID()}`;
}

export function ContentManager({ resource, categories, items }) {
  const [category, setCategory] = useState("전체");
  const [status, setStatus] = useState("전체 상태");
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [, startDeleting] = useTransition();
  const categoryOptions = categories.filter(option => option !== "전체");

  function remove(item) {
    if (!confirmDelete(item.title)) return;
    setMessage("");
    setDeletingId(item.id);
    startDeleting(async () => {
      try {
        const { error } = await deleteContent(resource.slug, item.id);
        if (error) setMessage(error);
      } catch {
        setMessage("삭제하지 못했습니다. 연결을 확인한 뒤 다시 시도해 주세요.");
      }
      setDeletingId(null);
    });
  }

  const filteredItems = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return items.filter(item => {
      const matchesCategory = category === "전체" || item.category === category;
      const matchesStatus = status === "전체 상태" || item.status === status;
      const matchesSearch = !query || item.title.toLocaleLowerCase().includes(query);
      return matchesCategory && matchesStatus && matchesSearch;
    });
  }, [category, search, status, items]);

  return (
    <>
      <div className="admin-page-heading">
        <div>
          <span className="admin-label">LEVI SYSTEM CMS / 콘텐츠 관리</span>
          <h1>{resource.label} 관리</h1>
          <p>{resource.description}</p>
        </div>
        <Link className="btn primary" href={`/admin/${resource.slug}/content`}>
          <Plus size={16} /> 새 {resource.singular} 등록
        </Link>
      </div>
      <section className="admin-panel">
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
        {message && <p className="form-error" role="alert">{message}</p>}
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
                  <td><b>{item.title}</b><small>{item.slug}</small></td>
                  <td>{item.category}</td>
                  <td>{item.date || "-"}</td>
                  <td><span className="badge published">{item.status}</span></td>
                  <td>
                    <Link
                      className="link-button"
                      href={`/admin/${resource.slug}/content?id=${encodeURIComponent(item.id)}`}
                    >
                      수정
                    </Link>
                    <button
                      type="button"
                      className="link-button danger"
                      aria-label={`${item.title} 삭제`}
                      disabled={deletingId !== null}
                      onClick={() => remove(item)}
                    >
                      {deletingId === item.id ? "삭제 중…" : "삭제"}
                    </button>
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
          서버 DB의 콘텐츠입니다. 상태가 “공개”인 글만 사용자 페이지에 표시됩니다.
        </p>
      </section>
    </>
  );
}

export function ContentEditor({ resource, categories, item, today }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, startAction] = useTransition();
  const [uploading, setUploading] = useState(false);
  const thumbnailRef = useRef(null);
  const [initial] = useState(() => ({
    title: item?.title ?? "",
    slug: item?.slug ?? "",
    category: item?.category ?? "",
    status: item?.status ?? "임시저장",
    date: item ? (item.date ?? "") : today,
    thumbnail: item?.thumbnail ?? "",
    summary: item?.summary ?? "",
    lead: item?.lead ?? "",
    body: item?.body ?? "",
    badge: item?.badge ?? "",
    sortOrder: item?.sortOrder ?? 0,
    isFeatured: Boolean(item?.isFeatured),
    readTime: item?.readTime ?? "",
    facetsJson: item?.facetsJson ?? "",
  }));
  const [values, setValues] = useState(initial);
  const badgeOptions = resource.badgeOptions ?? [];
  const [badgeMode, setBadgeMode] = useState(() => {
    if (badgeOptions.length === 0 || !item?.badge) return "";
    return badgeOptions.includes(item.badge) ? item.badge : "__custom__";
  });
  const categoryOptions = categories.filter(option => option !== "전체");
  // 분류 칩에 없는 분류(예: 전체 비교)를 쓰는 글도 그대로 저장할 수 있게 합니다.
  if (item && !categoryOptions.includes(item.category)) categoryOptions.push(item.category);

  function updateField(name, value) {
    setValues(current => ({ ...current, [name]: value }));
  }

  function submit(event) {
    event.preventDefault();
    const changes = item
      ? Object.fromEntries(Object.entries(values).filter(([name, value]) => value !== initial[name]))
      : { ...values, slug: values.slug || createSlug(values.title) };
    if (!item && !values.slug) updateField("slug", changes.slug);
    if (Object.keys(changes).length === 0) {
      setMessage("바뀐 내용이 없습니다.");
      return;
    }
    setMessage("");
    startAction(async () => {
      try {
        const { error } = await saveContent(resource.slug, item?.id ?? null, changes);
        if (error) setMessage(error);
        else router.push(`/admin/${resource.slug}`);
      } catch {
        setMessage("저장하지 못했습니다. 연결을 확인한 뒤 다시 시도해 주세요.");
      }
    });
  }

  function remove() {
    if (!confirmDelete(item.title)) return;
    setMessage("");
    startAction(async () => {
      try {
        const { error } = await deleteContent(resource.slug, item.id, true);
        if (error) setMessage(error);
      } catch (error) {
        unstable_rethrow(error); // 삭제에 성공해 목록으로 이동하는 경우
        setMessage("삭제하지 못했습니다. 연결을 확인한 뒤 다시 시도해 주세요.");
      }
    });
  }

  async function changeThumbnail(event) {
    const [file] = event.target.files;
    event.target.value = ""; // 같은 파일을 다시 골라도 동작하게
    if (!file) return;
    setMessage("");
    setUploading(true);
    try {
      updateField("thumbnail", await uploadImage(file));
    } catch (error) {
      setMessage(error.message);
    }
    setUploading(false);
  }

  return (
    <>
      <div className="admin-page-heading">
        <div>
          <span className="admin-label">LEVI SYSTEM CMS / {resource.label}</span>
          <h1>{item ? `${resource.singular} 수정` : `새 ${resource.singular} 등록`}</h1>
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
              {categoryOptions.map(option => (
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
          {resource.hasDate && (
            <label className="field">
              <span>날짜</span>
              <input name="date" value={values.date} onChange={event => updateField("date", event.target.value)} placeholder="YYYY.MM.DD" />
            </label>
          )}
          {resource.hasBadge && (
            badgeOptions.length > 0 ? (
              <>
                <label className="field">
                  <span>배지</span>
                  <select
                    name="badgeOption"
                    value={badgeMode}
                    onChange={event => {
                      const selected = event.target.value;
                      setBadgeMode(selected);
                      if (selected !== "__custom__") updateField("badge", selected);
                    }}
                  >
                    <option value="">선택 안 함</option>
                    {badgeOptions.map(option => <option key={option}>{option}</option>)}
                    <option value="__custom__">직접 입력</option>
                  </select>
                </label>
                {badgeMode === "__custom__" && (
                  <label className="field">
                    <span>배지 직접 입력</span>
                    <input
                      name="badge"
                      value={values.badge}
                      onChange={event => updateField("badge", event.target.value)}
                      placeholder="예: 새 제품 방식"
                      maxLength={50}
                    />
                  </label>
                )}
              </>
            ) : (
              <label className="field">
                <span>배지</span>
                <input name="badge" value={values.badge} onChange={event => updateField("badge", event.target.value)} placeholder="예: Ar 대기압" maxLength={50} />
              </label>
            )
          )}
          {resource.hasReadTime && (
            <label className="field">
              <span>읽는 시간</span>
              <input name="readTime" value={values.readTime} onChange={event => updateField("readTime", event.target.value)} placeholder="예: 3분" maxLength={20} />
            </label>
          )}
          {resource.hasFeatured && (
            <label className="field checkbox-field">
              <input name="isFeatured" type="checkbox" checked={values.isFeatured} onChange={event => updateField("isFeatured", event.target.checked)} />
              <span>대표 사례로 표시</span>
            </label>
          )}
          <div className="field full">
            <span>썸네일 이미지</span>
            <div className="thumbnail-field">
              {values.thumbnail
                ? <img src={values.thumbnail} alt="현재 썸네일" />
                : <span className="thumbnail-empty">이미지 없음</span>}
              <button
                type="button"
                className="btn outline"
                disabled={uploading}
                onClick={() => thumbnailRef.current.click()}
              >
                <Upload size={14} /> {uploading ? "올리는 중…" : values.thumbnail ? "이미지 변경" : "파일 선택"}
              </button>
              {values.thumbnail && (
                <button type="button" className="btn outline" disabled={uploading} onClick={() => updateField("thumbnail", "")}>
                  이미지 제거
                </button>
              )}
              <input ref={thumbnailRef} type="file" accept={IMAGE_TYPES.join(",")} hidden onChange={changeThumbnail} />
            </div>
            <small className="admin-data-note">JPG, PNG, GIF, WEBP · 10MB 이하</small>
          </div>
          <label className="field full">
            <span>{resource.summaryLabel}</span>
            <textarea name="summary" rows={3} value={values.summary} onChange={event => updateField("summary", event.target.value)} />
            <small className="admin-data-note">공개 화면의 목록에서 요약 또는 핵심 정보로 표시됩니다. 상세 본문은 아래 편집기에 입력하세요.</small>
          </label>
          <label className="field full">
            <span>본문 첫 문단</span>
            <textarea name="lead" rows={3} value={values.lead} onChange={event => updateField("lead", event.target.value)} />
          </label>
          <BodyEditor initialHtml={initial.body} onChange={html => updateField("body", html)} onError={setMessage} uploading={uploading} setUploading={setUploading} />
        </div>
        <div className="editor-footer">
          {message && <p className="form-error" role="alert">{message}</p>}
          {item && (
            <button type="button" className="btn danger" disabled={pending} onClick={remove}>삭제</button>
          )}
          <div className="form-actions">
            <Link className="btn outline" href={`/admin/${resource.slug}`}>취소</Link>
            <button className="btn primary" type="submit" disabled={pending || uploading}>{pending ? "처리 중…" : item ? "수정 저장" : "등록 저장"}</button>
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
