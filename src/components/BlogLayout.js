/* 블로그형 레이아웃: 왼쪽 메뉴·분류·글 목록 / 오른쪽 본문
   원본: kkk/js/blog.js (LV.blog)
   주소 규칙: /페이지/글ID?cat=분류&method=…&width=…&gas=…   (kkk: 페이지.html?id=글ID&cat=분류)

   이 컴포넌트는 서버 컴포넌트입니다. 데이터를 직접 읽지 않고 페이지가 src/data/ 의 함수로 읽어서 넘깁니다.
     section     화면 문구 (src/config/sections.js)
     posts       전체 글 (왼쪽 목록·이전/다음 글 계산용, 배열 순서대로)
     cats        분류 칩 (없으면 칩을 그리지 않고, 주소 검색어로 거르지도 않음)
     facets      조건 칩 묶음 (제품만: 처리 방식·처리 폭·가스)
     active      본문에 보일 글

   주소를 읽고 바꾸는 부분만 브라우저 컴포넌트('use client')입니다.
     blog/FilterChips  칩을 누르면 주소 검색어 변경
     blog/PostList     주소 검색어로 목록 거르기 + 더 보기
     blog/QueryLink    이전·다음 글 링크에 검색어 이어 붙이기
   셋 다 Suspense 로 감쌌습니다. 정적으로 미리 만드는 글 상세 페이지에서는 검색어를 알 수 없어
   조건 없는 화면(fallback)을 먼저 그리고, 브라우저에서 주소를 읽은 뒤 거른 화면으로 바뀝니다.
   목록 페이지(/products 등)는 요청마다 그려서 처음부터 거른 화면이 나옵니다. */
import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight } from "./icons";
import FilterChips, { FilterChipsView } from "./blog/FilterChips";
import PostList, { PostListView } from "./blog/PostList";
import QueryLink from "./blog/QueryLink";

function Btn({ href = "/request", small, className = "", size, children }) {
  const cls = `lv-btn lv-btn--dark${small ? " lv-btn--sm" : ""} ${className}`;
  return (
    <Link href={href} className={cls}>
      {children}
      <ArrowRight size={size} />
    </Link>
  );
}

/** 이전·다음 글 링크. 검색어를 읽는 동안(정적 페이지)은 검색어 없는 링크 */
function PnLink({ href, ...rest }) {
  return (
    <Suspense fallback={<Link href={href} {...rest} />}>
      <QueryLink href={href} {...rest} />
    </Suspense>
  );
}

/* 숫자·변수가 섞인 글자는 `${…}` 문자열 하나로 만듭니다. {a} {b} 로 쓰면 텍스트 노드가 나뉘어
   원본과 글자 경계 렌더링이 1px 달라질 수 있습니다. */
export default function BlogLayout({ section, posts, cats, facets, active }) {
  const { base, title } = section;
  const page = `/${base}`;
  const nextWord = section.nextWord || "글";
  const idx = posts.findIndex(p => p.id === active.id);
  const prev = posts[idx - 1];
  const next = posts[idx + 1];
  const s = section.sideCta;
  const c = section.cta;

  // 브라우저로 넘길 목록 값 (본문 JSX 는 넘기지 않음)
  const items = posts.map(({ id, cat, title, date, thumb, sum, result, facets }) => ({
    id,
    cat,
    title,
    date,
    thumb,
    sum,
    result,
    facets,
  }));
  const listProps = {
    items,
    page,
    title,
    activeId: active.id,
    pageSize: section.pageSize || 8,
    emptyText: section.emptyText || "조건에 맞는 글이 없습니다",
  };
  const filterable = Boolean(cats || facets);

  return (
    <div className="lv-container lv-blog" id="lv-blog">
      <aside className="lv-side">
        <div className="lv-side-head">
          <span className="lv-eyebrow">{section.eyebrow}</span>
          <h1>{title}</h1>
          <p className="lv-cap" style={{ fontSize: 14 }}>
            {section.desc}
          </p>
        </div>

        {filterable && (
          <Suspense fallback={<FilterChipsView cats={cats} facets={facets} query={{}} />}>
            <FilterChips cats={cats} facets={facets} />
          </Suspense>
        )}

        <Suspense fallback={<PostListView {...listProps} query={{}} />}>
          <PostList {...listProps} filterable={filterable} />
        </Suspense>

        {s && (
          <div className="lv-side-cta">
            <b>{s.title}</b>
            <span className="lv-cap">{s.text}</span>
            <Btn href={s.href} small className="lv-self-start" size={15}>
              {s.label}
            </Btn>
          </div>
        )}
      </aside>

      <section className="lv-main" aria-labelledby="post-title">
        <nav className="lv-crumb" aria-label="현재 위치">
          <Link href="/">홈</Link>
          <span aria-hidden="true">›</span>
          <Link href={page}>{section.crumbs || title}</Link>
          <span aria-hidden="true">›</span>
          <span>{active.cat}</span>
        </nav>
        <article className="lv-art">
          <header className="lv-art-head">
            <div className="lv-meta">
              <span className="lv-tag">{active.cat}</span>
              {active.badge && <span className="lv-tag lv-tag--sand">{active.badge}</span>}
              {active.date && <span>{active.date}</span>}
              {active.read && <span>{`· 읽는 시간 ${active.read}`}</span>}
            </div>
            <h1 id="post-title">{active.title}</h1>
            {active.lead && <p className="lv-lead">{active.lead}</p>}
          </header>
          {active.body}
          <nav className="lv-pn" aria-label="이전·다음 글">
            {prev ? (
              <PnLink href={`${page}/${encodeURIComponent(prev.id)}`}>
                <span className="lv-cap">{`← 이전 ${nextWord}`}</span>
                <b>{prev.title}</b>
              </PnLink>
            ) : (
              <span />
            )}
            {next && (
              <PnLink href={`${page}/${encodeURIComponent(next.id)}`} className="is-next">
                <span className="lv-cap">{`다음 ${nextWord} →`}</span>
                <b>{next.title}</b>
              </PnLink>
            )}
          </nav>
          {c && (
            <div className="lv-art-cta">
              <div>
                <b>{c.title}</b>
                <span className="lv-cap">{c.text}</span>
              </div>
              <Btn href={c.href} size={16}>
                {c.label}
              </Btn>
            </div>
          )}
        </article>
      </section>
    </div>
  );
}
