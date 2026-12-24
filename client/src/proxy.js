/* Next.js 16 Proxy (예전 이름 middleware): 관리자 화면을 그리기 전에 로그인 쿠키가 있는지 확인합니다.

   여기서는 쿠키가 "있는지"만 봅니다(낙관적 확인). 쿠키가 진짜인지, 만료됐는지, 메뉴 권한이 있는지는 확인하지 않습니다.
   Proxy 는 모든 대상 요청(미리 불러오기 포함)마다 실행되므로 DB·API 조회를 하지 않는 것이 Next.js 권장 방식이고,
   Proxy 만으로 막으면 설정 실수 하나로 전부 열릴 수 있기 때문입니다.
   실제 확인은 1) 관리자 레이아웃·페이지(src/lib/auth.js) 2) 서버 액션 3) Spring 서버가 요청마다 합니다. */
import { NextResponse } from "next/server";
import { PATH_HEADER, SESSION_COOKIE } from "@/lib/sessionCookie";

/**
 * @param {import("next/server").NextRequest} request
 * @returns 쿠키가 없으면 로그인 화면으로 보내고, 있으면 원래 주소를 헤더에 담아 계속 진행합니다
 */
export function proxy(request) {
  const { pathname, search } = request.nextUrl;

  if (!request.cookies.get(SESSION_COOKIE)?.value) {
    const login = new URL("/admin-login", request.url);
    login.searchParams.set("next", pathname + search);
    return NextResponse.redirect(login);
  }

  // 서버 코드가 "로그인 후 돌아갈 주소"를 알 수 있게 원래 주소를 요청 헤더로 넘깁니다.
  // 브라우저가 같은 이름의 헤더를 보내도 여기서 덮어씁니다.
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(PATH_HEADER, pathname + search);
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  // /admin-login 은 대상이 아닙니다('/admin/:path*' 는 /admin 과 /admin/... 만 맞음).
  matcher: ["/admin", "/admin/:path*", "/crm-erp", "/crm-erp/:path*"],
};
