/* CRM + ERP 통합 운영 페이지 (/crm-erp)
   홈페이지 관리 페이지(/admin)는 그대로 유지하고, 사내 고객/영업(CRM)과 생산/자재/정산(ERP)을
   하나의 워크스페이스에서 다루기 위한 별도 엔트리 페이지입니다. */
import CrmErpShell from "@/components/crm-erp/CrmErpShell";
import WorkspaceForbidden from "@/components/WorkspaceForbidden";
import { can, requireWorkspace, WORKSPACES } from "@/lib/auth";
import { CRM_ERP_MODULES } from "@/config/crmErp";
import { getCrmErpSummary, getModuleRecords } from "@/data/crmErp";

export const metadata = {
  title: { absolute: "CRM / ERP 통합 관리 | 리바이시스템" },
  description:
    "리바이시스템 고객/영업(CRM) 및 수주/자재/발주/정산(ERP) 통합 운영 워크스페이스입니다.",
  robots: { index: false, follow: false },
};

export default async function CrmErpPage() {
  // 로그인하지 않았거나 만료되면 로그인 화면으로, CRM/ERP 역할이 없으면 권한 안내를 보여 줍니다.
  const { user, allowed } = await requireWorkspace(WORKSPACES.CRM_ERP);
  if (!allowed) return <WorkspaceForbidden workspaceLabel="CRM/ERP 통합 운영" />;

  // 조회 권한이 있는 모듈만 메뉴에 보이고 데이터도 그 모듈만 읽습니다(권한 없는 모듈은 Spring 이 403 으로 막음).
  const allowedModules = CRM_ERP_MODULES.map(m => m.id).filter(id => can(user, WORKSPACES.CRM_ERP, id, "view"));
  const dataModules = CRM_ERP_MODULES.filter(m => m.id !== "dashboard" && allowedModules.includes(m.id));
  const [summary, recordsEntries] = await Promise.all([
    getCrmErpSummary(),
    Promise.all(dataModules.map(async m => [m.id, await getModuleRecords(m.id)])),
  ]);
  const initialRecordsByModule = Object.fromEntries(recordsEntries);

  return (
    <CrmErpShell
      initialSummary={summary}
      initialRecordsByModule={initialRecordsByModule}
      allowedModules={allowedModules}
      userName={user.displayName}
      roleNames={user.roles?.map(role => role.roleName).join(", ")}
    />
  );
}
