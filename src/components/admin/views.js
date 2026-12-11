/* 관리자(CMS) 메뉴별 화면 (원본: kkk/js/admin-views.js 의 HTML 문자열을 JSX 로 바꿈)
   버튼의 data-go / data-act 속성은 AdminShell.js 가 바깥에서 클릭을 받아 처리하는 표시입니다.
   ":edit", ":detail" 은 시공사례 등록 화면, 상담 상세 화면입니다. */

const adminViews = {
  대시보드: (
    <>
      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <span>새 상담신청</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-message-square"
            >
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          </div>
          <strong>[입력 필요]</strong>
          <small>[증감 입력]</small>
        </div>
        <div className="stat-card">
          <div>
            <span>임시저장 사례</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-file-text"
            >
              <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
              <path d="M14 2v4a2 2 0 0 0 2 2h4" />
              <path d="M10 9H8" />
              <path d="M16 13H8" />
              <path d="M16 17H8" />
            </svg>
          </div>
          <strong>[입력 필요]</strong>
          <small>[수정 시각 입력]</small>
        </div>
        <div className="stat-card">
          <div>
            <span>공개 콘텐츠</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-panel-top"
            >
              <rect width="18" height="18" x="3" y="3" rx="2" />
              <path d="M3 9h18" />
            </svg>
          </div>
          <strong>[입력 필요]</strong>
          <small>시공사례 [건수 입력]</small>
        </div>
        <div className="stat-card">
          <div>
            <span>사이트 상태</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-activity"
            >
              <path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2" />
            </svg>
          </div>
          <strong>정상</strong>
          <small>모든 페이지 공개</small>
        </div>
      </div>
      <div className="dashboard-grid">
        <div className="admin-panel">
          <div className="panel-heading">
            <div>
              <h2>최근 상담신청</h2>
              <p>확인이 필요한 문의를 먼저 처리하세요.</p>
            </div>
            <button className="link-button" data-go="상담신청 관리">
              전체보기
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-arrow-right"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </button>
          </div>
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>회사명 / 담당자</th>
                  <th>사업 영역</th>
                  <th>접수일</th>
                  <th>상태</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <b>[고객사명]</b>
                    <small>[담당자명]</small>
                  </td>
                  <td>플라즈마 시스템</td>
                  <td>[접수일 입력]</td>
                  <td>
                    <span className="badge new">신규</span>
                  </td>
                </tr>
                <tr>
                  <td>
                    <b>[고객사명]</b>
                    <small>[담당자명]</small>
                  </td>
                  <td>플라즈마 시스템</td>
                  <td>[접수일 입력]</td>
                  <td>
                    <span className="badge progress">확인 중</span>
                  </td>
                </tr>
                <tr>
                  <td>
                    <b>[고객사명]</b>
                    <small>[담당자명]</small>
                  </td>
                  <td>바이오 시스템</td>
                  <td>[접수일 입력]</td>
                  <td>
                    <span className="badge new">신규</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div className="admin-panel">
          <div className="panel-heading">
            <div>
              <h2>임시저장 중인 시공사례</h2>
              <p>작성 중인 콘텐츠를 이어서 편집하세요.</p>
            </div>
            <button className="link-button" data-go="시공사례 관리">
              전체보기
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-arrow-right"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </button>
          </div>
          <div className="draft-row">
            <div className="draft-icon">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-file-text"
              >
                <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
                <path d="M14 2v4a2 2 0 0 0 2 2h4" />
                <path d="M10 9H8" />
                <path d="M16 13H8" />
                <path d="M16 17H8" />
              </svg>
            </div>
            <div>
              <b>반도체 패키징 세정 시스템</b>
              <small>[접수일 입력] · [담당자명]</small>
            </div>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-chevron-right"
            >
              <path d="m9 18 6-6-6-6" />
            </svg>
          </div>
          <div className="draft-row">
            <div className="draft-icon">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-file-text"
              >
                <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
                <path d="M14 2v4a2 2 0 0 0 2 2h4" />
                <path d="M10 9H8" />
                <path d="M16 13H8" />
                <path d="M16 17H8" />
              </svg>
            </div>
            <div>
              <b>FPCB 표면처리 자동화</b>
              <small>[접수일 입력] · [담당자명]</small>
            </div>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-chevron-right"
            >
              <path d="m9 18 6-6-6-6" />
            </svg>
          </div>
          <div className="draft-row">
            <div className="draft-icon">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-file-text"
              >
                <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
                <path d="M14 2v4a2 2 0 0 0 2 2h4" />
                <path d="M10 9H8" />
                <path d="M16 13H8" />
                <path d="M16 17H8" />
              </svg>
            </div>
            <div>
              <b>바이오 소재 저온 처리</b>
              <small>[접수일 입력] · [담당자명]</small>
            </div>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-chevron-right"
            >
              <path d="m9 18 6-6-6-6" />
            </svg>
          </div>
        </div>
      </div>
      <div className="admin-panel activity-panel">
        <div className="panel-heading">
          <div>
            <h2>최근 활동</h2>
            <p>사이트에서 최근 변경된 작업입니다.</p>
          </div>
          <button className="link-button" data-go="활동 기록">
            활동 기록
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-arrow-right"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </button>
        </div>
        <div className="activity-list">
          <div>
            <span className="activity-dot"></span>
            <p>
              <b>[담당자명]</b>　시공사례 “패키징 표면 활성화” 임시저장
            </p>
            <small>[시각 입력]</small>
          </div>
          <div>
            <span className="activity-dot"></span>
            <p>
              <b>[담당자명]</b>　뉴스 “산업전 참가” 공개
            </p>
            <small>[시각 입력]</small>
          </div>
          <div>
            <span className="activity-dot"></span>
            <p>
              <b>[담당자명]</b>　상담 [접수번호] 담당자 지정
            </p>
            <small>[시각 입력]</small>
          </div>
        </div>
      </div>
    </>
  ),
  "시공사례 관리": (
    <>
      <div className="admin-toolbar">
        <div className="search-box">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="lucide lucide-search"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input placeholder="사례 제목 검색" />
        </div>
        <div className="toolbar-right">
          <select>
            <option>모든 사업 영역</option>
            <option>플라즈마 시스템</option>
          </select>
          <select>
            <option>모든 상태</option>
            <option>공개</option>
            <option>임시저장</option>
          </select>
          <button className="btn primary" data-act="toggle-edit">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-plus"
            >
              <path d="M5 12h14" />
              <path d="M12 5v14" />
            </svg>
            시공사례 등록
          </button>
        </div>
      </div>
      <div className="admin-panel table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>제목</th>
              <th>사업 영역</th>
              <th>산업</th>
              <th>상태</th>
              <th>작성일</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <div className="table-title">
                  <div className="photo-placeholder ">
                    <img src="/images/prod-ar-conveyor.jpg" alt="산업용 플라즈마 장비" />
                    <div className="photo-cross"></div>
                    <span className="photo-label"></span>
                  </div>
                  <b>Ni/Au 도금 전처리 — 기판 양면 인라인 처리</b>
                </div>
              </td>
              <td>플라즈마 시스템</td>
              <td>PCB·FPCB</td>
              <td>
                <span className="badge published">공개</span>
              </td>
              <td>2026.09.30</td>
              <td>
                <button className="link-button" data-act="edit">
                  편집
                </button>
              </td>
            </tr>
            <tr>
              <td>
                <div className="table-title">
                  <div className="photo-placeholder ">
                    <img src="/images/prod-ar-conveyor.jpg" alt="산업용 플라즈마 장비" />
                    <div className="photo-cross"></div>
                    <span className="photo-label"></span>
                  </div>
                  <b>FPCB 본딩·레이업 접착력 개선</b>
                </div>
              </td>
              <td>플라즈마 시스템</td>
              <td>PCB·FPCB</td>
              <td>
                <span className="badge draft">임시저장</span>
              </td>
              <td>2026.09.16</td>
              <td>
                <button className="link-button" data-act="edit">
                  편집
                </button>
              </td>
            </tr>
            <tr>
              <td>
                <div className="table-title">
                  <div className="photo-placeholder ">
                    <img src="/images/prod-ar-conveyor.jpg" alt="산업용 플라즈마 장비" />
                    <div className="photo-cross"></div>
                    <span className="photo-label"></span>
                  </div>
                  <b>PSR 인쇄 전처리 — 릴투릴 테이프 기판</b>
                </div>
              </td>
              <td>플라즈마 시스템</td>
              <td>PCB·FPCB</td>
              <td>
                <span className="badge draft">임시저장</span>
              </td>
              <td>2026.09.02</td>
              <td>
                <button className="link-button" data-act="edit">
                  편집
                </button>
              </td>
            </tr>
            <tr>
              <td>
                <div className="table-title">
                  <div className="photo-placeholder ">
                    <img src="/images/prod-ar-conveyor.jpg" alt="산업용 플라즈마 장비" />
                    <div className="photo-cross"></div>
                    <span className="photo-label"></span>
                  </div>
                  <b>OLED TV 패널 공정 전처리 라인</b>
                </div>
              </td>
              <td>플라즈마 시스템</td>
              <td>디스플레이</td>
              <td>
                <span className="badge draft">임시저장</span>
              </td>
              <td>2026.08.19</td>
              <td>
                <button className="link-button" data-act="edit">
                  편집
                </button>
              </td>
            </tr>
            <tr>
              <td>
                <div className="table-title">
                  <div className="photo-placeholder ">
                    <img src="/images/prod-ar-conveyor.jpg" alt="산업용 플라즈마 장비" />
                    <div className="photo-cross"></div>
                    <span className="photo-label"></span>
                  </div>
                  <b>플렉서블 모바일 POL 필름 부착 전처리</b>
                </div>
              </td>
              <td>플라즈마 시스템</td>
              <td>디스플레이</td>
              <td>
                <span className="badge draft">임시저장</span>
              </td>
              <td>2026.08.05</td>
              <td>
                <button className="link-button" data-act="edit">
                  편집
                </button>
              </td>
            </tr>
            <tr>
              <td>
                <div className="table-title">
                  <div className="photo-placeholder ">
                    <img src="/images/prod-ar-conveyor.jpg" alt="산업용 플라즈마 장비" />
                    <div className="photo-cross"></div>
                    <span className="photo-label"></span>
                  </div>
                  <b>반도체 박막 표면 활성화 장비</b>
                </div>
              </td>
              <td>플라즈마 시스템</td>
              <td>반도체·패키징</td>
              <td>
                <span className="badge draft">임시저장</span>
              </td>
              <td>2026.07.22</td>
              <td>
                <button className="link-button" data-act="edit">
                  편집
                </button>
              </td>
            </tr>
            <tr>
              <td>
                <div className="table-title">
                  <div className="photo-placeholder ">
                    <img src="/images/prod-ar-conveyor.jpg" alt="산업용 플라즈마 장비" />
                    <div className="photo-cross"></div>
                    <span className="photo-label"></span>
                  </div>
                  <b>FPD 박막 표면 활성화 장비</b>
                </div>
              </td>
              <td>플라즈마 시스템</td>
              <td>디스플레이</td>
              <td>
                <span className="badge draft">임시저장</span>
              </td>
              <td>2026.07.08</td>
              <td>
                <button className="link-button" data-act="edit">
                  편집
                </button>
              </td>
            </tr>
            <tr>
              <td>
                <div className="table-title">
                  <div className="photo-placeholder ">
                    <img src="/images/prod-ar-conveyor.jpg" alt="산업용 플라즈마 장비" />
                    <div className="photo-cross"></div>
                    <span className="photo-label"></span>
                  </div>
                  <b>와이어 본딩·다이 어태치 전처리</b>
                </div>
              </td>
              <td>플라즈마 시스템</td>
              <td>반도체·패키징</td>
              <td>
                <span className="badge draft">임시저장</span>
              </td>
              <td>2026.06.24</td>
              <td>
                <button className="link-button" data-act="edit">
                  편집
                </button>
              </td>
            </tr>
            <tr>
              <td>
                <div className="table-title">
                  <div className="photo-placeholder ">
                    <img src="/images/prod-ar-conveyor.jpg" alt="산업용 플라즈마 장비" />
                    <div className="photo-cross"></div>
                    <span className="photo-label"></span>
                  </div>
                  <b>화장품 렌즈 인쇄 전처리</b>
                </div>
              </td>
              <td>플라즈마 시스템</td>
              <td>전자부품</td>
              <td>
                <span className="badge draft">임시저장</span>
              </td>
              <td>2026.06.10</td>
              <td>
                <button className="link-button" data-act="edit">
                  편집
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </>
  ),
  "시공사례 관리:edit": (
    <>
      <div className="admin-toolbar">
        <div className="search-box">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="lucide lucide-search"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input placeholder="사례 제목 검색" />
        </div>
        <div className="toolbar-right">
          <select>
            <option>모든 사업 영역</option>
            <option>플라즈마 시스템</option>
          </select>
          <select>
            <option>모든 상태</option>
            <option>공개</option>
            <option>임시저장</option>
          </select>
          <button className="btn primary" data-act="toggle-edit">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-plus"
            >
              <path d="M5 12h14" />
              <path d="M12 5v14" />
            </svg>
            목록으로
          </button>
        </div>
      </div>
      <div className="admin-panel editor-panel">
        <div className="editor-header">
          <div>
            <h2>시공사례 등록</h2>
            <p>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-circle-help"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                <path d="M12 17h.01" />
              </svg>{" "}
              별표(*)는 필수 항목입니다. 입력 후 미리보기로 확인하세요.
            </p>
          </div>
          <span className="badge draft">임시저장</span>
        </div>
        <div className="editor-grid">
          <div>
            <label className="field">
              <span>
                사례 제목 (국문) <b>*</b>
              </span>
              <input
                type="text"
                placeholder="예: 대면적 디스플레이 패널 표면처리 라인 구축"
                required
              />
            </label>
            <small className="field-help">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-circle-help"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                <path d="M12 17h.01" />
              </svg>
              검색 결과와 사례 카드에 표시되는 제목입니다. 핵심 성과가 드러나도록 작성해 주세요.
            </small>
          </div>
          <div>
            <label className="field">
              <span>Case title (English) </span>
              <input type="text" placeholder="e.g. In-line plasma system for large-area display" />
            </label>
            <small className="field-help">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-circle-help"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                <path d="M12 17h.01" />
              </svg>
              영문 사이트에 게시할 제목입니다. 필요 시 나중에 입력할 수 있습니다.
            </small>
          </div>
          <div>
            <label className="field">
              <span>
                사업 영역 <b>*</b>
              </span>
              <select>
                <option>플라즈마 시스템</option>
                <option>바이오 시스템</option>
                <option>생산자동화 시스템</option>
              </select>
            </label>
            <small className="field-help">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-circle-help"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                <path d="M12 17h.01" />
              </svg>
              선택한 사업 영역에 맞는 사례 입력 항목이 표시됩니다.
            </small>
          </div>
          <div>
            <label className="field">
              <span>적용 산업</span>
              <select>
                <option>LCD</option>
                <option>반도체 패키징</option>
                <option>PCB / FPCB</option>
              </select>
            </label>
            <small className="field-help">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-circle-help"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                <path d="M12 17h.01" />
              </svg>
              방문자가 산업별로 사례를 찾아볼 수 있도록 분류합니다.
            </small>
          </div>
          <div className="full">
            <label className="field">
              <span>프로젝트 개요</span>
              <textarea rows="4" placeholder="고객 과제와 적용한 솔루션을 간략히 작성해 주세요." />
            </label>
            <small className="field-help">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-circle-help"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                <path d="M12 17h.01" />
              </svg>
              고객사명 등 공개가 어려운 정보는 입력하지 마세요.
            </small>
          </div>
          <div className="full">
            <label className="field">
              <span>이미지 업로드</span>
              <div className="upload-box">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="lucide lucide-upload"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" x2="12" y1="3" y2="15" />
                </svg>
                <span>사진을 끌어 놓거나 파일 선택</span>
                <small>최대 10장 · JPG/PNG · 장당 10MB</small>
                <input type="file" multiple />
              </div>
            </label>
            <small className="field-help">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-circle-help"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                <path d="M12 17h.01" />
              </svg>
              대표 이미지가 첫 번째로 표시됩니다. 고객사의 공개 승인을 받은 사진만 등록하세요.
            </small>
          </div>
        </div>
        <div className="editor-footer">
          <span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-clock3"
            >
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16.5 12" />
            </svg>{" "}
            마지막 저장: 저장 전
          </span>
          <div>
            <button className="btn outline">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-eye"
              >
                <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              미리보기
            </button>
            <button className="btn outline">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-save"
              >
                <path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" />
                <path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7" />
                <path d="M7 3v4a1 1 0 0 0 1 1h7" />
              </svg>
              임시저장
            </button>
            <button className="btn primary">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-send"
              >
                <path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z" />
                <path d="m21.854 2.147-10.94 10.939" />
              </svg>
              공개
            </button>
          </div>
        </div>
      </div>
    </>
  ),
  "상담신청 관리": (
    <>
      <div className="admin-toolbar">
        <div className="search-box">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="lucide lucide-search"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input placeholder="회사명, 담당자, 내용 검색" />
        </div>
        <div className="toolbar-right">
          <select>
            <option>모든 상태</option>
            <option>신규</option>
            <option>확인 중</option>
          </select>
          <button className="btn outline">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-sliders-horizontal"
            >
              <line x1="21" x2="14" y1="4" y2="4" />
              <line x1="10" x2="3" y1="4" y2="4" />
              <line x1="21" x2="12" y1="12" y2="12" />
              <line x1="8" x2="3" y1="12" y2="12" />
              <line x1="21" x2="16" y1="20" y2="20" />
              <line x1="12" x2="3" y1="20" y2="20" />
              <line x1="14" x2="14" y1="2" y2="6" />
              <line x1="8" x2="8" y1="10" y2="14" />
              <line x1="16" x2="16" y1="18" y2="22" />
            </svg>
            필터
          </button>
          <button className="btn outline">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-download"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" x2="12" y1="15" y2="3" />
            </svg>
            엑셀 내보내기
          </button>
        </div>
      </div>
      <div className="admin-panel table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>
                <input type="checkbox" />
              </th>
              <th>접수일</th>
              <th>회사명 / 담당자</th>
              <th>사업 영역</th>
              <th>문의 내용</th>
              <th>상태</th>
              <th>담당자</th>
            </tr>
          </thead>
          <tbody>
            <tr data-act="open-inquiry">
              <td>
                <input type="checkbox" />
              </td>
              <td>[접수일 입력] 10:42</td>
              <td>
                <b>[고객사명]</b>
                <small>[담당자명]</small>
              </td>
              <td>플라즈마 시스템</td>
              <td>대면적 glass 표면 활성화 견적 문의</td>
              <td>
                <span className="badge new">신규</span>
              </td>
              <td>미지정</td>
            </tr>
            <tr data-act="open-inquiry">
              <td>
                <input type="checkbox" />
              </td>
              <td>[접수일 입력] 16:20</td>
              <td>
                <b>[고객사명]</b>
                <small>[담당자명]</small>
              </td>
              <td>플라즈마 시스템</td>
              <td>패키징 전처리 장비 도입 검토</td>
              <td>
                <span className="badge progress">확인 중</span>
              </td>
              <td>[담당자명]</td>
            </tr>
            <tr data-act="open-inquiry">
              <td>
                <input type="checkbox" />
              </td>
              <td>[접수일 입력] 09:18</td>
              <td>
                <b>[고객사명]</b>
                <small>[담당자명]</small>
              </td>
              <td>바이오 시스템</td>
              <td>저온 플라즈마 처리 가능 여부</td>
              <td>
                <span className="badge new">신규</span>
              </td>
              <td>미지정</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="pagination">
        [현재 건수 입력]　　<button>이전</button>　<b>1</b>　<button>2</button>　<button>3</button>
        　<button>다음</button>
      </div>
    </>
  ),
  "상담신청 관리:detail": (
    <>
      <div className="admin-panel inquiry-detail">
        <button className="link-button" data-act="close-inquiry">
          ← 목록으로
        </button>
        <div className="inquiry-heading">
          <div>
            <span className="badge new">신규</span>
            <h2>대면적 glass 표면 활성화 견적 문의</h2>
            <p>[접수번호]　·　2026.[접수일 입력] 10:42 접수</p>
          </div>
          <select>
            <option>신규</option>
            <option>확인 중</option>
            <option>답변 완료</option>
            <option>보류</option>
          </select>
        </div>
        <div className="inquiry-facts">
          <div>
            <small>회사명</small>
            <b>[고객사명]</b>
          </div>
          <div>
            <small>담당자</small>
            <b>[담당자명]</b>
          </div>
          <div>
            <small>이메일</small>
            <b>[이메일 입력]</b>
          </div>
          <div>
            <small>사업 영역</small>
            <b>플라즈마 시스템</b>
          </div>
        </div>
        <div className="inquiry-message">
          <b>문의 내용</b>
          <p>
            대면적 glass 기판 표면 활성화용 인라인 플라즈마 장비 도입을 검토 중입니다. 현재 처리
            폭은 1,100mm이며, [생산량 입력] 수준의 생산량을 고려하고 있습니다. 예상 장비 사양과
            견적을 요청드립니다.
          </p>
        </div>
        <div className="download-row">
          <b>공정조건_검토자료.pdf</b>
          <button className="link-button">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-download"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" x2="12" y1="15" y2="3" />
            </svg>
            첨부 다운로드
          </button>
        </div>
        <label className="field">
          <span>내부 답변 메모</span>
          <textarea rows="4" placeholder="담당자만 확인할 수 있는 내부 메모를 작성하세요." />
        </label>
        <small className="field-help">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="lucide lucide-circle-help"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
            <path d="M12 17h.01" />
          </svg>
          메모는 고객에게 발송되지 않습니다. 이메일 답변은 별도 메일로 진행해 주세요.
        </small>
        <div className="editor-footer">
          <span>
            담당자　
            <select>
              <option>담당자 지정</option>
              <option>[담당자명]</option>
            </select>
          </span>
          <button className="btn primary">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-save"
            >
              <path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" />
              <path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7" />
              <path d="M7 3v4a1 1 0 0 0 1 1h7" />
            </svg>
            변경 저장
          </button>
        </div>
      </div>
    </>
  ),
  "일반 콘텐츠": (
    <>
      <div className="admin-panel">
        <div className="panel-heading">
          <div>
            <h2>일반 콘텐츠</h2>
            <p>제품 소개, 뉴스, 최신기술 자료를 등록합니다.</p>
          </div>
          <button className="btn primary">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-plus"
            >
              <path d="M5 12h14" />
              <path d="M12 5v14" />
            </svg>
            콘텐츠 등록
          </button>
        </div>
        <div className="content-types">
          <div className="content-type">
            <div className="business-icon">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-file-text"
              >
                <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
                <path d="M14 2v4a2 2 0 0 0 2 2h4" />
                <path d="M10 9H8" />
                <path d="M16 13H8" />
                <path d="M16 17H8" />
              </svg>
            </div>
            <h3>제품 소개</h3>
            <p>제품 사양과 카탈로그 관리</p>
            <small>12건 등록됨</small>
            <button className="link-button">
              관리하기
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-arrow-right"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </button>
          </div>
          <div className="content-type">
            <div className="business-icon">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-file-text"
              >
                <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
                <path d="M14 2v4a2 2 0 0 0 2 2h4" />
                <path d="M10 9H8" />
                <path d="M16 13H8" />
                <path d="M16 17H8" />
              </svg>
            </div>
            <h3>뉴스·언론보도</h3>
            <p>회사 소식과 보도자료</p>
            <small>8건 등록됨</small>
            <button className="link-button">
              관리하기
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-arrow-right"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </button>
          </div>
          <div className="content-type">
            <div className="business-icon">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-file-text"
              >
                <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
                <path d="M14 2v4a2 2 0 0 0 2 2h4" />
                <path d="M10 9H8" />
                <path d="M16 13H8" />
                <path d="M16 17H8" />
              </svg>
            </div>
            <h3>최신기술 자료</h3>
            <p>기술 소개와 시험 데이터</p>
            <small>6건 등록됨</small>
            <button className="link-button">
              관리하기
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-arrow-right"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
        <div className="notice">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="lucide lucide-circle-alert"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" x2="12" y1="8" y2="12" />
            <line x1="12" x2="12.01" y1="16" y2="16" />
          </svg>
          모든 콘텐츠에는 국문 제목이 필요합니다. 영문 콘텐츠는 선택 입력으로 저장할 수 있습니다.
        </div>
      </div>
    </>
  ),
  "계정·권한 관리": (
    <>
      <div className="notice">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="lucide lucide-shield-check"
        >
          <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
        최고관리자 전용 메뉴입니다. 계정과 권한 변경 내역은 활동 기록에 남습니다.
      </div>
      <div className="admin-toolbar">
        <div className="search-box">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="lucide lucide-search"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input placeholder="이름 또는 이메일 검색" />
        </div>
        <button className="btn primary">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="lucide lucide-plus"
          >
            <path d="M5 12h14" />
            <path d="M12 5v14" />
          </svg>
          계정 생성
        </button>
      </div>
      <div className="admin-panel table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>이름 / 이메일</th>
              <th>역할</th>
              <th>상태</th>
              <th>최근 로그인</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <b>[담당자명]</b>
                <small>admin@levisystem.co.kr</small>
              </td>
              <td>최고관리자</td>
              <td>
                <span className="badge published">공개</span>
              </td>
              <td>[수정 시각 입력] 09:15</td>
              <td>
                <button className="link-button">관리</button>
              </td>
            </tr>
            <tr>
              <td>
                <b>[담당자명]</b>
                <small>sujin@levisystem.co.kr</small>
              </td>
              <td>관리자</td>
              <td>
                <span className="badge published">공개</span>
              </td>
              <td>[접수일 입력] 17:40</td>
              <td>
                <button className="link-button">관리</button>
              </td>
            </tr>
            <tr>
              <td>
                <b>[담당자명]</b>
                <small>minho@levisystem.co.kr</small>
              </td>
              <td>사례 작성자</td>
              <td>
                <span className="badge published">공개</span>
              </td>
              <td>[접수일 입력] 11:22</td>
              <td>
                <button className="link-button">관리</button>
              </td>
            </tr>
            <tr>
              <td>
                <b>[담당자명]</b>
                <small>yura@levisystem.co.kr</small>
              </td>
              <td>문의 담당자</td>
              <td>
                <span className="badge progress">보류</span>
              </td>
              <td>11.28 16:30</td>
              <td>
                <button className="link-button">관리</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="role-cards">
        <div>
          <b>최고관리자</b>
          <small>전체 접근 · 계정 및 사이트 설정</small>
        </div>
        <div>
          <b>관리자</b>
          <small>콘텐츠 및 상담 관리</small>
        </div>
        <div>
          <b>사례 작성자</b>
          <small>배정된 업무 영역만 접근</small>
        </div>
        <div>
          <b>문의 담당자</b>
          <small>배정된 업무 영역만 접근</small>
        </div>
      </div>
    </>
  ),
  "사이트 설정": (
    <>
      <div className="admin-panel settings-form">
        <div className="panel-heading">
          <div>
            <h2>사이트 기본 설정</h2>
            <p>공개 사이트와 상담 알림에 적용되는 설정입니다.</p>
          </div>
          <span className="badge published">공개</span>
        </div>
        <div className="setting-line">
          <div>
            <b>상담 알림 수신자</b>
            <small>새 문의 접수 시 안내받을 담당자 이메일을 지정합니다.</small>
          </div>
          <input readOnly defaultValue="sales@levisystem.co.kr, tech@levisystem.co.kr" />
        </div>
        <div className="setting-line">
          <div>
            <b>영문 사이트 공개</b>
            <small>영문 콘텐츠가 준비된 페이지를 공개 사이트에 표시합니다.</small>
          </div>
          <label className="switch">
            <input type="checkbox" defaultChecked />
            <span></span>
          </label>
        </div>
        <div className="setting-line">
          <div>
            <b>개인정보 수집·이용 안내</b>
            <small>상담신청 양식에 표시되는 동의 문구입니다.</small>
          </div>
          <textarea
            rows="3"
            defaultValue="상담 신청 접수 및 답변을 위해 이름, 회사명, 이메일 정보를 수집·이용합니다. 정보는 상담 완료 후 1년간 보관합니다."
          />
        </div>
        <div className="setting-line">
          <div>
            <b>기본 언어</b>
            <small>첫 방문 사용자에게 표시할 기본 언어를 선택합니다.</small>
          </div>
          <select>
            <option>한국어 (KR)</option>
            <option>English (EN)</option>
          </select>
        </div>
        <div className="editor-footer">
          <span>마지막 수정　2026.[접수일 입력] · [담당자명]</span>
          <button className="btn primary">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-save"
            >
              <path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" />
              <path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7" />
              <path d="M7 3v4a1 1 0 0 0 1 1h7" />
            </svg>
            변경사항 저장
          </button>
        </div>
      </div>
    </>
  ),
  "활동 기록": (
    <>
      <div className="admin-panel">
        <div className="admin-toolbar">
          <div className="search-box">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-search"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input placeholder="사용자, 변경 내용 검색" />
          </div>
          <div className="toolbar-right">
            <select>
              <option>모든 작업</option>
              <option>콘텐츠 수정</option>
              <option>권한 변경</option>
            </select>
            <button className="btn outline">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-download"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" x2="12" y1="15" y2="3" />
              </svg>
              기록 내보내기
            </button>
          </div>
        </div>
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>일시</th>
                <th>사용자</th>
                <th>작업</th>
                <th>대상</th>
                <th>상세</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>2026.[접수일 입력] 10:42</td>
                <td>
                  <b>[담당자명]</b>
                </td>
                <td>상담 상태 변경</td>
                <td>[접수번호]</td>
                <td>신규 → 확인 중</td>
              </tr>
              <tr>
                <td>2026.[접수일 입력] 09:18</td>
                <td>
                  <b>[담당자명]</b>
                </td>
                <td>뉴스 공개</td>
                <td>산업전 참가 소식</td>
                <td>임시저장 → 공개</td>
              </tr>
              <tr>
                <td>2026.[접수일 입력] 17:40</td>
                <td>
                  <b>[담당자명]</b>
                </td>
                <td>계정 역할 변경</td>
                <td>[담당자명]</td>
                <td>관리자 → 사례 작성자</td>
              </tr>
              <tr>
                <td>2026.[접수일 입력] 16:11</td>
                <td>
                  <b>[담당자명]</b>
                </td>
                <td>시공사례 수정</td>
                <td>패키징 표면 활성화</td>
                <td>영문 요약 업데이트</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="notice">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="lucide lucide-shield-check"
          >
            <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
            <path d="m9 12 2 2 4-4" />
          </svg>
          활동 기록은 감사·운영 참고용 시안입니다. 실제 운영 시 변경 불가 보관 정책을 적용하세요.
        </div>
      </div>
    </>
  ),
};

export default adminViews;
