"use client";
/* 왼쪽 메뉴의 분류 칩 + (제품만) 처리 방식·처리 폭·가스 조건 칩
   고른 값은 주소 검색어(?cat=…&method=…&width=…&gas=…)에 넣습니다.
   - router.push 로 기록이 쌓이므로 뒤로 가기를 누르면 앞 조건으로 돌아갑니다.
   - 주소만 복사해 보내면 같은 조건으로 열립니다.
   - scroll: false — 같은 페이지 안에서 조건만 바꿀 때는 스크롤 위치를 그대로 둡니다.
   목록을 실제로 거르는 일은 PostList 가 같은 주소를 읽어서 합니다. */
import Localized from "@/components/Localized";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ALL, readQuery, toQueryString } from "@/lib/filters";

/** 화면만 그리는 부분. onPick 이 없으면(서버가 먼저 그리는 대체 화면) 눌러도 아무 일 없음 */
export function FilterChipsView({ cats, facets, query, onPick }) {
  const cat = query.cat || ALL;
  return (
    <Localized>
      {cats && (
        <div className="lv-chips" role="group" aria-label="분류">
          {cats.map(ct => (
            <button
              key={ct}
              type="button"
              className={`lv-chip${ct === cat ? " is-on" : ""}`}
              aria-pressed={ct === cat}
              onClick={onPick && (() => onPick("cat", ct === ALL ? null : ct))}
            >
              {ct}
            </button>
          ))}
        </div>
      )}
      {facets && (
        <div className="lv-facets">
          {facets.map(g => (
            <div key={g.key} className="lv-facet" role="group" aria-label={g.label}>
              <span className="lv-facet-label">{g.label}</span>
              <div className="lv-chips">
                {g.options.map(opt => {
                  const on = query[g.key] === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      className={`lv-chip lv-chip--sm${on ? " is-on" : ""}`}
                      aria-pressed={on}
                      // 이미 고른 칩을 다시 누르면 그 조건을 뺍니다
                      onClick={onPick && (() => onPick(g.key, on ? null : opt))}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </Localized>
  );
}

export default function FilterChips({ cats, facets }) {
  const router = useRouter();
  const pathname = usePathname();
  const query = readQuery(useSearchParams());

  function pick(key, value) {
    const qs = toQueryString({ ...query, [key]: value });
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  return <FilterChipsView cats={cats} facets={facets} query={query} onPick={pick} />;
}
