"use client";
/* 왼쪽 글 목록: 주소 검색어로 거른 결과 + "N건 더 보기"
   - 거르기 규칙은 서버의 getProducts 등과 같은 src/lib/filters.js 를 씁니다.
   - 처음에는 pageSize 개만 보이고, 더 보기를 누를 때마다 12개씩 늘어납니다(줄지 않음).
   - 조건이 바뀌면 key 가 바뀌어 보이는 개수가 처음 값으로 돌아갑니다.
   - 결과가 0건이면 안내 문구와 "조건 해제" 버튼(검색어를 모두 지운 주소로 이동)을 보여 줍니다.
   items 에는 목록에 필요한 값만 담겨 옵니다(본문 JSX 는 오지 않음). */
import Localized from "@/components/Localized";
import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ALL, QUERY_KEYS, filterItems, readQuery, toQueryString } from "@/lib/filters";

const MORE_STEP = 12;

function PostListBody({ items, page, title, activeId, pageSize, emptyText, query, onClear }) {
  const [limit, setLimit] = useState(pageSize);
  const list = filterItems(items, query);
  const shown = list.slice(0, limit);
  const qs = toQueryString(query);
  const href = id => `${page}/${encodeURIComponent(id)}${qs ? `?${qs}` : ""}`;
  // "전체 10건" · 조건을 더 고르면 "플라즈마 시스템 · Ar · 300mm 이하 3건"
  const label = [
    query.cat || ALL,
    ...QUERY_KEYS.slice(1)
      .map(k => query[k])
      .filter(Boolean),
  ].join(" · ");

  return (
    <Localized>
      <nav className="lv-postlist" aria-label={`${title} 글 목록`}>
        <span className="lv-count" aria-live="polite">{`${label} ${list.length}건`}</span>
        {list.length === 0 && (
          <div className="lv-empty">
            <p>{emptyText}</p>
            {onClear && (
              <button type="button" className="lv-btn lv-btn--line lv-btn--sm" onClick={onClear}>
                조건 해제
              </button>
            )}
          </div>
        )}
        {shown.map(p => {
          const on = p.id === activeId;
          return (
            <Link
              key={p.id}
              href={href(p.id)}
              className={`lv-post${on ? " is-on" : ""}`}
              aria-current={on ? "page" : undefined}
            >
              {p.thumb && <img src={p.thumb} alt="" loading="lazy" />}
              <span className="lv-post-body">
                <span className="lv-post-meta">
                  <span>{p.cat}</span>
                  {p.date && <span>{p.date}</span>}
                </span>
                <span className="lv-post-title">{p.title}</span>
                {p.result ? (
                  <span className="lv-post-res">{p.result}</span>
                ) : (
                  p.sum && <span className="lv-post-sum">{p.sum}</span>
                )}
              </span>
            </Link>
          );
        })}
        {list.length > limit && (
          <button
            type="button"
            className="lv-btn lv-btn--line lv-btn--sm lv-more"
            onClick={() => setLimit(n => n + MORE_STEP)}
          >
            {`${Math.min(MORE_STEP, list.length - limit)}건 더 보기`}
          </button>
        )}
      </nav>
    </Localized>
  );
}

/** 화면만 그리는 부분 (서버가 먼저 그리는 대체 화면에서도 씀). 조건이 바뀌면 처음 개수로 */
export function PostListView(props) {
  return <PostListBody key={toQueryString(props.query)} {...props} />;
}

export default function PostList({ filterable = true, ...props }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const query = filterable ? readQuery(params) : {};
  const clear = () => router.push(pathname, { scroll: false });
  return <PostListView {...props} query={query} onClear={clear} />;
}
