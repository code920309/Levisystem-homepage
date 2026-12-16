import { ContentManager } from "../_components/ContentManager";
import { getResourceData, resources } from "../_lib/resources";

export default async function ProjectsAdminPage() {
  const { categories, items } = await getResourceData("projects");
  return <ContentManager resource={resources.projects} categories={categories} items={items} />;
}
