/* 적용사례 데이터
   원본: kkk/js/pages/projects.js 의 posts 배열 (본문 html → JSX)

   화면은 이 파일의 배열을 직접 읽지 않고 아래 export 함수로만 읽습니다.
   나중에 관리자(CMS)에서 등록·수정하게 되면 함수 안쪽만 API·DB 호출로 바꾸면 됩니다.
   그래서 지금 데이터가 파일 안에 있어도 함수는 모두 async 입니다(부르는 쪽은 await).

   필드
   id(주소 /projects/id) · cat(분류) · badge(방식) · date · thumb(목록 사진) · title · result(결과 요약) · lead(본문 첫 문단)
   homePhoto(선택, 목록과 상세의 실제 사진을 보존하기 위한 홈 전용 공정 예시 이미지)
   featured(선택, true 면 홈 "현장에서 검증된 적용사례"에 배열 순서대로 노출) · body(본문 JSX)
   값 규칙
   - 반드시 있어야 하는 항목인데 자료가 없으면 "[확인 필요]" 문자열을 넣습니다. 임의로 만들어 넣지 않습니다.
   - null 은 "이 글에는 해당 없음"입니다(예: 비교표 글의 배지). 화면에 표시하지 않습니다.
   - 본문 안의 "확인 필요", "[ … ]" 표시는 원본에서 아직 자료를 받지 못한 자리입니다. */

import { fetchContent, fetchContents } from "@/lib/api";
import { filterItems } from "@/lib/filters";
import { createItem, updateItem, deleteItem } from "@/lib/store";

const categories = ["전체", "반도체·패키징", "디스플레이", "PCB·FPCB", "전자부품"];

/* 화면은 이제 DB(server API)를 읽습니다. 아래 cases 배열은 화면에 나오지 않으며, DB 로 옮길 원본으로만 남겨 둡니다.
   맨 아래 만들기·고치기·지우기 함수도 이 배열만 바꾸므로 화면·DB 에 반영되지 않습니다. */
const cases = [
  {
    id: "nia-plating",
    featured: true,
    cat: "PCB·FPCB",
    badge: "Ar 대기압",
    date: "2026.09.30",
    thumb: "/images/case-nia-module.jpg",
    homePhoto: { src: "/images/applications/nozzle.png", alt: "기판 표면을 처리하는 정밀 노즐" },
    title: "Ni/Au 도금 전처리 — 기판 양면 인라인 처리",
    result: "접촉각 92° → 24°",
    lead: "Cu 도금면의 젖음성이 낮아 Ni/Au 도금이 고르게 붙지 않던 문제를, 도금 라인 앞 대기압 플라즈마 모듈로 해결한 사례입니다.",
    body: (
      <>
        <dl className="lv-sum">
          <div>
            <dt>산업</dt>
            <dd>PCB·FPCB</dd>
          </div>
          <div>
            <dt>적용 장비</dt>
            <dd>Ar 대기압 플라즈마 모듈</dd>
          </div>
          <div>
            <dt>처리 대상</dt>
            <dd>Cu 도금면 (기판 양면)</dd>
          </div>
          <div>
            <dt>결과</dt>
            <dd>
              <span className="lv-mono" style={{ color: "var(--accent)" }}>
                접촉각 92° → 24°
              </span>
            </dd>
          </div>
        </dl>
        <div className="lv-psr">
          <div className="lv-pane">
            <span className="lv-k-problem">문제</span>
            <h3>도금 전 Cu면의 낮은 젖음성</h3>
            <span className="lv-cap">
              표면장력이 30 dyn/cm에 못 미쳐 Ni/Au 도금이 패턴 전체에 고르게 붙지 않았습니다.
            </span>
          </div>
          <div className="lv-pane">
            <span className="lv-k-solution">해결</span>
            <h3>양면 인라인 플라즈마 처리</h3>
            <span className="lv-cap">
              도금 라인 앞에 대기압 플라즈마 모듈을 넣어 기판 앞뒷면을 한 번에 처리했습니다. 기판
              크기 제한이 없습니다.
            </span>
          </div>
          <div className="lv-pane">
            <span className="lv-k-result">결과</span>
            <h3>표면장력 70 dyn/cm 이상</h3>
            <span className="lv-cap">
              접촉각이 92°에서 24°로 낮아져 도금액이 패턴 전체에 고르게 퍼졌습니다.
            </span>
          </div>
        </div>
        <h2>처리 전후 비교</h2>
        <div className="lv-auto">
          <figure className="lv-fig">
            <img
              src="/images/case-nia-before.jpg"
              alt="처리 전 Cu 도금면과 물방울. 접촉각 92도"
              loading="lazy"
              style={{ aspectRatio: "3/4" }}
            />
            <figcaption>처리 전 — 접촉각 92°, 표면장력 30 dyn/cm 미만</figcaption>
          </figure>
          <figure className="lv-fig">
            <img
              src="/images/case-nia-after.jpg"
              alt="처리 후 Cu 도금면과 물방울. 접촉각 24도"
              loading="lazy"
              style={{ aspectRatio: "3/4" }}
            />
            <figcaption>처리 후 — 접촉각 24°, 표면장력 70 dyn/cm 이상</figcaption>
          </figure>
          <figure className="lv-fig">
            <img
              src="/images/case-nia-module.jpg"
              alt="도금 라인에 설치한 대기압 플라즈마 모듈"
              loading="lazy"
              style={{ aspectRatio: "3/4" }}
            />
            <figcaption>설치한 대기압 플라즈마 모듈</figcaption>
          </figure>
        </div>
        <h2>처리한 도금 구조</h2>
        <div className="lv-pane" style={{ padding: "26px", gap: "6px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{ width: "55%", height: "10px", background: "#E2C46A", borderRadius: "3px" }}
            ></div>
            <span className="lv-mono" style={{ fontSize: "13px" }}>
              Au 0.03–0.07µm
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{ width: "55%", height: "22px", background: "#B8BDB6", borderRadius: "3px" }}
            ></div>
            <span className="lv-mono" style={{ fontSize: "13px" }}>
              Ni 3–5µm
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{ width: "55%", height: "44px", background: "#E0A97A", borderRadius: "3px" }}
            ></div>
            <span className="lv-mono" style={{ fontSize: "13px" }}>
              Cu 30–40µm · 플라즈마 처리면
            </span>
          </div>
        </div>
      </>
    ),
  },
  {
    id: "fpcb-bonding",
    cat: "PCB·FPCB",
    badge: "Ar 대기압",
    date: "2026.09.16",
    thumb: "/images/case-fpcb-after.jpg",
    title: "FPCB 본딩·레이업 접착력 개선",
    result: "접촉각 66° → 5°",
    lead: "다층 FPCB를 적층하기 직전에 회로 패턴 면을 활성화해 층간 본딩 강도를 높였습니다.",
    body: (
      <>
        <dl className="lv-sum">
          <div>
            <dt>산업</dt>
            <dd>PCB·FPCB</dd>
          </div>
          <div>
            <dt>적용 장비</dt>
            <dd>Ar 대기압 플라즈마</dd>
          </div>
          <div>
            <dt>처리 대상</dt>
            <dd>FPCB 회로 패턴·적층면</dd>
          </div>
          <div>
            <dt>결과</dt>
            <dd>
              <span className="lv-mono" style={{ color: "var(--accent)" }}>
                접촉각 66° → 5°
              </span>
            </dd>
          </div>
        </dl>
        <div className="lv-psr">
          <div className="lv-pane">
            <span className="lv-k-problem">문제</span>
            <h3>다층 적층 시 본딩 강도 부족</h3>
            <span className="lv-cap">
              회로층과 프리프레그를 겹쳐 붙이는 본딩·레이업 공정에서 층간 접착력이 충분하지
              않았습니다.
            </span>
          </div>
          <div className="lv-pane">
            <span className="lv-k-solution">해결</span>
            <h3>적층 직전 표면 활성화</h3>
            <span className="lv-cap">
              회로 패턴 면을 본딩 직전에 대기압 플라즈마로 처리해 표면 에너지를 높였습니다.
            </span>
          </div>
          <div className="lv-pane">
            <span className="lv-k-result">결과</span>
            <h3>접촉각 66° → 5°</h3>
            <span className="lv-cap">
              처리 후 물방울이 거의 완전히 퍼질 만큼 젖음성이 좋아져 본딩 강도가 개선되었습니다.
            </span>
          </div>
        </div>
        <h2>처리 전후 비교</h2>
        <div className="lv-auto">
          <figure className="lv-fig">
            <img
              src="/images/case-fpcb-before.jpg"
              alt="처리 전 FPCB 표면 물방울. 접촉각 66도"
              loading="lazy"
              style={{ aspectRatio: "6/5" }}
            />
            <figcaption>처리 전 — 접촉각 66°</figcaption>
          </figure>
          <figure className="lv-fig">
            <img
              src="/images/case-fpcb-after.jpg"
              alt="처리 후 FPCB 표면 물방울. 접촉각 5도"
              loading="lazy"
              style={{ aspectRatio: "6/5" }}
            />
            <figcaption>처리 후 — 접촉각 5°</figcaption>
          </figure>
        </div>
        <figure className="lv-fig">
          <img
            src="/images/case-fpcb-sub.jpg"
            alt="처리한 FPCB 기판 두 장"
            loading="lazy"
            style={{ aspectRatio: "21/10" }}
          />
          <figcaption>처리한 FPCB 기판</figcaption>
        </figure>
      </>
    ),
  },
  {
    id: "psr-printing",
    cat: "PCB·FPCB",
    badge: "릴투릴",
    date: "2026.09.02",
    thumb: "/images/case-psr-after.jpg",
    title: "PSR 인쇄 전처리 — 릴투릴 테이프 기판",
    result: "90° 이상 → 5° 이하",
    lead: "릴에서 풀려 나오는 테이프 기판을 연속으로 세정해 PSR 잉크 밀착 불량을 줄였습니다.",
    body: (
      <>
        <dl className="lv-sum">
          <div>
            <dt>산업</dt>
            <dd>PCB·FPCB</dd>
          </div>
          <div>
            <dt>적용 장비</dt>
            <dd>릴투릴 Ar 대기압 플라즈마</dd>
          </div>
          <div>
            <dt>처리 대상</dt>
            <dd>Copper/PI · BT 테이프 기판</dd>
          </div>
          <div>
            <dt>결과</dt>
            <dd>
              <span className="lv-mono" style={{ color: "var(--accent)" }}>
                90° 이상 → 5° 이하
              </span>
            </dd>
          </div>
        </dl>
        <div className="lv-psr">
          <div className="lv-pane">
            <span className="lv-k-problem">문제</span>
            <h3>PSR 잉크 밀착 불량</h3>
            <span className="lv-cap">
              테이프 기판 표면이 소수성이라 PSR(솔더 레지스트) 잉크가 고르게 밀착되지 않았습니다.
            </span>
          </div>
          <div className="lv-pane">
            <span className="lv-k-solution">해결</span>
            <h3>인쇄 직전 릴투릴 세정</h3>
            <span className="lv-cap">
              릴에서 풀려 나오는 기판을 연속으로 플라즈마 세정한 뒤 바로 인쇄 공정으로 보냈습니다.
            </span>
          </div>
          <div className="lv-pane">
            <span className="lv-k-result">결과</span>
            <h3>접촉각 5° 이하</h3>
            <span className="lv-cap">
              인쇄 후 경화·도금·리플로우를 거친 테이프 테스트로 밀착력을 검증했습니다.
            </span>
          </div>
        </div>
        <h2>처리 전후 비교</h2>
        <div className="lv-auto lv-auto--wide">
          <figure className="lv-fig">
            <img
              src="/images/case-psr-before.jpg"
              alt="PSR 인쇄 전 릴 기판"
              loading="lazy"
              style={{ aspectRatio: "37/10" }}
            />
            <figcaption>처리·인쇄 전 릴 기판</figcaption>
          </figure>
          <figure className="lv-fig">
            <img
              src="/images/case-psr-after.jpg"
              alt="플라즈마 처리 후 PSR 인쇄를 마친 릴 기판"
              loading="lazy"
              style={{ aspectRatio: "37/10" }}
            />
            <figcaption>처리 후 PSR 인쇄를 마친 기판</figcaption>
          </figure>
        </div>
        <h2>검증 순서</h2>
        <div className="lv-flow lv-mono">
          <span style={{ display: "contents" }}>
            <span className="is-key">플라즈마</span>
            <i aria-hidden="true">›</i>
          </span>
          <span style={{ display: "contents" }}>
            <span>SR 인쇄</span>
            <i aria-hidden="true">›</i>
          </span>
          <span style={{ display: "contents" }}>
            <span>프리큐어·노광·현상</span>
            <i aria-hidden="true">›</i>
          </span>
          <span style={{ display: "contents" }}>
            <span>포스트큐어</span>
            <i aria-hidden="true">›</i>
          </span>
          <span style={{ display: "contents" }}>
            <span className="is-check">테이프 테스트</span>
            <i aria-hidden="true">›</i>
          </span>
          <span style={{ display: "contents" }}>
            <span>Ni/Au 도금</span>
            <i aria-hidden="true">›</i>
          </span>
          <span style={{ display: "contents" }}>
            <span className="is-check">테이프 테스트</span>
            <i aria-hidden="true">›</i>
          </span>
          <span style={{ display: "contents" }}>
            <span>리플로우 3회 · 260℃</span>
            <i aria-hidden="true">›</i>
          </span>
          <span style={{ display: "contents" }}>
            <span className="is-check">테이프 테스트·외관 검사</span>
          </span>
        </div>
      </>
    ),
  },
  {
    id: "oled-tv",
    featured: true,
    cat: "디스플레이",
    badge: "N₂ DBD",
    date: "2026.08.19",
    thumb: "/images/case-oled-2.jpg",
    homePhoto: { src: "/images/applications/conveyor.png", alt: "클린룸 인라인 장비의 이송 컨베이어" },
    title: "OLED TV 패널 공정 전처리 라인",
    result: "대면적 글라스 인라인 처리",
    lead: "대형 OLED TV 패널 글라스가 지나가는 컨베이어 위에 N₂ DBD 플라즈마를 설치해 폭 전체를 연속 처리합니다.",
    body: (
      <>
        <figure className="lv-fig">
          <img
            src="/images/case-oled-2.jpg"
            alt="OLED TV 패널 공정 라인에 설치한 플라즈마 가스 공급부"
            loading="lazy"
            style={{ aspectRatio: "16/10" }}
          />
          <figcaption>라인에 설치한 플라즈마 소스와 공정 가스 공급부</figcaption>
        </figure>
        <dl className="lv-sum">
          <div>
            <dt>산업</dt>
            <dd>디스플레이</dd>
          </div>
          <div>
            <dt>적용 장비</dt>
            <dd>N₂ DBD 대기압 플라즈마</dd>
          </div>
          <div>
            <dt>처리 대상</dt>
            <dd>대면적 OLED TV 글라스</dd>
          </div>
          <div>
            <dt>설치 방식</dt>
            <dd>글라스 컨베이어 인라인</dd>
          </div>
        </dl>
        <p>
          대형 OLED TV 패널 공정의 전처리 단계에 N₂ DBD 플라즈마를 넣었습니다. 글라스가 컨베이어로
          지나가는 동안 폭 전체를 한 번에 처리합니다. N₂ DBD 제어기는 CC-Link로 상위 장비와 신호를
          주고받을 수 있어 라인 운전에 맞춰 운용됩니다.
        </p>
        <h2>현장 사진</h2>
        <div className="lv-auto lv-auto--wide">
          <figure className="lv-fig">
            <img
              src="/images/case-oled-1.jpg"
              alt="컨베이어 위 플라즈마 헤드"
              loading="lazy"
              style={{ aspectRatio: "4/3" }}
            />
            <figcaption>글라스 이송부 위의 플라즈마 헤드</figcaption>
          </figure>
          <figure className="lv-fig">
            <img
              src="/images/case-oled-3.jpg"
              alt="플라즈마 헤드 측면"
              loading="lazy"
              style={{ aspectRatio: "4/3" }}
            />
            <figcaption>헤드 높이 조정부와 배관</figcaption>
          </figure>
        </div>
        <p className="lv-cap">처리 전후 접촉각과 라인 속도 데이터는 고객사 확인 후 추가합니다.</p>
      </>
    ),
  },
  {
    id: "pol-film",
    cat: "디스플레이",
    badge: "맞춤 제작",
    date: "2026.08.05",
    thumb: "/images/case-pol-1.jpg",
    title: "플렉서블 모바일 POL 필름 부착 전처리",
    result: "POL 필름 접착력 개선",
    lead: "편광 필름을 붙이기 전 부착면을 활성화하는 장치를 플라즈마 헤드와 이송부 일체형으로 제작했습니다.",
    body: (
      <>
        <figure className="lv-fig">
          <img
            src="/images/case-pol-1.jpg"
            alt="POL 필름 부착 전처리용 플라즈마 장치"
            loading="lazy"
            style={{ aspectRatio: "16/10" }}
          />
          <figcaption>POL 필름 부착 전처리용 플라즈마 장치</figcaption>
        </figure>
        <dl className="lv-sum">
          <div>
            <dt>산업</dt>
            <dd>디스플레이·모바일</dd>
          </div>
          <div>
            <dt>적용 장비</dt>
            <dd>대기압 플라즈마 + 이송 유닛</dd>
          </div>
          <div>
            <dt>처리 대상</dt>
            <dd>플렉서블 패널 POL 부착면</dd>
          </div>
          <div>
            <dt>목적</dt>
            <dd>편광 필름 접착력 개선</dd>
          </div>
        </dl>
        <p>
          플렉서블 모바일 패널에 편광(POL) 필름을 붙이기 전, 부착면을 대기압 플라즈마로 활성화하는
          장치입니다. 플라즈마 헤드와 리니어 이송, 간격 측정 게이지를 한 프레임에 묶어 부착 공정
          앞에 바로 넣을 수 있도록 제작했습니다.
        </p>
        <h2>제작 과정</h2>
        <div className="lv-auto lv-auto--wide">
          <figure className="lv-fig">
            <img
              src="/images/case-pol-2.jpg"
              alt="헤드 하부 구조와 다이얼 게이지"
              loading="lazy"
              style={{ aspectRatio: "1/1" }}
            />
            <figcaption>헤드 하부 구조와 간격 측정 게이지</figcaption>
          </figure>
          <figure className="lv-fig">
            <img
              src="/images/case-pol-3.jpg"
              alt="리니어 이송부에 장착한 플라즈마 헤드"
              loading="lazy"
              style={{ aspectRatio: "1/1" }}
            />
            <figcaption>리니어 이송부 조립</figcaption>
          </figure>
        </div>
      </>
    ),
  },
  {
    id: "semi-thinfilm",
    cat: "반도체·패키징",
    badge: "플라즈마 + 자동화",
    date: "2026.07.22",
    thumb: "/images/fa-machine.jpg",
    title: "반도체 박막 표면 활성화 장비",
    result: "처리·이송·제어 일체형",
    lead: "플라즈마 소스, 스테이지 이송, 전원·가스 공급, PLC 제어를 한 장비에 담은 반도체 박막 처리 장비입니다.",
    body: (
      <>
        <div className="lv-auto lv-auto--wide">
          <figure className="lv-fig">
            <img
              src="/images/fa-machine.jpg"
              alt="반도체 박막 표면 활성화 장비 전면"
              loading="lazy"
              style={{ aspectRatio: "4/5" }}
            />
            <figcaption>장비 전면 — 처리부, 제어부, 전원부 일체형</figcaption>
          </figure>
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <figure className="lv-fig">
              <img
                src="/images/fa-inside.jpg"
                alt="처리부 내부 스테이지"
                loading="lazy"
                style={{ aspectRatio: "4/3" }}
              />
              <figcaption>처리부 내부 스테이지</figcaption>
            </figure>
            <figure className="lv-fig">
              <img
                src="/images/fa-panel.jpg"
                alt="제어반 내부 배선"
                loading="lazy"
                style={{ aspectRatio: "4/3" }}
              />
              <figcaption>제어반 — PLC와 전원 배선</figcaption>
            </figure>
          </div>
        </div>
        <dl className="lv-sum">
          <div>
            <dt>산업</dt>
            <dd>반도체</dd>
          </div>
          <div>
            <dt>적용 장비</dt>
            <dd>맞춤 제작 (플라즈마 + 자동화)</dd>
          </div>
          <div>
            <dt>처리 대상</dt>
            <dd>반도체 박막 표면</dd>
          </div>
          <div>
            <dt>구성</dt>
            <dd>스테이지 이송 · 터치 HMI</dd>
          </div>
        </dl>
        <p>
          반도체 박막의 표면을 활성화하는 장비를 처음부터 설계했습니다. 플라즈마 소스, 스테이지
          이송, 전원과 가스 공급, PLC 제어반을 한 장비 안에 넣고, 작업자는 전면 터치 화면에서 조건을
          설정합니다. 리바이시스템이 플라즈마와 자동화를 함께 다루기 때문에 가능한 구성입니다.
        </p>
      </>
    ),
  },
  {
    id: "fpd-thinfilm",
    featured: true,
    cat: "디스플레이",
    badge: "플라즈마 + 자동화",
    date: "2026.07.08",
    thumb: "/images/case-fpd.jpg",
    homePhoto: { src: "/images/applications/rollers.png", alt: "표면 처리 장비의 스테인리스 롤러" },
    title: "FPD 박막 표면 활성화 장비",
    result: "연구·파일럿 라인용",
    lead: "평판 디스플레이 박막의 공정 조건을 잡는 연구·파일럿 라인용 표면 활성화 장비입니다.",
    body: (
      <>
        <figure className="lv-fig">
          <img
            src="/images/case-fpd.jpg"
            alt="FPD 박막 표면 활성화 장비의 처리부, 장비 전면, 제어 화면, 제어반"
            loading="lazy"
            style={{ aspectRatio: "825/371" }}
          />
          <figcaption>처리부 · 장비 전면 · 제어 화면 · 제어반</figcaption>
        </figure>
        <dl className="lv-sum">
          <div>
            <dt>산업</dt>
            <dd>디스플레이 (FPD)</dd>
          </div>
          <div>
            <dt>적용 장비</dt>
            <dd>맞춤 제작 (플라즈마 + 자동화)</dd>
          </div>
          <div>
            <dt>처리 대상</dt>
            <dd>평판 디스플레이 박막</dd>
          </div>
          <div>
            <dt>구성</dt>
            <dd>스테이지 · 경광등 · 비상정지</dd>
          </div>
        </dl>
        <p>
          평판 디스플레이(FPD) 박막 표면을 활성화하는 장비입니다. 시료를 스테이지에 올리면 플라즈마
          헤드가 일정한 간격과 속도로 지나가며 처리합니다. 연구·파일럿 라인에서 공정 조건을 잡는 데
          쓰입니다.
        </p>
      </>
    ),
  },
  {
    id: "wire-bonding",
    cat: "반도체·패키징",
    badge: "PLA-100",
    date: "2026.06.24",
    thumb: "/images/prod-pla100.jpg",
    title: "와이어 본딩·다이 어태치 전처리",
    result: "180–900 strip/h",
    lead: "BGA 스트립을 자동으로 넣고 빼며 본딩 전 표면을 처리해, 본딩 강도를 높이고 불량을 줄였습니다.",
    body: (
      <>
        <div className="lv-auto lv-auto--wide">
          <figure className="lv-fig">
            <img
              src="/images/prod-pla100.jpg"
              alt="PLA-100 장비 전면"
              loading="lazy"
              style={{ aspectRatio: "3/4" }}
            />
            <figcaption>PLA-100 — 자동 로딩·언로딩 일체형</figcaption>
          </figure>
          <figure className="lv-fig">
            <img
              src="/images/case-wire.jpg"
              alt="패키징 라인 적용 사진"
              loading="lazy"
              style={{ aspectRatio: "3/4" }}
            />
            <figcaption>패키징 라인 적용 모습</figcaption>
          </figure>
        </div>
        <dl className="lv-sum">
          <div>
            <dt>산업</dt>
            <dd>반도체 패키징</dd>
          </div>
          <div>
            <dt>적용 장비</dt>
            <dd>PLA-100</dd>
          </div>
          <div>
            <dt>처리 대상</dt>
            <dd>BGA 스트립</dd>
          </div>
          <div>
            <dt>생산성</dt>
            <dd>
              <span className="lv-mono" style={{ color: "var(--accent)" }}>
                180–900 strip/h
              </span>
            </dd>
          </div>
        </dl>
        <p>
          와이어 본딩과 다이 어태치 전에 스트립 표면을 플라즈마로 처리해 본딩 강도를 높이고 불량을
          줄입니다. 매거진에서 매거진으로 자동 로딩·언로딩하며, 투 레일 구조로 생산량을 늘렸습니다.
          본더 컨트롤러와 동기화해 라인에 바로 연결됩니다.
        </p>
        <div className="lv-auto lv-auto--stats">
          <div className="lv-pane lv-stat-box" style={{ gap: "4px" }}>
            <strong>30–300mm</strong>
            <span className="lv-cap">플라즈마 처리 폭</span>
          </div>
          <div className="lv-pane lv-stat-box" style={{ gap: "4px" }}>
            <strong>10–50mm/s</strong>
            <span className="lv-cap">처리 속도</span>
          </div>
          <div className="lv-pane lv-stat-box" style={{ gap: "4px" }}>
            <strong>Two-Rail</strong>
            <span className="lv-cap">양산 능력 확대 구조</span>
          </div>
        </div>
      </>
    ),
  },
  {
    id: "lens-printing",
    cat: "전자부품",
    badge: "맞춤 제작",
    date: "2026.06.10",
    thumb: "/images/case-lens-1.jpg",
    title: "화장품 렌즈 인쇄 전처리",
    result: "인쇄 밀착력 개선",
    lead: "트레이에 담긴 작은 렌즈를 한 줄씩 이송하며 인쇄 전에 표면을 처리하는 장치입니다.",
    body: (
      <>
        <div style={{ display: "grid", gridTemplateColumns: "3fr 1fr", gap: "16px" }}>
          <figure className="lv-fig">
            <img
              src="/images/case-lens-1.jpg"
              alt="렌즈 트레이를 이송하는 인쇄 전처리 장치"
              loading="lazy"
              style={{ aspectRatio: "5/3" }}
            />
            <figcaption>렌즈 트레이 이송부와 플라즈마 처리부</figcaption>
          </figure>
          <figure className="lv-fig">
            <img
              src="/images/case-lens-2.jpg"
              alt="트레이에 놓인 렌즈"
              loading="lazy"
              style={{ aspectRatio: "1/3" }}
            />
            <figcaption>처리 대상 렌즈</figcaption>
          </figure>
        </div>
        <dl className="lv-sum">
          <div>
            <dt>산업</dt>
            <dd>전자부품·소비재</dd>
          </div>
          <div>
            <dt>적용 장비</dt>
            <dd>대기압 플라즈마 + 트레이 이송</dd>
          </div>
          <div>
            <dt>처리 대상</dt>
            <dd>화장품 용기 렌즈</dd>
          </div>
          <div>
            <dt>목적</dt>
            <dd>인쇄 밀착력 개선</dd>
          </div>
        </dl>
        <p>
          렌즈 표면에 인쇄하기 전, 트레이에 담긴 렌즈를 한 줄씩 이송하며 플라즈마로 처리하는
          장치입니다. 작은 부품을 대량으로 다루는 공정에 맞춰 트레이 단위로 설계했습니다.
        </p>
      </>
    ),
  },
];

/** 적용사례 목록. filter.cat(분류), filter.featured(true 면 홈 노출 사례만). 분류 "전체" 또는 빈 값은 거르지 않습니다. */
export async function getCases(filter = {}) {
  const items = await fetchContents(filter.featured ? "/projects?featured=true" : "/projects");
  return filterItems(items, { cat: filter.cat });
}

/** 적용사례 하나. 없으면 null */
export async function getCase(id) {
  return fetchContent("/projects", id);
}

/** 분류 칩 목록 */
export async function getCaseCategories() {
  return [...categories];
}

/* 만들기·고치기·지우기 (규칙: src/lib/store.js) */
const REQUIRED = ["cat", "title"];

/** 적용사례 만들기. data = 위 "필드" 모양. 목록이 최신순이라 기본으로 맨 앞에 넣습니다
    (options.at 으로 자리 지정 가능). 반환: 만든 사례. id 가 맞지 않거나 겹치면, 필수 칸이 비면 DataError */
export async function createCase(data, options = {}) {
  return createItem(cases, data, { required: REQUIRED, at: options.at ?? 0 });
}

/** 적용사례 고치기. patch 에 보낸 필드만 바뀝니다. 반환: 고친 사례, 없으면 null */
export async function updateCase(id, patch) {
  return updateItem(cases, id, patch, { required: REQUIRED });
}

/** 적용사례 지우기. 반환: 지웠으면 true, 없으면 false */
export async function deleteCase(id) {
  return deleteItem(cases, id);
}
