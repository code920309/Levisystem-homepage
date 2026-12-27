"use server";
/* CRM/ERP 서버 액션. 로그인과 메뉴 권한(projects 조회)을 먼저 확인하고, Spring 서버도 다시 확인합니다. */
import { unstable_rethrow } from "next/navigation";
import { getProjectHub } from "@/data/crmErp";
import { ApiError } from "@/lib/api";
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
