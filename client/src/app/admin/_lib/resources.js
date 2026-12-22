/* 관리자 콘텐츠: 서버 API(/admin)의 값을 화면 필드에 맞춥니다. 서버 컴포넌트와 서버 액션에서만 부릅니다. */
import { getCaseCategories } from "@/data/cases";
import { getProductCategories } from "@/data/products";
import { getTechCategories } from "@/data/tech";
import { getPostTags } from "@/data/posts";
import { ApiError, apiRequest } from "@/lib/api";

/* categoryField·summaryField = 테이블마다 다른 API 필드 이름, hasDate = 게시일 칸이 있는지 */
export const resources = {
  products: {
    slug: "products",
    label: "주요제품",
    singular: "제품",
    description: "제품 정보와 공개 상태를 관리합니다.",
    categoryField: "category",
    summaryField: "summary",
    summaryLabel: "요약",
    hasDate: true,
  },
  projects: {
    slug: "projects",
    label: "적용사례",
    singular: "적용사례",
    description: "적용사례를 작성하고 공개 상태를 관리합니다.",
    categoryField: "category",
    summaryField: "result",
    summaryLabel: "적용 결과",
    hasDate: false,
  },
  technology: {
    slug: "technology",
    label: "최신기술",
    singular: "기술 콘텐츠",
    description: "최신기술 콘텐츠와 공개 상태를 관리합니다.",
    categoryField: "category",
    summaryField: "summary",
    summaryLabel: "요약",
    hasDate: true,
  },
  news: {
    slug: "news",
    label: "뉴스·자료",
    singular: "뉴스·자료",
    description: "뉴스와 자료 콘텐츠 및 공개 상태를 관리합니다.",
    categoryField: "tag",
    summaryField: "summary",
    summaryLabel: "요약",
    hasDate: true,
  },
};

const categorySources = {
  products: getProductCategories,
  projects: getCaseCategories,
  technology: getTechCategories,
  news: getPostTags,
};

export const STATUS_LABELS = { PUBLISHED: "공개", DRAFT: "임시저장", ARCHIVED: "보관" };

function toItem(resource, row) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row[resource.categoryField],
    status: STATUS_LABELS[row.status],
    date: row.publishedAt?.slice(0, 10).replaceAll("-", ".") ?? "",
    thumbnail: row.thumbnailUrl ?? "",
    summary: row[resource.summaryField] ?? "",
    lead: row.lead ?? "",
  };
}

export async function getResourceCategories(slug) {
  return categorySources[slug]();
}

export async function getResourceData(slug) {
  const [page, categories] = await Promise.all([
    apiRequest(`/admin/${slug}?size=200`),
    getResourceCategories(slug),
  ]);
  return { categories, items: page.items.map(row => toItem(resources[slug], row)) };
}

/** 글 하나(본문 포함). 없으면 null */
export async function getResourceItem(slug, id) {
  if (!/^\d+$/.test(id)) return null;
  try {
    const row = await apiRequest(`/admin/${slug}/${id}`);
    return { ...toItem(resources[slug], row), body: row.body };
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}
