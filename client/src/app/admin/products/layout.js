import MenuGuard from "../_components/MenuGuard";

/* 주요제품 메뉴: 조회 권한(products view)이 없으면 안내 화면을 보여 줍니다. 목록·편집 화면 모두에 적용됩니다. */
export default function Layout({ children }) {
  return (
    <MenuGuard menu="products" label="주요제품">
      {children}
    </MenuGuard>
  );
}
