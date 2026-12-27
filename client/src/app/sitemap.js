import { getAboutSections } from "@/data/company";
import { getCases } from "@/data/cases";
import { getPosts } from "@/data/posts";
import { getProducts } from "@/data/products";
import { getTechArticles } from "@/data/tech";
import { SITE_URL } from "@/lib/seo";

export const revalidate = 3600;

const staticPages = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/about", changeFrequency: "monthly", priority: 0.8 },
  { path: "/products", changeFrequency: "weekly", priority: 0.9 },
  { path: "/projects", changeFrequency: "weekly", priority: 0.8 },
  { path: "/technology", changeFrequency: "weekly", priority: 0.8 },
  { path: "/news", changeFrequency: "weekly", priority: 0.7 },
  { path: "/request", changeFrequency: "monthly", priority: 0.8 },
];

function sitemapEntry(path, metadata = {}) {
  return { url: new URL(path, SITE_URL).toString(), ...metadata };
}

function detailEntries(section, items) {
  return items.map(item => sitemapEntry(
    `/${section}/${encodeURIComponent(item.id)}`,
    { changeFrequency: "monthly", priority: 0.6 },
  ));
}

export default async function sitemap() {
  const [products, projects, technology, news, about] = await Promise.all([
    getProducts(),
    getCases(),
    getTechArticles(),
    getPosts(),
    getAboutSections(),
  ]);

  return [
    ...staticPages.map(({ path, ...metadata }) => sitemapEntry(path, metadata)),
    ...detailEntries("products", products),
    ...detailEntries("projects", projects),
    ...detailEntries("technology", technology),
    ...detailEntries("news", news),
    ...detailEntries("about", about),
  ];
}
