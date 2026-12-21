"use client";

import { useEffect, useRef, useState } from "react";
import { useLang } from "@/lib/lang";
import { translate } from "./Localized";
import Image from "next/image";
import { ChevronDown } from "./icons";

export default function HeroCarousel({ slides }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const start = useRef(null);
  const en = useLang() === "EN";
  const count = slides.length;
  const playing = count > 1 && !paused && !hover && !focus;

  // 수동 정지와 임시 정지를 구분해 마우스가 떠나도 사용자의 정지 선택을 유지합니다.
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => setIndex((index + 1) % count), 5000);
    return () => clearTimeout(timer);
  }, [playing, index, count]);

  function move(step) {
    setIndex(current => (current + step + count) % count);
  }

  // 세로 스크롤과 짧은 탭은 슬라이드 이동으로 처리하지 않습니다.
  function swipe(event) {
    if (!start.current) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.current.clientX;
    const dy = touch.clientY - start.current.clientY;
    start.current = null;
    if (Math.abs(dx) > Math.max(40, Math.abs(dy))) move(dx < 0 ? 1 : -1);
  }

  if (!count) return null;
  return (
    <section
      className="lv-carousel"
      aria-label={en ? "Featured equipment" : "주요 장비 사진"}
      aria-roledescription={en ? "Carousel" : "캐러셀"}
      onPointerEnter={e => setHover(e.pointerType === "mouse")}
      onPointerLeave={() => setHover(false)}
      onFocus={e => setFocus(e.target.matches(":focus-visible"))}
      onBlur={() => setFocus(false)}
      onKeyDown={e => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        setFocus(true);
        move(e.key === "ArrowLeft" ? -1 : 1);
      }}
    >
      <div
        className={en ? "lv-slides lv-slides--en" : "lv-slides"}
        aria-live={playing ? "off" : "polite"}
        onTouchStart={e => { start.current = e.touches.length === 1 ? e.touches[0] : null; }}
        onTouchCancel={() => { start.current = null; }}
        onTouchEnd={swipe}
      >
        {/* 문구까지 포함한 원본 전체를 표시하고 화면 낭독기에도 같은 내용을 제공합니다. */}
        {slides.map((slide, i) => en ? (
          <div className="lv-slide-en" key={slide.src} aria-hidden={i !== index}>
            <div>
              <strong>{translate(slide.model)}<br />{translate(slide.type)}</strong>
              <p>{translate(slide.caption)}</p>
            </div>
            {/* 원본 왼쪽의 한글 인쇄 영역만 제외해 영어 설명과 장비를 함께 표시합니다. */}
            <div className="lv-slide-machine" style={{ aspectRatio: (1 - (slide.textWidth ?? 0.5)) * 16 / 9 }}>
              <Image unoptimized width={1344} height={756} loading="eager" src={slide.src} alt={translate(slide.model)} />
            </div>
          </div>
        ) : (
          <Image
            key={slide.src}
            className="lv-hero-photo"
            aria-hidden={i !== index}
            unoptimized
            width={1344}
            height={756}
            loading="eager"
            src={slide.src}
            alt={slide.model + " " + slide.type + ". " + slide.caption}
          />
        ))}
      </div>
      {count > 1 && (
        <div className="lv-controls">
          <button className="lv-prev" aria-label={en ? "Previous slide" : "이전 슬라이드"} onClick={() => move(-1)}><ChevronDown size={32} /></button>
          <span>{index + 1} / {count}</span>
          <div className="lv-dots">
            {slides.map((slide, i) => (
              <button
                key={slide.src}
                aria-label={en ? "Slide " + (i + 1) + ": " + translate(slide.model) : i + 1 + "번 사진 " + slide.model + " " + slide.type}
                aria-current={index === i}
                onClick={() => setIndex(i)}
              />
            ))}
          </div>
          <button className="lv-next" aria-label={en ? "Next slide" : "다음 슬라이드"} onClick={() => move(1)}><ChevronDown size={32} /></button>
          <button aria-label={en ? (paused ? "Start autoplay" : "Pause autoplay") : (paused ? "자동 재생" : "자동 재생 일시정지")} onClick={() => setPaused(!paused)}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d={paused ? "M4 2L14 8L4 14Z" : "M3 2h4v12H3zM9 2h4v12H9z"} />
            </svg>
          </button>
        </div>
      )}
    </section>
  );
}
