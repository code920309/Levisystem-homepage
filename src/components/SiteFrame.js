/* 공개 사이트의 바깥 틀 (원본: 각 HTML 의 <div class="lv-site"> + 헤더 + <main> + 푸터)
   (site)/layout.js 와 app/not-found.js 가 같이 씁니다.
   헤더는 브라우저에서 동작하는 클라이언트 컴포넌트라 데이터를 직접 읽지 않고, 여기서 읽어 넘깁니다. */
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getCompany } from "@/data/company";
import { getNavigation } from "@/data/navigation";

export default async function SiteFrame({ children }) {
  const [company, nav] = await Promise.all([getCompany(), getNavigation()]);
  return (
    <div className="lv-site">
      <Header company={company} nav={nav} />
      <main>{children}</main>
      <Footer />
    </div>
  );
}
