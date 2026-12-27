"use server";
/* 역할·권한(admin_role, admin_role_permission) 서버 액션 */
import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { ApiError, apiRequest } from "@/lib/api";
import { authorize, WORKSPACES } from "@/lib/auth";

const SCOPES = ["CMS", "CRM_ERP", "BOTH"];

function toError(error, fallback) {
  if (error instanceof ApiError) {
    if (error.status === 403) return "이 작업을 할 권한이 없습니다.";
    return error.message;
  }
  console.error(error);
  return fallback;
}

export async function createRole(input) {
  const auth = await authorize(WORKSPACES.CMS, "roles", "create");
  if (auth.error) return { error: auth.error };

  const roleName = String(input?.roleName ?? "").trim();
  const roleScope = String(input?.roleScope ?? "CMS");
  if (!roleName) return { error: "역할명을 입력해 주세요." };
  if (!SCOPES.includes(roleScope)) return { error: "올바른 워크스페이스 범위를 선택해 주세요." };

  try {
    await apiRequest("/admin/roles", { method: "POST", body: { roleName, roleScope } });
    revalidatePath("/admin/roles");
    return {};
  } catch (error) {
    unstable_rethrow(error);
    return { error: toError(error, "역할을 등록하지 못했습니다.") };
  }
}

export async function deleteRole(id) {
  if (!Number.isSafeInteger(id)) return { error: "잘못된 요청입니다." };
  const auth = await authorize(WORKSPACES.CMS, "roles", "delete");
  if (auth.error) return { error: auth.error };

  try {
    await apiRequest(`/admin/roles/${id}`, { method: "DELETE" });
    revalidatePath("/admin/roles");
    return {};
  } catch (error) {
    unstable_rethrow(error);
    return { error: toError(error, "역할을 삭제하지 못했습니다. 부여된 사용자가 있는지 확인해 주세요.") };
  }
}

export async function saveRolePermissions(roleId, permissions) {
  if (!Number.isSafeInteger(roleId) || !Array.isArray(permissions)) return { error: "잘못된 요청입니다." };
  const auth = await authorize(WORKSPACES.CMS, "roles", "edit");
  if (auth.error) return { error: auth.error };

  const cleaned = permissions
    .filter(p => p && String(p.menuKey ?? "").trim())
    .map(p => ({
      menuKey: String(p.menuKey).trim(),
      canView: Boolean(p.canView),
      canCreate: Boolean(p.canCreate),
      canEdit: Boolean(p.canEdit),
      canDelete: Boolean(p.canDelete),
      canExport: Boolean(p.canExport),
    }));

  try {
    await apiRequest(`/admin/roles/${roleId}/permissions`, { method: "PUT", body: cleaned });
    revalidatePath("/admin/roles");
    return {};
  } catch (error) {
    unstable_rethrow(error);
    return { error: toError(error, "권한을 저장하지 못했습니다.") };
  }
}
