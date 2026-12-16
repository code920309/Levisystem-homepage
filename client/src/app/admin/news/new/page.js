import { ContentEditor } from "../../_components/ContentManager";
import { getResourceData, normalizeResourceId, resources } from "../../_lib/resources";

export default async function NewNewsPage({ searchParams }) {
  const [{ categories, items }, query] = await Promise.all([
    getResourceData("news"),
    searchParams,
  ]);
  const editId = normalizeResourceId(query?.id, items);
  const initialItem = items.find(item => item.id === editId);
  return (
    <ContentEditor
      resource={resources.news}
      categories={categories}
      items={items}
      initialItem={initialItem}
      editId={editId}
    />
  );
}
