/* DB 에 저장된 본문 HTML 을 그립니다.
   주의: HTML 을 그대로 넣으므로 관리자 저장 API 를 만들 때 서버에서 반드시 정리(sanitize)해야 합니다.
   display: contents — 감싼 div 가 .lv-art 의 간격(flex gap)을 깨지 않게 합니다. */
export default function ContentBody({ html }) {
  return <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: html }} />;
}
