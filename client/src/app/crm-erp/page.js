/* CRM + ERP 통합 운영 페이지 (/crm-erp)
   홈페이지 관리 페이지(/admin)는 그대로 유지하고, 사내 고객/영업(CRM)과 생산/자재/정산(ERP)을
   하나의 워크스페이스에서 다루기 위한 별도 엔트리 페이지입니다. */
import CrmErpShell from "@/components/crm-erp/CrmErpShell";
import { CRM_ERP_MODULES } from "@/config/crmErp";
import { getCrmErpSummary, getModuleRecords } from "@/data/crmErp";

export const metadata = {
  title: { absolute: "CRM / ERP 통합 관리 | 리바이시스템" },
  description:
    "리바이시스템 고객/영업(CRM) 및 수주/자재/발주/정산(ERP) 통합 운영 워크스페이스입니다.",
  robots: { index: false, follow: false },
};

export default async function CrmErpPage() {
  const dataModules = CRM_ERP_MODULES.filter(m => m.id !== "dashboard");
  const [summary, recordsEntries] = await Promise.all([
    getCrmErpSummary(),
    Promise.all(dataModules.map(async m => [m.id, await getModuleRecords(m.id)])),
  ]);
  const initialRecordsByModule = Object.fromEntries(recordsEntries);

  return (
    <CrmErpShell
      initialSummary={summary}
      initialRecordsByModule={initialRecordsByModule}
    />
  );
}
