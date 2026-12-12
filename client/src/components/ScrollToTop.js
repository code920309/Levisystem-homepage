"use client";
/* 페이지(경로)가 바뀌면 맨 위로 올립니다.

   Next.js 기본 동작: 링크로 이동할 때 새 페이지가 화면 안에 보이면 스크롤을 그대로 두고,
   안 보일 때만 그 페이지의 첫 요소로 올립니다. 그래서 글 목록 아래쪽을 보다가 다른 글을 누르면
   본문 중간에서 시작하는 일이 생깁니다. 이 컴포넌트가 경로가 바뀔 때마다 맨 위로 올려 줍니다.
   - 검색어(?cat=…)만 바뀌는 조건 변경은 경로가 그대로라 위치를 유지합니다.
   - 뒤로/앞으로 가기는 브라우저가 앞 위치를 되살리도록 건드리지 않습니다.
   - 주소에 #id 가 있으면 그 자리로 가는 기본 동작을 따릅니다. */
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

export default function ScrollToTop() {
  const pathname = usePathname();
  const last = useRef(pathname);
  const fromHistory = useRef(false);

  useEffect(() => {
    // 검색어만 다른 기록으로 돌아갈 때는 경로가 안 바뀌므로 표시하지 않습니다(표시가 남지 않게)
    const onPop = () => {
      fromHistory.current = window.location.pathname !== last.current;
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    if (last.current === pathname) return; // 첫 화면·같은 경로
    last.current = pathname;
    if (fromHistory.current) {
      fromHistory.current = false;
      return;
    }
    if (window.location.hash) return;
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}
