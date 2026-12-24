import Link from "next/link";
import { can, getCurrentUser, WORKSPACES } from "@/lib/auth";
import { AdminSection } from "../_components/ContentManager";

/* [이름, 주소, 설명, 메뉴 권한 키] */
const links = [
  ["주요제품", "/admin/products", "제품 정보와 분류를 관리합니다.", "products"],
  ["적용사례", "/admin/projects", "고객 적용 사례를 관리합니다.", "projects"],
  ["최신기술", "/admin/technology", "기술 콘텐츠 및 자료를 관리합니다.", "technology"],
  ["뉴스·자료", "/admin/news", "뉴스, 언론보도, 영상을 관리합니다.", "news"],
];

export default async function DashboardPage() {
  // 조회 권한이 있는 메뉴의 카드만 보여 줍니다(레이아웃과 같은 요청이라 /auth/me 를 다시 부르지 않음).
  const user = await getCurrentUser();
  const visibleLinks = links.filter(([, , , menu]) => can(user, WORKSPACES.CMS, menu, "view"));
  return (
    <AdminSection title="대시보드" description="웹사이트 콘텐츠 관리 현황을 확인하세요.">
      <div className="admin-resource-grid">
        {visibleLinks.map(([label, href, description]) => (
          <Link className="admin-panel admin-resource-card" href={href} key={href}>
            <span>{label}</span>
            <p>{description}</p>
            <b>콘텐츠 관리 보기 →</b>
          </Link>
        ))}
      </div>
      <section className="admin-panel admin-data-note">
        콘텐츠를 저장하면 서버 DB에 저장되고, 상태가 “공개”인 글은 사용자 페이지에 바로 반영됩니다.
      </section>
    </AdminSection>
  );
}
