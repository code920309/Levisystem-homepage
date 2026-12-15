import { ContentManager } from "../_components/ContentManager";
import { getResourceData, resources } from "../_lib/resources";

export default async function TechnologyAdminPage() {
  const { categories, items } = await getResourceData("technology");
  return <ContentManager resource={resources.technology} categories={categories} items={items} />;
}
