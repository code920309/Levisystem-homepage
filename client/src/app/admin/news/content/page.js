import { notFound } from "next/navigation";
import { ContentEditor } from "../../_components/ContentManager";
import { getResourceCategories, getResourceItem, getTodayDate, resources } from "../../_lib/resources";

export default async function NewsContentPage({ searchParams }) {
  const { id } = await searchParams;
  const [categories, item] = await Promise.all([
    getResourceCategories("news"),
    id ? getResourceItem("news", id) : null,
  ]);
  if (id && !item) notFound();
  return <ContentEditor key={id} resource={resources.news} categories={categories} item={item} today={getTodayDate()} />;
}
