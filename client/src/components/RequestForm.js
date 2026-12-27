"use client";
/* 견적·상담 신청 폼 (원본 동작: kkk/js/request.js)

   - 사업 분야: useState, 처음 값 "플라즈마 시스템". 02 입력 칸은 처음부터 보입니다.
   - 분야를 바꾸면 분야별 추가 질문만 바뀝니다. 회사명·연락처 등 다른 칸은 그대로 남고,
     추가 질문의 답도 "분야/항목명" 으로 따로 보관해서 다시 그 분야로 돌아오면 남아 있습니다.
   - 문의 유형이 "샘플 테스트" 이면 샘플 발송 주소 안내가 보입니다.
   - 보내기: 필수 칸이 비었으면 그 칸 아래에 안내 문구를 보이고 보내지 않습니다(첫 빈 칸으로 이동).
     한 번 보내기를 누른 뒤에는 입력할 때마다 안내가 바로 갱신됩니다.
   - 통과하면 Spring 서버로 접수하고 서버가 발급한 접수번호를 완료 화면에 표시합니다.

   왼쪽 안내(side)와 완료 화면(done)은 서버 컴포넌트가 그려서 넘깁니다. */
import Localized from "@/components/Localized";
import { cloneElement, useState } from "react";
import Link from "next/link";
import { ArrowRight, Upload } from "@/components/icons";
import { submitInquiry } from "@/app/(site)/request/actions";

const AREAS = [
  { name: "플라즈마 시스템", desc: "대기압·진공 플라즈마 표면처리" },
  { name: "바이오 시스템", desc: "진단시약 자동화·실링·표면 개질" },
  { name: "생산자동화 시스템", desc: "이송·로봇·디스펜서 맞춤 설비" },
];

/* 사업 분야별 추가 질문 [항목명, 예시] (필수 아님) */
const EXTRA_FIELDS = {
  "플라즈마 시스템": [
    ["처리 대상 소재", "예: Cu/PI 필름, LCD 글라스, BGA 스트립"],
    ["처리 폭", "예: 300mm"],
    ["라인 속도", "예: 60mm/s"],
    ["공정 환경", "대기압 / 진공 / 미정"],
    ["현재 문제점", "예: 도금 밀착 불량, 인쇄 번짐"],
  ],
  "바이오 시스템": [
    ["대상 공정", "예: 진단시약 분주·실링"],
    ["처리 소재", "예: PDMS 칩, 임플란트"],
    ["시료 크기", "예: 96-well 플레이트"],
    ["청정도 요구", "요구 조건을 적어 주세요"],
  ],
  "생산자동화 시스템": [
    ["대상 공정", "자동화하려는 공정"],
    ["목표 생산량", "예: 시간당 600개"],
    ["연동할 기존 설비", "설비명 또는 PLC·통신 방식"],
    ["희망 일정", "예: 2027년 2분기"],
  ],
};

const KINDS = ["견적·사양 상담", "샘플 테스트", "맞춤 설비 제작", "A/S·부품"];

/* 필수 칸 (화면 순서 = 빈 칸으로 이동하는 순서) */
const REQUIRED = [
  {
    key: "company",
    label: "회사명",
    type: "text",
    placeholder: "회사명",
    msg: "회사명을 입력해 주세요.",
  },
  {
    key: "person",
    label: "담당자명",
    type: "text",
    placeholder: "성함",
    msg: "담당자명을 입력해 주세요.",
  },
  {
    key: "email",
    label: "이메일",
    type: "email",
    placeholder: "name@company.com",
    msg: "이메일을 입력해 주세요.",
  },
  {
    key: "tel",
    label: "연락처",
    type: "tel",
    placeholder: "010-0000-0000",
    msg: "연락처를 입력해 주세요.",
  },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(v) {
  const err = {};
  for (const f of REQUIRED) if (!v[f.key].trim()) err[f.key] = f.msg;
  if (!err.email && !EMAIL_RE.test(v.email.trim()))
    err.email = "이메일 형식을 확인해 주세요. (예: name@company.com)";
  if (!v.message.trim()) err.message = "문의 내용을 입력해 주세요.";
  if (!v.consent) err.consent = "개인정보 수집·이용에 동의해 주세요.";
  return err;
}

/** 칸 아래 안내 문구 */
function FieldError({ id, msg }) {
  if (!msg) return null;
  return (
    <Localized>
      <span className="lv-err" id={id}>
        {msg}
      </span>
    </Localized>
  );
}

export default function RequestForm({ side, done, sampleNote }) {
  const [area, setArea] = useState(AREAS[0].name);
  const [values, setValues] = useState({
    kind: KINDS[0],
    company: "",
    person: "",
    email: "",
    tel: "",
    message: "",
    consent: false,
  });
  const [extra, setExtra] = useState({}); // { "플라즈마 시스템/처리 폭": "300mm", … }
  const [tried, setTried] = useState(false); // 보내기를 한 번이라도 눌렀는지
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [inquiryNo, setInquiryNo] = useState("");
  const [sent, setSent] = useState(false);

  const errors = tried ? validate(values) : {};
  const set = key => e =>
    setValues(v => ({
      ...v,
      [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value,
    }));
  const invalid = key =>
    errors[key] ? { "aria-invalid": true, "aria-describedby": `err-${key}` } : {};

  async function submit(e) {
    e.preventDefault();
    if (submitting) return;
    setTried(true);
    setSubmitError("");
    const err = validate(values);
    const first = Object.keys(err)[0];
    if (first) {
      e.currentTarget.elements.namedItem(first)?.focus(); // 첫 빈 칸으로 이동
      return;
    }

    const extras = EXTRA_FIELDS[area]
      .map(([name]) => ({
        itemName: name,
        itemValue: (extra[`${area}/${name}`] ?? "").trim(),
      }))
      .filter(item => item.itemValue !== "");

    setSubmitting(true);
    try {
      const result = await submitInquiry({
        businessArea: area,
        inquiryKind: values.kind,
        companyName: values.company.trim(),
        contactName: values.person.trim(),
        email: values.email.trim(),
        phone: values.tel.trim(),
        message: values.message.trim(),
        privacyConsent: values.consent,
        extras,
      });
      if (result.error) {
        setSubmitError(result.error);
        return;
      }
      setInquiryNo(result.inquiryNo || "");
      setSent(true);
      window.scrollTo(0, 0);
    } finally {
      setSubmitting(false);
    }
  }

  if (sent) {
    const successContent = cloneElement(
      done,
      {},
      <>
        {done.props.children}
        {inquiryNo && (
          <section className="lv-success-receipt" aria-label="접수 번호">
            <span className="lv-cap">접수 번호</span>
            <strong className="lv-mono">{inquiryNo}</strong>
            <p>접수 내역 확인을 위해 번호를 보관해 주세요.</p>
          </section>
        )}
      </>,
    );

    return (
      <Localized>
        <div className="lv-container" id="lv-success">
          {successContent}
        </div>
      </Localized>
    );
  }

  return (
    <Localized>
      <div className="lv-container lv-req" id="lv-request">
        {side}
        <form className="lv-form" id="lv-form" noValidate onSubmit={submit}>
          <div className="lv-form-step">
            <span>01</span>
            <div>
              <b>사업 분야를 골라 주세요</b>
              <span className="lv-cap">선택에 따라 필요한 질문이 나타납니다.</span>
            </div>
          </div>
          <div className="lv-choice" role="radiogroup" aria-label="사업 분야">
            {AREAS.map(a => {
              const on = a.name === area;
              return (
                <button
                  key={a.name}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  className={on ? "is-on" : undefined}
                  onClick={() => setArea(a.name)}
                >
                  <b>{a.name}</b>
                  <small>{a.desc}</small>
                </button>
              );
            })}
          </div>

          <div className="lv-form-step">
            <span>02</span>
            <div>
              <b>상담 정보를 입력해 주세요</b>
              <span className="lv-cap">별표(*)는 필수 항목입니다.</span>
            </div>
          </div>
          <div className="lv-fields">
            <label className="lv-field is-full">
              <span>
                문의 유형 <b aria-hidden="true">*</b>
              </span>
              <select value={values.kind} onChange={set("kind")}>
                {KINDS.map(k => (
                  <option key={k} value={k}>{k}</option>
                ))}
              </select>
            </label>
            {values.kind === "샘플 테스트" && (
              <div className="lv-note is-full" style={{ gridColumn: "1/-1" }}>
                {sampleNote}
              </div>
            )}
            {REQUIRED.map(f => (
              <label key={f.key} className="lv-field">
                <span>
                  {f.label} <b aria-hidden="true">*</b>
                </span>
                <input
                  name={f.key}
                  type={f.type}
                  placeholder={f.placeholder}
                  value={values[f.key]}
                  onChange={set(f.key)}
                  aria-required="true"
                  {...invalid(f.key)}
                />
                <FieldError id={`err-${f.key}`} msg={errors[f.key]} />
              </label>
            ))}
            {/* 사업 분야별 추가 질문 */}
            {EXTRA_FIELDS[area].map(([name, placeholder]) => {
              const k = `${area}/${name}`;
              return (
                <label key={k} className="lv-field">
                  <span>{name}</span>
                  <input
                    type="text"
                    placeholder={placeholder}
                    value={extra[k] ?? ""}
                    onChange={e => setExtra(x => ({ ...x, [k]: e.target.value }))}
                  />
                </label>
              );
            })}
            <label className="lv-field is-full">
              <span>
                문의 내용 <b aria-hidden="true">*</b>
              </span>
              <textarea
                name="message"
                rows="5"
                placeholder="현재 공정과 원하시는 결과를 자유롭게 적어 주세요."
                value={values.message}
                onChange={set("message")}
                aria-required="true"
                {...invalid("message")}
              />
              <FieldError id="err-message" msg={errors.message} />
            </label>
            <label className="lv-field is-full">
              <span>
                첨부파일 <small>선택 · 현재 파일 업로드는 준비 중입니다</small>
              </span>
              <div className="lv-upload" aria-disabled="true" style={{ opacity: 0.65 }}>
                <Upload size={20} hidden />
                <span>도면·사진 파일 첨부는 추후 지원 예정입니다</span>
                <small>파일이 필요하면 이메일로 전달해 주세요</small>
                <input type="file" multiple disabled aria-label="첨부파일 선택 (준비 중)" />
              </div>
            </label>
          </div>
          <div className="lv-privacy" id="privacy">
            <table>
              <tbody>
                <tr>
                  <th>수집 항목</th>
                  <td>회사명, 담당자명, 이메일, 연락처, 문의 내용, 첨부파일</td>
                </tr>
                <tr>
                  <th>이용 목적</th>
                  <td>견적·상담 회신, 샘플 테스트 진행</td>
                </tr>
                <tr>
                  <th>보유 기간</th>
                  <td>상담 완료 후 [보유 기간 — 개인정보 처리방침 확정 후 기재]</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="lv-consent-wrap">
            <label className="lv-consent">
              <input
                name="consent"
                type="checkbox"
                checked={values.consent}
                onChange={set("consent")}
                aria-required="true"
                {...invalid("consent")}
              />
              <span>
                개인정보 수집·이용에 동의합니다 <b style={{ color: "var(--warn)" }}>*</b>
              </span>
            </label>
            <FieldError id="err-consent" msg={errors.consent} />
          </div>
          {submitError && (
            <p className="lv-err" role="alert" style={{ marginBottom: 12 }}>
              {submitError}
            </p>
          )}
          <div className="lv-form-actions">
            <Link className="lv-btn lv-btn--line " href="/">
              취소
            </Link>
            <button className="lv-btn lv-btn--dark" type="submit" disabled={submitting}>
              {submitting ? "접수 중…" : "상담 신청 보내기"}
              <ArrowRight size={16} />
            </button>
          </div>
        </form>
      </div>
    </Localized>
  );
}
