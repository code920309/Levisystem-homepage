"use server";
/* 관리자 계정(admin_user) 등록·수정·역할 부여·강제 로그아웃 서버 액션 */
import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { ApiError, apiRequest } from "@/lib/api";
import { authorize, WORKSPACES } from "@/lib/auth";

const STATUSES = ["ACTIVE", "INACTIVE", "LOCKED"];

function toError(error, fallback) {
  if (error instanceof ApiError) {
    if (error.status === 403) return "이 작업을 할 권한이 없습니다.";
    return error.message;
  }
  console.error(error);
  return fallback;
}

export async function createAdminUser(input) {
  const auth = await authorize(WORKSPACES.CMS, "users", "create");
  if (auth.error) return { error: auth.error };

  const email = String(input?.email ?? "").trim();
  const displayName = String(input?.displayName ?? "").trim();
  const password = String(input?.password ?? "");
  const status = String(input?.status ?? "ACTIVE");
  if (!email || !displayName) return { error: "이메일과 담당자명을 입력해 주세요." };
  if (password.length < 8) return { error: "비밀번호는 8자 이상이어야 합니다." };
  if (!STATUSES.includes(status)) return { error: "올바른 계정 상태를 선택해 주세요." };

  try {
    await apiRequest("/admin/users", {
      method: "POST",
      body: { email, displayName, password, status },
    });
    revalidatePath("/admin/users");
    return {};
  } catch (error) {
    unstable_rethrow(error);
    return { error: toError(error, "관리자 계정을 등록하지 못했습니다.") };
  }
}

export async function updateAdminUser(id, input) {
  if (!Number.isSafeInteger(id)) return { error: "잘못된 요청입니다." };
  const auth = await authorize(WORKSPACES.CMS, "users", "edit");
  if (auth.error) return { error: auth.error };

  const body = {};
  if (input?.displayName !== undefined) {
    const displayName = String(input.displayName).trim();
    if (!displayName) return { error: "담당자명을 입력해 주세요." };
    body.displayName = displayName;
  }
  if (input?.status !== undefined) {
    if (!STATUSES.includes(input.status)) return { error: "올바른 계정 상태를 선택해 주세요." };
    body.status = input.status;
  }
  if (input?.password) {
    const password = String(input.password);
    if (password.length < 8) return { error: "비밀번호는 8자 이상이어야 합니다." };
    body.password = password;
  }

  try {
    await apiRequest(`/admin/users/${id}`, { method: "PATCH", body });
    revalidatePath("/admin/users");
    return {};
  } catch (error) {
    unstable_rethrow(error);
    return { error: toError(error, "계정 정보를 수정하지 못했습니다.") };
  }
}

export async function updateUserRoles(userId, roleIds) {
  if (!Number.isSafeInteger(userId) || !Array.isArray(roleIds)) return { error: "잘못된 요청입니다." };
  const auth = await authorize(WORKSPACES.CMS, "users", "edit");
  if (auth.error) return { error: auth.error };

  const normalized = roleIds.map(Number).filter(n => Number.isInteger(n) && n > 0);
  try {
    await apiRequest(`/admin/users/${userId}/roles`, { method: "PUT", body: normalized });
    revalidatePath("/admin/users");
    return {};
  } catch (error) {
    unstable_rethrow(error);
    return { error: toError(error, "역할을 저장하지 못했습니다.") };
  }
}

export async function forceLogoutUser(userId) {
  if (!Number.isSafeInteger(userId)) return { error: "잘못된 요청입니다." };
  const auth = await authorize(WORKSPACES.CMS, "users", "edit");
  if (auth.error) return { error: auth.error };

  try {
    await apiRequest(`/admin/users/${userId}/sessions`, { method: "DELETE" });
    revalidatePath("/admin/users");
    return {};
  } catch (error) {
    unstable_rethrow(error);
    return { error: toError(error, "강제 로그아웃 처리하지 못했습니다.") };
  }
}
