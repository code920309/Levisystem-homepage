import { ContentManager } from "../_components/ContentManager";
import { getResourceData, resources } from "../_lib/resources";

export default async function NewsAdminPage() {
  const { categories, items } = await getResourceData("news");
  return <ContentManager resource={resources.news} categories={categories} items={items} />;
}
