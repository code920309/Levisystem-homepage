"use server";

import { getProjectHub } from "@/data/crmErp";

/** 프로젝트 허브 조회. 성공하면 { hub }, 실패하면 { error } */
export async function loadProjectHub(id) {
  if (!Number.isSafeInteger(id)) return { error: "프로젝트를 찾을 수 없습니다." };
  try {
    return { hub: await getProjectHub(id) };
  } catch (error) {
    console.error(error);
    return { error: "프로젝트 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요." };
  }
}
