export const SITE_URL = new URL(
  process.env.NEXT_PUBLIC_SITE_URL || "https://levisystem.com",
).origin;

export const DEFAULT_OG_IMAGE = "/images/hero-chamber.jpg";

const BRAND_NAME = "리바이시스템";
const DEFAULT_DESCRIPTION =
  "대기압·진공 플라즈마 표면처리 설비와 바이오·생산자동화 설비를 설계·제작하는 리바이시스템입니다.";

function normalizeDescription(value) {
  const text = String(value || DEFAULT_DESCRIPTION).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  const characters = Array.from(text);
  return characters.length > 160 ? `${characters.slice(0, 157).join("")}...` : text;
}

export function createPageMetadata({ title, description, path, image, type = "website" }) {
  const pageTitle = typeof title === "string" ? title : title?.absolute ?? title?.default ?? BRAND_NAME;
  const pageDescription = normalizeDescription(description);
  const pageImage = image || DEFAULT_OG_IMAGE;

  return {
    title,
    description: pageDescription,
    alternates: { canonical: path },
    openGraph: {
      type,
      locale: "ko_KR",
      siteName: BRAND_NAME,
      title: pageTitle,
      description: pageDescription,
      url: path,
      images: [{ url: pageImage, alt: pageTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description: pageDescription,
      images: [pageImage],
    },
  };
}

export function createOrganizationStructuredData(company) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: company.name,
    alternateName: company.nameEn,
    url: SITE_URL,
    email: company.email,
    telephone: company.tel,
    address: {
      "@type": "PostalAddress",
      streetAddress: company.address,
      addressCountry: "KR",
    },
    sameAs: [company.youtube, company.blog].filter(Boolean),
  };
}
