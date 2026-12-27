import { notFound } from "next/navigation";
import { ContentEditor } from "../../_components/ContentManager";
import { getResourceCategories, getResourceItem, getTodayDate, resources } from "../../_lib/resources";

export default async function ProductContentPage({ searchParams }) {
  const { id } = await searchParams;
  const [categories, item] = await Promise.all([
    getResourceCategories("products"),
    id ? getResourceItem("products", id) : null,
  ]);
  if (id && !item) notFound();
  return <ContentEditor key={id} resource={resources.products} categories={categories} item={item} today={getTodayDate()} />;
}
