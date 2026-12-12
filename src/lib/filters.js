/* 목록 거르기 규칙 (서버의 src/data/*.js 함수와 브라우저의 목록 컴포넌트가 같이 씁니다)

   조건(query) 모양: { cat: "플라즈마 시스템", method: "진공", width: "300mm 이하", gas: "Ar" }
   - cat     글의 분류(item.cat)와 같아야 통과. 비었거나 "전체"면 거르지 않음
   - 그 밖의 키는 item.facets[키] 배열에 그 값이 들어 있어야 통과
     facets 값이 배열이 아니면("[확인 필요]" 또는 null) 그 조건을 고른 순간 목록에서 빠집니다.
   이 파일에는 React·Next 코드가 없어서 서버·브라우저 어디서나 불러 쓸 수 있습니다. */

export const ALL = "전체";

/** 주소 검색어 중 목록 조건으로 쓰는 키 (이 순서대로 주소에 붙습니다) */
export const QUERY_KEYS = ["cat", "method", "width", "gas"];

export function matches(item, query = {}) {
  for (const key of QUERY_KEYS) {
    const want = query[key];
    if (!want || want === ALL) continue;
    if (key === "cat") {
      if (item.cat !== want) return false;
      continue;
    }
    const have = item.facets?.[key];
    if (!Array.isArray(have) || !have.includes(want)) return false;
  }
  return true;
}

export function filterItems(items, query) {
  return items.filter(item => matches(item, query));
}

/** URLSearchParams(또는 같은 get 함수를 가진 객체) → 조건 객체. 빈 값은 넣지 않음 */
export function readQuery(params) {
  const query = {};
  for (const key of QUERY_KEYS) {
    const v = params?.get?.(key);
    if (v) query[key] = v;
  }
  return query;
}

/** 페이지의 searchParams 객체({ cat: "…" } 또는 값이 배열) → 조건 객체. 서버 컴포넌트용 */
export function readSearchParams(searchParams = {}) {
  return readQuery({
    get: key => {
      const v = searchParams[key];
      return Array.isArray(v) ? v[0] : v;
    },
  });
}

/** 조건 객체 → "cat=…&gas=…" (빈 값·"전체" 는 빼서 주소를 짧게) */
export function toQueryString(query) {
  const params = new URLSearchParams();
  for (const key of QUERY_KEYS) {
    const v = query[key];
    if (v && v !== ALL) params.set(key, v);
  }
  return params.toString();
}

/** 조건이 하나라도 걸려 있는지 */
export function hasQuery(query) {
  return toQueryString(query) !== "";
}
