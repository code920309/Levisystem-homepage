"use client";
/* 공개 페이지에서 데이터를 읽지 못했을 때(API 서버 꺼짐 등) 헤더·푸터 안쪽에 보이는 화면 */
import { useEffect } from "react";
import Localized from "@/components/Localized";

export default function SiteError({ error, retry }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Localized>
      <div className="lv-container">
        <div className="lv-success">
          <h1>내용을 불러오지 못했습니다</h1>
          <p className="lv-p">잠시 후 다시 시도해 주세요.</p>
          <button type="button" className="lv-btn lv-btn--dark" onClick={() => retry()}>
            다시 시도
          </button>
        </div>
      </div>
    </Localized>
  );
}
