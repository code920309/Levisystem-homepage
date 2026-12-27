"use server";
/* CRM/ERP 서버 액션. 로그인과 메뉴 권한을 먼저 확인하고, Spring 서버도 다시 확인합니다. */
import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { getProjectHub } from "@/data/crmErp";
import { getCrmErpCrudAction } from "@/config/crmErpCrud";
import { ApiError, apiRequest } from "@/lib/api";
import { authorize, WORKSPACES } from "@/lib/auth";

/** 프로젝트 허브 조회. 성공하면 { hub }, 실패하면 { error } */
export async function loadProjectHub(id) {
  if (!Number.isSafeInteger(id)) return { error: "프로젝트를 찾을 수 없습니다." };
  const auth = await authorize(WORKSPACES.CRM_ERP, "projects", "view");
  if (auth.error) return { error: auth.error };
  try {
    return { hub: await getProjectHub(id) };
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof ApiError && error.status === 403) return { error: "이 작업을 할 권한이 없습니다." };
    console.error(error);
    return { error: "프로젝트 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요." };
  }
}

const validId = id =>
  (typeof id === "number" || (typeof id === "string" && /^\d+$/.test(id))) &&
  Number.isSafeInteger(Number(id)) &&
  Number(id) > 0;

function getAction(actionId) {
  const action = getCrmErpCrudAction(actionId);
  if (!action) throw new Error("지원하지 않는 CRM/ERP 업무입니다.");
  return action;
}

function errorMessage(error, fallback) {
  if (error instanceof ApiError) {
    if (error.status === 403) return "이 작업을 할 권한이 없습니다.";
    return error.message;
  }
  console.error(error);
  return fallback;
}

async function listResource(resource, page = 0) {
  const path = resource === "admin/users" ? "/crm-erp/users" : `/crm-erp/${resource}`;
  return apiRequest(`${path}?page=${page}&size=200`);
}

function toLookupOptions(field, page) {
  const rows = Array.isArray(page?.items) ? page.items : [];
  return rows.map(row => ({
    value: row.id,
    label: field.lookup.labelFields
      .map(name => row[name])
      .filter(value => value !== null && value !== undefined && value !== "")
      .join(" · ") || `#${row.id}`,
  }));
}

/** 폼의 참조 선택 목록과, 수정 시 선택 레코드를 반환합니다. */
export async function loadCrmErpFormData(actionId, id = null) {
  try {
    const action = getAction(actionId);
    if (id !== null && !validId(id)) return { error: "선택한 레코드 ID가 올바르지 않습니다." };
    const auth = await authorize(WORKSPACES.CRM_ERP, action.moduleId, id === null ? "create" : "edit");
    if (auth.error) return { error: auth.error };

    const lookupFields = action.fields.filter(field => field.lookup);
    const resources = [...new Set(lookupFields.map(field => field.lookup.resource))];
    const [record, ...lookupPages] = await Promise.all([
      id === null ? Promise.resolve(null) : apiRequest(`/crm-erp/${action.resource}/${id}`),
      ...resources.map(resource => listResource(resource)),
    ]);
    const pagesByResource = new Map(resources.map((resource, index) => [resource, lookupPages[index]]));
    const lookups = Object.fromEntries(lookupFields.map(field => {
      const page = pagesByResource.get(field.lookup.resource);
      return [field.name, toLookupOptions(field, page)];
    }));
    const lookupInfo = Object.fromEntries(lookupFields.map(field => {
      const page = pagesByResource.get(field.lookup.resource);
      return [field.name, { page: page?.page ?? 0, size: page?.size ?? 200, total: page?.total ?? 0 }];
    }));
    return { record, lookups, lookupInfo };
  } catch (error) {
    unstable_rethrow(error);
    return { error: errorMessage(error, "폼에 필요한 데이터를 불러오지 못했습니다.") };
  }
}

/** 참조 선택 목록의 다음 페이지를 불러옵니다. */
export async function loadCrmErpLookupOptions(actionId, fieldName, page) {
  try {
    const action = getAction(actionId);
    const auth = await authorize(WORKSPACES.CRM_ERP, action.moduleId, ["create", "edit"]);
    if (auth.error) return { error: auth.error };
    const field = action.fields.find(candidate => candidate.name === fieldName && candidate.lookup);
    if (!field) return { error: "지원하지 않는 참조 필드입니다." };
    if (!Number.isSafeInteger(page) || page < 0 || page > 10000) {
      return { error: "참조 목록 페이지가 올바르지 않습니다." };
    }
    const result = await listResource(field.lookup.resource, page);
    return {
      options: toLookupOptions(field, result),
      page: result.page,
      size: result.size,
      total: result.total,
    };
  } catch (error) {
    unstable_rethrow(error);
    return { error: errorMessage(error, "참조 선택 목록을 불러오지 못했습니다.") };
  }
}

/** 기존 레코드 선택용 목록. 최대 200건씩 페이지 단위로 조회합니다. */
export async function loadCrmErpRecords(actionId, page = 0) {
  try {
    const action = getAction(actionId);
    const auth = await authorize(WORKSPACES.CRM_ERP, action.moduleId, "view");
    if (auth.error) return { error: auth.error };
    if (!Number.isSafeInteger(page) || page < 0 || page > 10000) {
      return { error: "목록 페이지가 올바르지 않습니다." };
    }
    const result = await listResource(action.resource, page);
    const records = (result.items || []).map(record => {
      const details = action.fields
        .filter(field => field.type !== "checkbox" && record[field.name] !== null && record[field.name] !== undefined && record[field.name] !== "")
        .slice(0, 3)
        .map(field => `${field.label}: ${record[field.name]}`);
      return { id: record.id, label: [`#${record.id}`, ...details].join(" · ") };
    });
    return { records, page: result.page, size: result.size, total: result.total };
  } catch (error) {
    unstable_rethrow(error);
    return { error: errorMessage(error, "레코드 목록을 불러오지 못했습니다.") };
  }
}

function normalizePayload(action, values) {
  if (!values || typeof values !== "object" || Array.isArray(values)) {
    return { error: "입력값 형식이 올바르지 않습니다." };
  }

  const payload = { ...(action.fixed || {}) };
  for (const field of action.fields) {
    const value = values[field.name];
    if (field.type === "checkbox") {
      payload[field.name] = value === true || value === "true";
      continue;
    }
    if (value === "" || value === null || value === undefined) {
      if (field.omitWhenEmpty) continue;
      if (field.required) return { error: `${field.label} 항목은 필수입니다.` };
      payload[field.name] = null;
      continue;
    }
    if (field.type === "number") {
      const parsed = Number(value);
      if (!Number.isFinite(parsed) || (field.integer && !Number.isInteger(parsed))) {
        return { error: `${field.label} 항목에는 올바른 숫자를 입력해 주세요.` };
      }
      payload[field.name] = parsed;
      continue;
    }
    const normalized = String(value).trim();
    if (field.required && !normalized) return { error: `${field.label} 항목은 필수입니다.` };
    payload[field.name] = normalized || null;
  }
  return { payload };
}

/** CRM/ERP 레코드를 등록하거나 수정하고 목록 캐시를 갱신합니다. */
export async function saveCrmErpRecord(actionId, id, values) {
  try {
    const action = getAction(actionId);
    if (id !== null && !validId(id)) return { error: "선택한 레코드 ID가 올바르지 않습니다." };
    const auth = await authorize(WORKSPACES.CRM_ERP, action.moduleId, id === null ? "create" : "edit");
    if (auth.error) return { error: auth.error };
    const normalized = normalizePayload(action, values);
    if (normalized.error) return normalized;
    const path = `/crm-erp/${action.resource}${id === null ? "" : `/${id}`}`;
    const record = await apiRequest(path, {
      method: id === null ? "POST" : "PATCH",
      body: normalized.payload,
    });
    revalidatePath("/crm-erp");
    return { record };
  } catch (error) {
    unstable_rethrow(error);
    return { error: errorMessage(error, "저장하지 못했습니다. 입력값과 연결된 데이터를 확인해 주세요.") };
  }
}

/** 실제 삭제. 연결된 레코드가 있으면 서버의 제약 오류를 그대로 반환합니다. */
export async function deleteCrmErpRecord(actionId, id) {
  try {
    const action = getAction(actionId);
    if (!validId(id)) return { error: "선택한 레코드 ID가 올바르지 않습니다." };
    const auth = await authorize(WORKSPACES.CRM_ERP, action.moduleId, "delete");
    if (auth.error) return { error: auth.error };
    await apiRequest(`/crm-erp/${action.resource}/${id}`, { method: "DELETE" });
    revalidatePath("/crm-erp");
    return { success: true };
  } catch (error) {
    unstable_rethrow(error);
    return { error: errorMessage(error, "삭제하지 못했습니다. 연결된 업무 데이터가 있는지 확인해 주세요.") };
  }
}
