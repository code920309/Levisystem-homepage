import { apiRequest } from "@/lib/api";
import UsersManager from "./UsersManager";

export default async function UsersPage() {
  const [usersPage, rolesPage] = await Promise.all([
    apiRequest("/admin/users?size=200"),
    apiRequest("/admin/roles?size=200"),
  ]);
  const users = usersPage?.items ?? [];
  const roles = rolesPage?.items ?? [];
  const roleEntries = await Promise.all(
    users.map(async user => [user.id, await apiRequest(`/admin/users/${user.id}/roles`)])
  );
  const rolesByUser = Object.fromEntries(roleEntries);
  return <UsersManager users={users} roles={roles} rolesByUser={rolesByUser} />;
}
