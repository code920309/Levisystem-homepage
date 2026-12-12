/* 견적·상담 신청 (원본: kkk/request.html 의 <main> 안쪽)
   전화·이메일·샘플 발송 주소는 getCompany() 로 읽습니다.
   이 페이지는 서버 컴포넌트입니다. 왼쪽 안내와 접수 완료 화면을 여기서 그려 넘기고,
   선택·입력·필수 칸 검사·완료 화면 전환은 RequestForm('use client') 이 맡습니다. */
import Link from "next/link";
import RequestForm from "@/components/RequestForm";
import { getCompany } from "@/data/company";

export const metadata = {
  title: "견적·상담 신청",
  description:
    "사업 분야와 소재·처리 폭·라인 속도 같은 공정 조건을 남겨 주시면 담당 엔지니어가 검토한 뒤 연락드립니다. 샘플 테스트도 신청할 수 있습니다.",
};

export default async function RequestPage() {
  const company = await getCompany();

  /* 상담 신청 화면 왼쪽 (원본: request.tsx 의 RequestPage) */
  const side = (
    <aside className="lv-req-side">
      <span className="lv-eyebrow">Contact · Inquiry</span>
      <h1 data-en="Let’s discuss your process.">공정 과제를 들려주세요</h1>
      <p className="lv-p">
        기성품이 아닌 맞춤 제작 설비라 상담이 먼저입니다. 소재와 공정 조건을 남겨 주시면 담당
        엔지니어가 검토한 뒤 연락드립니다.
      </p>
      <ol className="lv-req-steps">
        <li>사업 분야와 문의 유형 선택</li>
        <li>소재·처리 폭·라인 속도 등 공정 정보 입력</li>
        <li>엔지니어 검토 후 연락 (필요하면 샘플 테스트)</li>
      </ol>
      <div className="lv-contact-box">
        <div>
          <svg
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#1F5E99"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="lucide lucide-phone"
          >
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
          </svg>
          <span className="lv-mono">{company.tel}</span>
        </div>
        <div>
          <svg
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#1F5E99"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="lucide lucide-mail"
          >
            <rect width="20" height="16" x="2" y="4" rx="2" />
            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
          </svg>
          <span className="lv-mono">{company.email}</span>
        </div>
        <div>
          <svg
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#1F5E99"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="lucide lucide-lock-keyhole"
          >
            <circle cx="12" cy="16" r="1" />
            <rect x="3" y="10" width="18" height="12" rx="2" />
            <path d="M7 10V7a5 5 0 0 1 10 0v3" />
          </svg>
          <span className="lv-cap">입력하신 정보는 상담 목적 외에는 쓰지 않습니다.</span>
        </div>
      </div>
    </aside>
  );

  /* 접수 완료 화면 (원본: request.tsx 의 SuccessPage) */
  const done = (
    <div className="lv-success">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="44"
        height="44"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#1F5E99"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="lucide lucide-circle-check"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="m9 12 2 2 4-4" />
      </svg>
      <span className="lv-eyebrow">Inquiry received</span>
      <h1>상담 신청이 접수되었습니다</h1>
      <p className="lv-p">
        {`담당 엔지니어가 내용을 확인한 뒤 연락드리겠습니다. 급한 문의는 ${company.tel}로 전화 주세요.`}
      </p>
      <div className="lv-pane" style={{ flexDirection: "row", gap: "16px" }}>
        <span className="lv-cap">접수 번호</span>
        <span className="lv-mono">[서버 연결 후 자동 발급]</span>
      </div>
      <Link href="/" className="lv-btn lv-btn--dark ">
        홈으로 돌아가기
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
          className="lucide lucide-arrow-right"
        >
          <path d="M5 12h14" />
          <path d="m12 5 7 7-7 7" />
        </svg>
      </Link>
    </div>
  );

  return (
    <RequestForm
      side={side}
      done={done}
      sampleNote={`샘플은 ${company.address} (${company.name})로 보내 주세요. 처리 후 접촉각 측정 결과를 보내드립니다.`}
    />
  );
}
