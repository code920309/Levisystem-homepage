import { apiRequest } from "@/lib/api";
import RolesManager from "./RolesManager";

export default async function RolesPage() {
  const rolesPage = await apiRequest("/admin/roles?size=200");
  const roles = rolesPage?.items ?? [];
  const entries = await Promise.all(
    roles.map(async role => [role.id, await apiRequest(`/admin/roles/${role.id}/permissions`)])
  );
  const permissionsByRole = Object.fromEntries(entries);
  return <RolesManager roles={roles} permissionsByRole={permissionsByRole} />;
}
