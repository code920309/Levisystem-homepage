import MenuGuard from "../_components/MenuGuard";

/* 뉴스·자료 메뉴: 조회 권한(news view)이 없으면 안내 화면을 보여 줍니다. 목록·편집 화면 모두에 적용됩니다. */
export default function Layout({ children }) {
  return (
    <MenuGuard menu="news" label="뉴스·자료">
      {children}
    </MenuGuard>
  );
}
