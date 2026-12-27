"use server";
/* 관리자 저장·삭제·이미지 올리기. 서버 API 가 운영(prod)에서는 /admin 을 열지 않아 저장도 되지 않습니다.

   권한 확인 순서
   1. 여기(authorize): 로그인했는지, 그 메뉴의 등록·수정·삭제 권한이 있는지. 서버 액션은 누구나 직접 호출할 수 있는
      POST 주소라서 화면에서 버튼을 숨기는 것만으로는 막을 수 없습니다.
   2. Spring 서버: 같은 권한을 다시 확인합니다(여기를 고치다 실수해도 데이터는 보호됨).
   로그인이 만료되면 apiRequest 가 로그인 화면으로 보냅니다(redirect). try/catch 가 그 신호를 삼키지 않도록
   catch 첫 줄에서 unstable_rethrow 로 다시 던집니다. */
import { revalidatePath } from "next/cache";
import { redirect, unstable_rethrow } from "next/navigation";
import { ApiError, apiRequest } from "@/lib/api";
import { authorize, WORKSPACES } from "@/lib/auth";
import { resources, STATUS_LABELS } from "./_lib/resources";

const NO_PERMISSION = "이 작업을 할 권한이 없습니다.";

const FIELDS = [
  "title",
  "slug",
  "category",
  "status",
  "date",
  "thumbnail",
  "summary",
  "lead",
  "body",
  "badge",
  "sortOrder",
  "isFeatured",
  "readTime",
  "facetsJson",
];

/** changes = 바뀐 칸만(새 글이면 전부). 반환: { error } 또는 {} */
export async function saveContent(resourceSlug, id, changes) {
  const resource = Object.hasOwn(resources, resourceSlug) ? resources[resourceSlug] : null;
  const validId = id === null || Number.isSafeInteger(id);
  if (!resource || !validId || !changes || typeof changes !== "object") return { error: "잘못된 요청입니다." };
  const auth = await authorize(WORKSPACES.CMS, resource.slug, id === null ? "create" : "edit");
  if (auth.error) return { error: auth.error };

  const values = {};
  for (const field of FIELDS) {
    if (changes[field] === undefined) continue;
    if (field === "isFeatured") {
      if (typeof changes[field] !== "boolean") return { error: "잘못된 요청입니다." };
      values[field] = changes[field];
      continue;
    }
    if (field === "sortOrder") {
      const parsed = Number(changes[field]);
      if (changes[field] === "" || !Number.isInteger(parsed) || parsed < 0) {
        return { error: "노출 순서는 0 이상의 정수로 입력해 주세요." };
      }
      values[field] = parsed;
      continue;
    }
    if (typeof changes[field] !== "string") return { error: "잘못된 요청입니다." };
    values[field] = field === "body" ? changes[field] : changes[field].trim();
  }
  if (values.title === "" || values.category === "") {
    return { error: "콘텐츠명과 사용자 페이지 분류를 입력해 주세요." };
  }
  if (values.slug !== undefined && !/^[a-z0-9-]+$/.test(values.slug)) {
    return { error: "주소는 영문 소문자·숫자·하이픈만 쓸 수 있습니다." };
  }
  if (values.date && !/^\d{4}\.\d{2}\.\d{2}$/.test(values.date)) {
    return { error: "날짜는 YYYY.MM.DD 형식으로 입력해 주세요." };
  }
  if (values.facetsJson && resource.hasFacets) {
    try {
      const parsed = JSON.parse(values.facetsJson);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return { error: "필터 값(JSON)은 객체 형식이어야 합니다." };
      }
    } catch {
      return { error: "필터 값(JSON) 형식을 확인해 주세요." };
    }
  }

  const body = {};
  if (values.title !== undefined) body.title = values.title;
  if (values.slug !== undefined) body.slug = values.slug;
  if (values.category !== undefined) body[resource.categoryField] = values.category;
  if (values.summary !== undefined) body[resource.summaryField] = values.summary;
  if (values.lead !== undefined) body.lead = values.lead || null;
  if (values.thumbnail !== undefined) body.thumbnailUrl = values.thumbnail || null;
  if (values.body !== undefined) body.body = values.body;
  if (values.badge !== undefined && resource.hasBadge) body.badge = values.badge || null;
  if (values.sortOrder !== undefined && resource.hasSortOrder) body.sortOrder = values.sortOrder;
  if (values.isFeatured !== undefined && resource.hasFeatured) body.isFeatured = values.isFeatured;
  if (values.readTime !== undefined && resource.hasReadTime) body.readTime = values.readTime || null;
  if (values.facetsJson !== undefined && resource.hasFacets) body.facetsJson = values.facetsJson || null;
  if (values.date !== undefined && resource.hasDate) {
    body.publishedAt = values.date ? values.date.replaceAll(".", "-") : null;
  }
  if (values.status !== undefined) {
    const code = Object.keys(STATUS_LABELS).find(key => STATUS_LABELS[key] === values.status);
    if (!code) return { error: "잘못된 상태입니다." };
    body.status = code;
  }

  try {
    await apiRequest(id === null ? `/admin/${resource.slug}` : `/admin/${resource.slug}/${id}`, {
      method: id === null ? "POST" : "PATCH",
      body,
    });
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof ApiError && error.status === 403) return { error: NO_PERMISSION };
    if (error instanceof ApiError && error.status === 409) return { error: "이미 쓰고 있는 주소입니다." };
    if (error instanceof ApiError && error.status < 500) return { error: error.message };
    console.error(error);
    return { error: "저장하지 못했습니다. 잠시 후 다시 시도해 주세요." };
  }
  revalidatePath("/", "layout"); // 공개 화면의 목록·상세도 새로 읽습니다.
  return {};
}

/** 글 삭제(되돌릴 수 없음). backToList 면 목록 화면으로 옮깁니다. 반환: { error } 또는 {} */
export async function deleteContent(resourceSlug, id, backToList = false) {
  if (!Object.hasOwn(resources, resourceSlug) || !Number.isSafeInteger(id)) return { error: "잘못된 요청입니다." };
  const auth = await authorize(WORKSPACES.CMS, resourceSlug, "delete");
  if (auth.error) return { error: auth.error };
  try {
    await apiRequest(`/admin/${resourceSlug}/${id}`, { method: "DELETE" });
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof ApiError && error.status === 403) return { error: NO_PERMISSION };
    // 이미 지워진 글(404)은 지운 것으로 봅니다.
    if (!(error instanceof ApiError && error.status === 404)) {
      console.error(error);
      return { error: "삭제하지 못했습니다. 잠시 후 다시 시도해 주세요." };
    }
  }
  revalidatePath("/", "layout");
  if (backToList) redirect(`/admin/${resourceSlug}`);
  return {};
}

/** 이미지 한 장 올리기. form 의 file 칸. 반환: { url } 또는 { error } */
export async function saveImage(form) {
  const file = form instanceof FormData ? form.get("file") : null;
  if (!(file instanceof File)) return { error: "이미지 파일을 선택해 주세요." };
  // Spring 의 POST /admin/uploads 와 같은 규칙: 콘텐츠 메뉴 하나라도 등록 또는 수정 권한이 있으면 됩니다.
  const auth = await authorize(WORKSPACES.CMS, Object.keys(resources), ["create", "edit"]);
  if (auth.error) return { error: auth.error };
  const body = new FormData();
  body.append("file", file);
  try {
    const { url } = await apiRequest("/admin/uploads", { method: "POST", body });
    return { url };
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof ApiError && error.status === 403) return { error: NO_PERMISSION };
    if (error instanceof ApiError && error.status === 400) return { error: error.message };
    if (error instanceof ApiError && error.status === 413) return { error: "이미지는 10MB 이하만 올릴 수 있습니다." };
    console.error(error);
    return { error: "이미지를 올리지 못했습니다. 잠시 후 다시 시도해 주세요." };
  }
}
