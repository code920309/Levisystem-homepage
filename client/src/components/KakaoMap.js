"use client";

/* 카카오맵으로 주소 한 곳을 보여 줍니다.
   - 키: client/.env.local 의 NEXT_PUBLIC_KAKAO_MAP_KEY (카카오 디벨로퍼스 > 앱 > 플랫폼 키 > JavaScript 키)
   - 키가 없거나 지도를 못 불러오면 fallback(기존 "지도 자리" 박스)을 그대로 보여 줍니다.
   - 주소는 카카오 주소 검색(services 라이브러리)으로 좌표를 찾습니다. */

import Script from "next/script";
import { useRef, useState } from "react";

const KEY = process.env.NEXT_PUBLIC_KAKAO_MAP_KEY;

export default function KakaoMap({ address, label, level = 3, fallback = null }) {
  const boxRef = useRef(null);
  const [failed, setFailed] = useState(false);

  if (!KEY || failed) return fallback;

  function draw() {
    const kakao = window.kakao;
    if (!kakao?.maps) return setFailed(true);

    kakao.maps.load(() => {
      const box = boxRef.current;
      if (!box) return;

      new kakao.maps.services.Geocoder().addressSearch(address, (result, status) => {
        if (status !== kakao.maps.services.Status.OK || !result[0]) return setFailed(true);

        const pos = new kakao.maps.LatLng(result[0].y, result[0].x);
        const map = new kakao.maps.Map(box, { center: pos, level });
        map.addControl(new kakao.maps.ZoomControl(), kakao.maps.ControlPosition.RIGHT);
        const marker = new kakao.maps.Marker({ map, position: pos });

        if (label) {
          new kakao.maps.InfoWindow({
            content: `<div style="padding:6px 10px;font-size:13px;white-space:nowrap">${label}</div>`,
          }).open(map, marker);
        }
      });
    });
  }

  return (
    <>
      <Script
        src={`https://dapi.kakao.com/v2/maps/sdk.js?appkey=${KEY}&autoload=false&libraries=services`}
        strategy="afterInteractive"
        onReady={draw}
        onError={() => setFailed(true)}
      />
      <div
        ref={boxRef}
        className="lv-kakao-map"
        role="region"
        aria-label={label ? `${label} 위치 지도` : "위치 지도"}
      />
    </>
  );
}
