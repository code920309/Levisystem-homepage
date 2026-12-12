/* CRM + ERP 뷰 레지스트리 */
import OverviewView from "./OverviewView";
import ProjectHubView from "./ProjectHubView";
import ModuleView from "./ModuleView";

export function renderCrmErpView({ activeId, moduleConfig, summary, records, onNavigate }) {
  if (activeId === "dashboard") {
    return <OverviewView summary={summary} onNavigate={onNavigate} />;
  }
  if (activeId === "projects") {
    return (
      <ProjectHubView
        moduleConfig={moduleConfig}
        records={records}
        onNavigate={onNavigate}
      />
    );
  }
  return (
    <ModuleView
      moduleConfig={moduleConfig}
      records={records}
      onNavigate={onNavigate}
    />
  );
}
