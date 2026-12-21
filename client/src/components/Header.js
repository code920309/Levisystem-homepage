"use client";

/* 공개 사이트 헤더 (원본: kkk/js/common.js 의 renderHeader + 클릭 이벤트)
   열린 메뉴는 openMenu 상태 하나로 관리합니다.
     null          아무것도 안 열림
     'products' …  해당 드롭다운 (primaryNav 의 page 값)
     'mobile'      햄버거 메뉴
   값이 하나뿐이라 드롭다운·모바일 메뉴는 항상 하나만 열립니다.
   바깥 클릭과 Esc 는 메뉴가 열려 있을 때만 document 에 리스너를 붙였다가 닫히면 뗍니다.
   메뉴(nav)는 서버 쪽 SiteFrame 이 src/data/navigation.js 로 읽어서 넘겨 줍니다.
   전화번호는 헤더(데스크톱·모바일)에 두지 않고 푸터에만 둡니다. */
import Localized from "@/components/Localized";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { setLang, useLang } from "@/lib/lang";
import { ArrowRight, ChevronDown, Globe2, Menu, X } from "./icons";

export default function Header({ nav }) {
  const { primary: primaryNav, secondary: secondaryNav } = nav;
  const [openMenu, setOpenMenu] = useState(null);
  const headerRef = useRef(null);
  const pathname = usePathname();
  const lang = useLang();
  const en = lang === "EN";

  /* 현재 페이지: "/products?..." → "products" (원본의 <body data-page>) */
  const currentPage = pathname.split("/")[1] || "home";

  useEffect(() => {
    if (openMenu === null) return;

    function onPointerDown(e) {
      if (headerRef.current && !headerRef.current.contains(e.target)) setOpenMenu(null);
    }
    function onKeyDown(e) {
      if (e.key === "Escape") setOpenMenu(null);
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [openMenu]);

  const close = () => setOpenMenu(null);
  /* 마우스가 나가거나 포커스가 빠질 때: 그 메뉴가 열려 있을 때만 닫음 */
  const closeIf = key => setOpenMenu(cur => (cur === key ? null : cur));

  const mobileOpen = openMenu === "mobile";
  const allNav = [...primaryNav, ...secondaryNav];

  return (
    <Localized>
      <header className="lv-header" ref={headerRef}>
        <div className="lv-header-inner">
          <Link href="/" className="lv-logo" aria-label="리바이시스템 홈" onClick={close}>
            <img src="/images/levi-logo.png" alt="Levi system" />
          </Link>

          <nav className="lv-nav" aria-label="주요 메뉴">
            {primaryNav.map(n => {
              const cls = [
                "lv-nav-item",
                currentPage === n.page && "is-active",
                openMenu === n.page && "is-open",
              ]
                .filter(Boolean)
                .join(" ");
              return (
                <div
                  key={n.page}
                  className={cls}
                  onMouseEnter={() => setOpenMenu(n.page)}
                  onMouseLeave={() => closeIf(n.page)}
                  onFocus={() => setOpenMenu(n.page)}
                  onBlur={e => {
                    if (!e.currentTarget.contains(e.relatedTarget)) closeIf(n.page);
                  }}
                >
                  <Link href={n.href} onClick={close}>
                    {en ? n.en : n.label}
                    <ChevronDown size={14} hidden />
                  </Link>
                  <div className="lv-drop">
                    {n.sub.map(([label, href]) => (
                      <Link key={href} href={href} onClick={close}>
                        {label}
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </nav>

          <div className="lv-header-end">
            <nav className="lv-subnav" aria-label="회사 정보">
              {secondaryNav.map(n => (
                <Link
                  key={n.page}
                  href={n.href}
                  className={currentPage === n.page ? "is-active" : undefined}
                >
                  {en ? n.en : n.label}
                </Link>
              ))}
            </nav>
            <span className="lv-divider" aria-hidden="true" />
            <button
              className="lv-lang"
              type="button"
              aria-label={en ? "Switch to Korean" : "영어로 전환"}
              onClick={() => setLang(en ? "KR" : "EN")}
            >
              <Globe2 size={14} hidden />
              <b>{en ? "KR" : "EN"}</b>
            </button>
            <Link href="/request" className="lv-btn lv-btn--dark lv-btn--sm">
              {en ? "Contact" : "견적·상담 신청"}
              <ArrowRight size={15} hidden />
            </Link>
            <button
              className="lv-menu-btn"
              type="button"
              aria-label={mobileOpen ? "메뉴 닫기" : "메뉴 열기"}
              aria-expanded={mobileOpen}
              onClick={() => setOpenMenu(mobileOpen ? null : "mobile")}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav className="lv-mobile" aria-label="모바일 메뉴">
            {allNav.map(n => (
              <Link key={n.page} href={n.href} onClick={close}>
                {en ? n.en : n.label}
              </Link>
            ))}
            <Link href="/request" className="lv-btn lv-btn--dark" onClick={close}>
              견적·상담 신청
              <ArrowRight size={16} />
            </Link>
          </nav>
        )}
      </header>
    </Localized>
  );
}
