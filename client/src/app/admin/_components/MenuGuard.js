/* CMS 메뉴 권한 확인 (서버 컴포넌트). 메뉴 폴더의 layout.js 가 감쌉니다.

   조회(view) 권한이 없는 메뉴를 열면, API 를 부르기 전에 "권한 없음" 안내를 보여 줍니다.
   이 확인이 없으면 Spring 이 403 으로 거절한 뒤 "데이터를 불러오지 못했습니다(API 서버 확인)"라는
   엉뚱한 오류 화면이 나옵니다. 실제로 막는 것은 Spring 이고, 이것은 안내를 정확하게 하려는 확인입니다. */
import Link from "next/link";
import { can, getCurrentUser, WORKSPACES } from "@/lib/auth";

/**
 * @param {string} menu 메뉴 키 (Spring MenuKeys 와 같음. 예: products, activity-logs)
 * @param {string} label 화면에 보여 줄 메뉴 이름
 */
export default async function MenuGuard({ menu, label, children }) {
  // 레이아웃(/admin/layout.js)이 이미 로그인을 확인했고, 같은 요청 안에서는 캐시된 결과를 씁니다.
  const user = await getCurrentUser();
  if (can(user, WORKSPACES.CMS, menu, "view")) return children;

  return (
    <div role="alert" style={{ padding: "80px 20px", textAlign: "center" }}>
      <h1 style={{ fontSize: 20 }}>이 메뉴를 볼 권한이 없습니다</h1>
      <p style={{ margin: "10px 0 20px" }}>
        {label} 메뉴의 조회 권한이 없습니다. 필요하면 최고 관리자에게 권한을 요청해 주세요.
      </p>
      <Link className="btn" href="/admin/dashboard">
        대시보드로
      </Link>
    </div>
  );
}
