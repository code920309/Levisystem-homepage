import MenuGuard from "../_components/MenuGuard";

/* 관리자 계정 메뉴: 조회 권한(users view)이 없으면 안내 화면을 보여 줍니다. */
export default function Layout({ children }) {
  return (
    <MenuGuard menu="users" label="관리자 계정">
      {children}
    </MenuGuard>
  );
}
