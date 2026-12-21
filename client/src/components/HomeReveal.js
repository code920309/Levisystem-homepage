"use client";

import { useEffect, useRef } from "react";
import Localized from "@/components/Localized";

// 긴 모바일 화면에서도 각 카드가 보이는 시점에 맞춰 따로 등장시킵니다.
const targets = [
  ".lv-stats", ".lv-section-head", ".lv-biz-card", ".lv-ind-card",
  ".lv-split > *", ".lv-case-card", ".lv-case-note", ".lv-customers",
  ".lv-news-card", ".lv-cta-band",
].join(", ");

export default function HomeReveal({ children }) {
  const root = useRef(null);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const items = root.current.querySelectorAll(targets);
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting, boundingClientRect, rootBounds } of entries) {
        // 처음부터 보이는 내용은 유지하고, 화면 아래로 완전히 벗어났을 때만 재생을 준비합니다.
        if (isIntersecting && target.dataset.reveal === "waiting") {
          target.dataset.reveal = "visible";
        } else if (!isIntersecting && boundingClientRect.top >= (rootBounds?.bottom ?? innerHeight)) {
          target.dataset.reveal = "waiting";
        }
      }
    });
    items.forEach((item) => observer.observe(item));
    return () => {
      observer.disconnect();
      items.forEach((item) => delete item.dataset.reveal);
    };
  }, []);

  // 포커스가 떠난 뒤 애니메이션이 처음부터 다시 시작되지 않도록 상태를 정리합니다.
  function finishReveal(event) {
    const item = event.target.closest("[data-reveal]");
    if (item) delete item.dataset.reveal;
  }

  return (
    <div ref={root} className="lv-home-reveal" onFocus={finishReveal} onAnimationEnd={finishReveal}>
      <Localized>{children}</Localized>
    </div>
  );
}
