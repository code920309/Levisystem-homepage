"use client";
/* 관리자·CRM/ERP 화면에서 데이터를 읽지 못했을 때(API 서버 꺼짐 등) 보이는 화면 */
import { useEffect } from "react";

export default function WorkspaceError({ error, retry }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert" style={{ padding: "80px 20px", textAlign: "center" }}>
      <h1 style={{ fontSize: 20 }}>데이터를 불러오지 못했습니다</h1>
      <p style={{ margin: "10px 0 20px" }}>API 서버가 켜져 있는지 확인한 뒤 다시 시도해 주세요.</p>
      <button type="button" className="btn primary" onClick={() => retry()}>
        다시 시도
      </button>
    </div>
  );
}
