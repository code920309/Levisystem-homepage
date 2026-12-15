import { ContentManager } from "../_components/ContentManager";
import { getResourceData, resources } from "../_lib/resources";

export default async function ProductsAdminPage() {
  const { categories, items } = await getResourceData("products");
  return <ContentManager resource={resources.products} categories={categories} items={items} />;
}
