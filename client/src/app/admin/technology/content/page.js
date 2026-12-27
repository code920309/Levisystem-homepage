import { notFound } from "next/navigation";
import { ContentEditor } from "../../_components/ContentManager";
import { getResourceCategories, getResourceItem, getTodayDate, resources } from "../../_lib/resources";

export default async function TechnologyContentPage({ searchParams }) {
  const { id } = await searchParams;
  const [categories, item] = await Promise.all([
    getResourceCategories("technology"),
    id ? getResourceItem("technology", id) : null,
  ]);
  if (id && !item) notFound();
  return <ContentEditor key={id} resource={resources.technology} categories={categories} item={item} today={getTodayDate()} />;
}
