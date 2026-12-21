"use client";

import { Children, cloneElement, isValidElement, useEffect } from "react";
import { usePathname } from "next/navigation";
import { useLang } from "@/lib/lang";
import english from "@/data/english.json";

// 원문을 키로 사용해 제품명과 기술 용어를 모든 페이지에서 동일하게 표시합니다.
export function translate(text) {
  if (typeof text !== "string" || !/[가-힣]/.test(text)) return text;
  const key = text.trim().replace(/\s+/g, " ");
  if (english[key]) return text.replace(text.trim(), () => english[key]);

  // 수량, 회사 정보 등 실행 중 결정되는 값은 번역 문장에서 그대로 사용합니다.
  const rules = [
    [/^(\d+)개 기업·연구기관에 플라즈마 설비를 구축했습니다$/, n => `Plasma systems installed at ${n} companies and research institutes`],
    [/^외 (\d+)곳 전체 보기 →$/, n => `See all customers (+${n}) →`],
    [/^(\d+)개 기업·연구기관, 16가지 개발 유형$/, n => `${n} companies and institutes, 16 development categories`],
    [/^대표 (.+) · 사업자등록번호 (.+) · (.+)$/, (name, id, address) => `CEO ${translate(name)} · Business registration no. ${id} · ${translate(address)}`],
    [/^담당 엔지니어가 내용을 확인한 뒤 연락드리겠습니다\. 급한 문의는 (.+)로 전화 주세요\.$/, phone => `An engineer will contact you after reviewing your inquiry. For urgent questions, call ${phone}.`],
    [/^샘플은 (.+?) \((.+)\)로 보내 주세요\. 처리 후 접촉각 측정 결과를 보내드립니다\.$/, (address, name) => `Send samples to ${translate(name)}, ${translate(address)}. We’ll send the contact angle measurements after treatment.`],
    [/^· 읽는 시간 (.+)$/, time => `· ${translate(time)} read`],
    [/^← 이전 (.+)$/, word => `← Previous ${translate(word)}`],
    [/^다음 (.+) →$/, word => `Next ${translate(word)} →`],
    [/^(.+?) (?:글 )?목록$/, name => `${translate(name)} list`],
    [/^(\d+)건 더 보기$/, n => `Show ${n} more`],
    [/^(?:(.+) )?(\d+)건$/, (label, n) => `${label ? translate(label) + " · " : ""}${n} ${n === "1" ? "result" : "results"}`],
  ];
  for (const [pattern, format] of rules) {
    const match = key.match(pattern);
    if (match) return format(...match.slice(1));
  }
  for (const separator of [" | ", " - ", " · "]) {
    if (key.includes(separator)) return key.split(separator).map(translate).join(separator);
  }
  return text;
}

// 화면에 출력하는 React 노드만 번역합니다. URL, 폼 값, 필터 키와 이벤트 핸들러는 바꾸지 않습니다.
function localize(node) {
  if (typeof node === "string") return translate(node);
  if (Array.isArray(node)) return node.map(localize);
  // Next.js가 나누어 전송하는 지연 노드도 React가 해석한 뒤 같은 번역을 적용합니다.
  if (!isValidElement(node)) {
    return node && typeof node === "object" ? Children.map(node, localize) : node;
  }
  const props = {};
  for (const name of ["aria-label", "aria-roledescription", "alt", "placeholder", "title"]) {
    if (typeof node.props[name] === "string") props[name] = translate(node.props[name]);
  }
  if (node.props.children != null) props.children = localize(node.props.children);
  return Object.keys(props).length ? cloneElement(node, props) : node;
}

export default function Localized({ children }) {
  return useLang() === "EN" ? localize(children) : children;
}

// Next.js가 이동 시 교체하는 문서 제목과 설명도 언어 선택에 맞춥니다.
export function DocumentLanguage() {
  const lang = useLang();
  const pathname = usePathname();
  useEffect(() => {
    document.documentElement.lang = lang === "EN" ? "en" : "ko";
    if (lang !== "EN") return;
    const original = new Map();
    function sync() {
      for (const el of document.head.querySelectorAll('title, meta[name="description"]')) {
        const field = el.tagName === "TITLE" ? "textContent" : "content";
        const value = el[field];
        const translated = translate(value);
        if (value === translated) continue;
        original.set(el, { field, value, translated });
        el[field] = translated;
      }
    }
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.head, { subtree: true, childList: true, characterData: true, attributeFilter: ["content"] });
    return () => {
      observer.disconnect();
      document.documentElement.lang = "ko";
      for (const [el, { field, value, translated }] of original) {
        if (el[field] === translated) el[field] = value;
      }
    };
  }, [lang, pathname]);
  return null;
}