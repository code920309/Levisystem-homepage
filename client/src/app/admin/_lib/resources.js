import { getCases, getCaseCategories } from "@/data/cases";
import { getProducts, getProductCategories } from "@/data/products";
import { getTechArticles, getTechCategories } from "@/data/tech";
import { getPosts, getPostTags } from "@/data/posts";

export const resources = {
  products: {
    slug: "products",
    label: "주요제품",
    singular: "제품",
    description: "제품 정보와 공개 상태를 관리합니다.",
  },
  projects: {
    slug: "projects",
    label: "적용사례",
    singular: "적용사례",
    description: "적용사례를 작성하고 공개 상태를 관리합니다.",
  },
  technology: {
    slug: "technology",
    label: "최신기술",
    singular: "기술 콘텐츠",
    description: "최신기술 콘텐츠와 공개 상태를 관리합니다.",
  },
  news: {
    slug: "news",
    label: "뉴스·자료",
    singular: "뉴스·자료",
    description: "뉴스와 자료 콘텐츠 및 공개 상태를 관리합니다.",
  },
};

export function normalizeResourceId(id, items = []) {
  if (typeof id === "string" && /^\d+$/.test(id)) {
    const numericId = Number(id);
    if (Number.isSafeInteger(numericId)) return numericId;
  }
  return items.find(item => item.legacyId === id)?.id ?? id;
}

const dataSources = {
  products: { getItems: getProducts, getCategories: getProductCategories },
  projects: { getItems: getCases, getCategories: getCaseCategories },
  technology: { getItems: getTechArticles, getCategories: getTechCategories },
  news: { getItems: getPosts, getCategories: getPostTags },
};

const resourceIdOffsets = {
  products: 1000,
  projects: 2000,
  technology: 3000,
  news: 4000,
};

export async function getResourceData(slug) {
  const resource = resources[slug];
  const source = dataSources[slug];
  if (!resource || !source) throw new Error(`Unknown admin resource: ${slug}`);

  const [items, categories] = await Promise.all([
    source.getItems(),
    source.getCategories(),
  ]);
  return {
    categories,
    items: items.map((item, index) => ({
      id: resourceIdOffsets[slug] + index + 1,
      legacyId: item.id,
      title: item.title,
      category: item.cat,
      date: item.date,
      summary: item.sum ?? item.result ?? item.lead ?? "",
      thumbnail: item.thumb ?? "",
      status: "공개",
    })),
  };
}
