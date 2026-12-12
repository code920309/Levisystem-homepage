/* 데이터 파일(src/data/*.js)의 만들기·고치기·지우기 공통 규칙
   각 데이터 파일의 create… / update… / delete… 함수가 이 파일을 불러 씁니다.
   규칙은 docs/API.md 1.3(id 규칙)을 따릅니다.

   주의: 지금은 파일 안의 배열을 서버 메모리에서 바꿀 뿐입니다.
   - 서버를 다시 켜거나(개발 중 파일 저장 포함) 새로 배포하면 처음 값으로 돌아갑니다.
   - 서버가 여러 대로 나뉘어 돌면 서로 다른 값을 봅니다.
   API·DB가 준비되면 데이터 파일의 함수 안쪽만 API 호출로 바꿉니다(부르는 쪽은 그대로). */

/** id 모양: 영문 소문자·숫자·하이픈만 */
const ID_RE = /^[a-z0-9-]+$/;

/** 주소와 겹쳐서 id 로 쓸 수 없는 낱말 (docs/API.md 1.3) */
export const RESERVED_IDS = [
  "new",
  "edit",
  "admin",
  "api",
  "categories",
  "category",
  "order",
  "export",
  "search",
  "all",
  "null",
  "undefined",
];

/** 만들기·고치기가 거절될 때 던지는 오류. code 는 docs/API.md 6절의 code 와 같습니다 */
export class DataError extends Error {
  constructor(code, message) {
    super(message);
    this.name = "DataError";
    this.code = code; // "VALIDATION_FAILED" · "CONFLICT"
  }
}

function blank(v) {
  return v === undefined || v === null || (typeof v === "string" && v.trim() === "");
}

/** id 검사. self 는 고치는 중인 자기 자신(자기 id 와 겹치는 것은 괜찮음) */
function checkId(list, id, self) {
  if (typeof id !== "string" || !ID_RE.test(id)) {
    throw new DataError("VALIDATION_FAILED", "id 는 영문 소문자·숫자·하이픈만 쓸 수 있습니다.");
  }
  if (RESERVED_IDS.includes(id)) {
    throw new DataError("CONFLICT", `"${id}" 는 id 로 쓸 수 없는 낱말입니다.`);
  }
  if (list.some(item => item.id === id && item !== self)) {
    throw new DataError("CONFLICT", `"${id}" 는 이미 있는 id 입니다.`);
  }
}

function checkRequired(data, required) {
  for (const key of required) {
    if (blank(data[key])) throw new DataError("VALIDATION_FAILED", `${key} 를 입력해 주세요.`);
  }
}

/** 배열 위치 at 을 0 ~ length 사이로. 없으면 끝 */
function clampIndex(at, length) {
  if (!Number.isInteger(at)) return length;
  return Math.min(Math.max(at, 0), length);
}

/**
 * 새 항목 넣기. 배열 순서 = 목록·이전/다음 순서이므로 at 으로 넣을 자리를 고를 수 있습니다(없으면 끝).
 * required: 비어 있으면 거절할 필드 (id 는 항상 검사)
 * 반환: 넣은 항목
 */
export function createItem(list, data, { required = [], at } = {}) {
  if (!data || typeof data !== "object") {
    throw new DataError("VALIDATION_FAILED", "넣을 값이 없습니다.");
  }
  checkId(list, data.id);
  checkRequired(data, required);
  const item = { ...data };
  list.splice(clampIndex(at, list.length), 0, item);
  return item;
}

/**
 * 항목 고치기. patch 에 보낸 필드만 바뀝니다. id 도 바꿀 수 있습니다(바꾸면 기존 주소가 깨지니 주의).
 * 반환: 고친 항목, 없으면 null
 */
export function updateItem(list, id, patch, { required = [] } = {}) {
  const item = list.find(x => x.id === id);
  if (!item) return null;
  if (!patch || typeof patch !== "object") return item;
  if ("id" in patch && patch.id !== item.id) checkId(list, patch.id, item);
  checkRequired({ ...item, ...patch }, required);
  Object.assign(item, patch);
  return item;
}

/** 항목 지우기. 반환: 지웠으면 true, 없으면 false */
export function deleteItem(list, id) {
  const i = list.findIndex(x => x.id === id);
  if (i === -1) return false;
  list.splice(i, 1);
  return true;
}
