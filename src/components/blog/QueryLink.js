"use client";
/* 이전·다음 글 링크: 지금 주소의 목록 조건(?cat=… 등)을 그대로 붙여서,
   다음 글로 넘어가도 왼쪽 목록이 같은 조건으로 보이게 합니다. */
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { readQuery, toQueryString } from "@/lib/filters";

export default function QueryLink({ href, ...rest }) {
  const qs = toQueryString(readQuery(useSearchParams()));
  return <Link href={qs ? `${href}?${qs}` : href} {...rest} />;
}
