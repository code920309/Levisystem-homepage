import { ContentEditor } from "../../_components/ContentManager";
import { getResourceData, normalizeResourceId, resources } from "../../_lib/resources";

export default async function NewProjectPage({ searchParams }) {
  const [{ categories, items }, query] = await Promise.all([
    getResourceData("projects"),
    searchParams,
  ]);
  const editId = normalizeResourceId(query?.id);
  const initialItem = items.find(item => item.id === editId);
  return (
    <ContentEditor
      resource={resources.projects}
      categories={categories}
      initialItem={initialItem}
      editId={editId}
    />
  );
}
