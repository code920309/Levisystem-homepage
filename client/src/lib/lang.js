"use client";

/* KR / EN 언어 선택 (원본: kkk/js/common.js 의 LV.getLang / LV.setLang)
   localStorage('lv-lang') 에 저장합니다. 서버 렌더링 때는 항상 'KR' 로 그리고,
   브라우저에서 저장된 값이 'EN' 이면 그때 바꿉니다(하이드레이션 오류 방지). */
import { useSyncExternalStore } from "react";

const LANG_KEY = "lv-lang";
const EVENT = "lv:lang";

let fallback = "KR";

function read() {
  try {
    return (localStorage.getItem(LANG_KEY) ?? fallback) === "EN" ? "EN" : "KR";
  } catch {
    return fallback;
  }
}

function subscribe(onChange) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange); // 다른 탭에서 바꾼 경우
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function setLang(lang) {
  fallback = lang;
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    /* 저장이 차단된 경우에도 현재 탭에서는 언어 전환을 유지합니다. */
  }
  window.dispatchEvent(new Event(EVENT));
}

export function useLang() {
  return useSyncExternalStore(subscribe, read, () => "KR");
}
