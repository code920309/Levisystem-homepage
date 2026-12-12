"use client";

/* 경영 대시보드 뷰:
   - CRM/ERP 핵심 지표 요약
   - 17단계 표준 업무 프로세스 파이프라인 (클릭 시 해당 모듈로 이동)
   - 3단계 확장 및 홈페이지(/request, /admin) 연계 상태 */
import { PROJECT_STAGES } from "@/config/crmErp";
import {
  ArrowRight,
  CheckSquare,
  ClipboardList,
  Package,
  Receipt,
  TrendingUp,
} from "@/components/icons";

export default function OverviewView({ summary, onNavigate }) {
  const crm = summary?.crm || {};
  const erp = summary?.erp || {};
  const integrations = summary?.integrations || [];

  return (
    <>
      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <span>CRM - 상담/사양 검토</span>
            <TrendingUp size={18} />
          </div>
          <strong>{crm.activeInquiries ?? 0}</strong>
          <small>{`사양/제작성 검토 대기 ${crm.specReviewPending ?? 0}건`}</small>
        </div>
        <div className="stat-card">
          <div>
            <span>ERP - 진행 프로젝트(수주)</span>
            <Package size={18} />
          </div>
          <strong>{erp.activeProjects ?? 0}</strong>
          <small>{`활성 계약/PO ${crm.activeContracts ?? 0}건`}</small>
        </div>
        <div className="stat-card">
          <div>
            <span>조달/품질 - 미입고/검수 대기</span>
            <CheckSquare size={18} />
          </div>
          <strong>{(erp.pendingInbounds ?? 0) + (erp.qcOrDeliveryPending ?? 0)}</strong>
          <small>{`미입고 ${erp.pendingInbounds ?? 0}건 / 검수-납품 ${erp.qcOrDeliveryPending ?? 0}건`}</small>
        </div>
        <div className="stat-card">
          <div>
            <span>정산 - 미수금/분할수금</span>
            <Receipt size={18} />
          </div>
          <strong>{erp.unpaidReceivables ?? 0}</strong>
          <small>계약금/중도금/잔금 기준</small>
        </div>
      </div>

      <section className="admin-panel" style={{ marginBottom: 15 }}>
        <div className="panel-heading">
          <div>
            <h2>17단계 표준 업무 프로세스 (ETO/MTO 프로젝트 흐름)</h2>
            <p>각 단계를 선택하면 연결된 관리 모듈로 바로 이동합니다.</p>
          </div>
          <button type="button" className="btn primary" onClick={() => onNavigate("projects")}>
            프로젝트 허브 열기
            <ArrowRight size={14} />
          </button>
        </div>
        <div className="crm-stage-grid">
          {PROJECT_STAGES.map(stage => (
            <button
              key={stage.code}
              type="button"
              className="crm-stage-btn"
              onClick={() => onNavigate(stage.moduleId)}
            >
              <small>{`${stage.code} / ${stage.phase}`}</small>
              <b>{stage.label}</b>
            </button>
          ))}
        </div>
      </section>

      <div className="dashboard-grid">
        <section className="admin-panel">
          <div className="panel-heading">
            <div>
              <h2>핵심 연동 및 단계별 확장 구조</h2>
              <p>1단계 핵심 공정부터 3단계 외부 API 연동까지 순차 확장합니다.</p>
            </div>
          </div>
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>대상</th>
                  <th>단계</th>
                  <th>상태</th>
                  <th>설명</th>
                </tr>
              </thead>
              <tbody>
                {integrations.map(item => (
                  <tr key={item.name}>
                    <td>
                      <b>{item.name}</b>
                    </td>
                    <td>{item.phase}</td>
                    <td>
                      <span className="badge progress">{item.status}</span>
                    </td>
                    <td>{item.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="admin-panel">
          <div className="panel-heading">
            <div>
              <h2>빠른 이동</h2>
              <p>주요 업무 허브로 바로 이동합니다.</p>
            </div>
          </div>
          <div className="draft-row">
            <div className="draft-icon">
              <ClipboardList size={16} />
            </div>
            <div>
              <b>상담/사양 검토 인박스</b>
              <small>홈페이지(/request) 및 전화/이메일 문의 접수</small>
            </div>
            <button type="button" className="link-button" onClick={() => onNavigate("inquiries")}>
              열기
            </button>
          </div>
          <div className="draft-row">
            <div className="draft-icon">
              <Package size={16} />
            </div>
            <div>
              <b>프로젝트 통합 상세 허브</b>
              <small>사양/도면/BOM/발주/제작/검수/수금 통합 조회</small>
            </div>
            <button type="button" className="link-button" onClick={() => onNavigate("projects")}>
              열기
            </button>
          </div>
          <div className="draft-row">
            <div className="draft-icon">
              <Receipt size={16} />
            </div>
            <div>
              <b>권한/외부연동 설정</b>
              <small>채번 규칙, 홈택스/은행/CTI 연동 설정</small>
            </div>
            <button type="button" className="link-button" onClick={() => onNavigate("system")}>
              열기
            </button>
          </div>
        </section>
      </div>
    </>
  );
}
