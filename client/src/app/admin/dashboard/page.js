import Link from "next/link";
import { AdminSection } from "../_components/ContentManager";

const links = [
  ["주요제품", "/admin/products", "제품 정보와 분류를 관리합니다."],
  ["적용사례", "/admin/projects", "고객 적용 사례를 관리합니다."],
  ["최신기술", "/admin/technology", "기술 콘텐츠 및 자료를 관리합니다."],
  ["뉴스·자료", "/admin/news", "뉴스, 언론보도, 영상을 관리합니다."],
];

export default function DashboardPage() {
  return (
    <AdminSection title="대시보드" description="웹사이트 콘텐츠 관리 현황을 확인하세요.">
      <div className="admin-resource-grid">
        {links.map(([label, href, description]) => (
          <Link className="admin-panel admin-resource-card" href={href} key={href}>
            <span>{label}</span>
            <p>{description}</p>
            <b>콘텐츠 관리 보기 →</b>
          </Link>
        ))}
      </div>
      <section className="admin-panel admin-data-note">
        새로 등록하거나 수정한 콘텐츠는 현재 브라우저에 저장됩니다. 서버 저장 및 사용자 페이지 반영은 백엔드 연동이 필요합니다.
      </section>
    </AdminSection>
  );
}
