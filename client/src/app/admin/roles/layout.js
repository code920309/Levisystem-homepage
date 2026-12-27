import MenuGuard from "../_components/MenuGuard";

/* 역할·권한 메뉴: 조회 권한(roles view)이 없으면 안내 화면을 보여 줍니다. */
export default function Layout({ children }) {
  return (
    <MenuGuard menu="roles" label="역할·권한">
      {children}
    </MenuGuard>
  );
}
