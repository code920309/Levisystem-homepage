"use client";
/* 목록 페이지(/products 등) 오른쪽 본문의 카드 목록: 주소 검색어(?cat=… 등)로 거른 결과 + 제목·건수 + 0건 안내
   왼쪽 칩(FilterChips)·목록(PostList)과 같은 주소를 읽으므로 칩을 누르면 셋이 함께 바뀝니다.
   - 거르기 규칙은 서버의 getProducts 등과 같은 src/lib/filters.js 를 씁니다.
   - 조건은 주소에만 있습니다(FilterChips 가 router.push 로 바꿈). 그래서 뒤로 가기로 앞 조건이 돌아오고,
     주소를 공유하면 같은 결과가 보입니다.
   - 카드 링크에도 지금 조건을 붙여서(/projects/id?cat=…) 상세의 왼쪽 목록·이전/다음 글이 같은 조건을 이어 갑니다.
   items 에는 카드에 필요한 값만 담겨 옵니다(본문 JSX 는 오지 않음). 모양은 BlogLayout 의 cardProps 참고. */
import Localized from "@/components/Localized";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ALL, QUERY_KEYS, filterItems, readQuery, toQueryString } from "@/lib/filters";

/** 화면만 그리는 부분 (서버가 먼저 그리는 대체 화면에서도 씀) */
export function CardListView({ items, page, title, emptyText, query }) {
  const list = filterItems(items, query);
  const qs = toQueryString(query);
  // 제목: 고른 분류(없으면 "전체") + 제품의 처리 방식·폭·가스 조건
  const heading = [query.cat || ALL, ...QUERY_KEYS.slice(1).map(k => query[k]).filter(Boolean)].join(" · ");
  const href = id => `${page}/${encodeURIComponent(id)}${qs ? `?${qs}` : ""}`;

  return (
    <Localized>
      <div className="lv-cardlist">
        <header className="lv-cardlist-head">
          <h2 id="list-title">{heading}</h2>
          <span className="lv-cardlist-count" aria-live="polite">
            {`${list.length}건`}
          </span>
        </header>

        {list.length === 0 ? (
          <div className="lv-cardlist-empty">
            <p>{emptyText}</p>
            <Link href={page} scroll={false} className="lv-btn lv-btn--line lv-btn--sm">
              전체 보기
            </Link>
          </div>
        ) : (
          <ul className="lv-cards" aria-label={`${title} 목록`}>
            {list.map(p => (
              <li key={p.id}>
                <Link href={href(p.id)} className="lv-card">
                  <span className="lv-card-img">
                    {p.thumb && <img src={p.thumb} alt="" loading="lazy" />}
                  </span>
                  <span className="lv-card-body">
                    <span className="lv-card-cat">{p.cat}</span>
                    <h2 className="lv-card-title">{p.title}</h2>
                    {p.summary && <p className="lv-card-sum">{p.summary}</p>}
                    {p.key && <span className="lv-card-key">{p.key}</span>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Localized>
  );
}

export default function CardList({ filterable = true, ...props }) {
  const params = useSearchParams();
  const query = filterable ? readQuery(params) : {};
  return <CardListView {...props} query={query} />;
}
