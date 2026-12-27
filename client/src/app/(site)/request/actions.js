"use server";
/* 공개 견적·상담 신청 서버 액션. Spring /home/inquiries 로 저장합니다. */

const BASE_URL = (process.env.API_BASE_URL || "http://localhost:8080").replace(/\/+$/, "");

/** 견적·상담 문의를 접수합니다. 성공하면 { inquiryNo }, 실패하면 { error } */
export async function submitInquiry(payload) {
  if (!payload || typeof payload !== "object") {
    return { error: "잘못된 요청입니다." };
  }
  try {
    const res = await fetch(`${BASE_URL}/home/inquiries`, {
      method: "POST",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      const problem = await res.json().catch(() => null);
      return { error: problem?.detail || "상담 신청을 접수하지 못했습니다. 잠시 후 다시 시도해 주세요." };
    }
    const data = await res.json();
    return { inquiryNo: data?.inquiryNo ?? "" };
  } catch (error) {
    console.error(error);
    return { error: "서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요." };
  }
}
