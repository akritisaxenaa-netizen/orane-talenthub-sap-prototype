import React, { useMemo } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  Candidate,
  HiringTrack,
  JobRequisition,
  PipelineStage,
} from '../types/recruitment';
import { DrawerTab } from './CandidateDetailDrawer';
import { StageIndicator } from './StageIndicator';
import { PipelineWorkflowTracker } from './WorkflowTracker';

interface OverviewDashboardProps {
  candidates: Candidate[];
  requisitions: JobRequisition[];
  trackFilter: 'All' | HiringTrack;
  onTrackFilterChange: (track: 'All' | HiringTrack) => void;
  onSelectStageToCandidates: (stage: PipelineStage) => void;
  onOpenCandidateDrawer: (candidateId: string, tab: DrawerTab) => void;
  onNavigateRequisitions: () => void;
  onNavigateReports: () => void;
  onResetDemoData: () => void;
}

export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({
  candidates,
  requisitions,
  trackFilter,
  onTrackFilterChange,
  onSelectStageToCandidates,
  onOpenCandidateDrawer,
  onNavigateRequisitions,
  onNavigateReports,
  onResetDemoData,
}) => {
  const scopedCandidates = useMemo(
    () =>
      trackFilter === 'All'
        ? candidates
        : candidates.filter((c) => c.hiringTrack === trackFilter),
    [candidates, trackFilter]
  );

  const scopedRequisitions = useMemo(
    () =>
      trackFilter === 'All'
        ? requisitions
        : requisitions.filter((r) => r.hiringTrack === trackFilter),
    [requisitions, trackFilter]
  );

  const openReqs = scopedRequisitions.filter((r) => r.status === 'Open');
  const totalOpenPositions = openReqs.reduce(
    (sum, r) => sum + r.positionsOpen,
    0
  );

  const hiredCount = scopedCandidates.filter((c) => c.stage === 'Hired').length;
  const offeredOrHired = scopedCandidates.filter(
    (c) => c.stage === 'Offered' || c.stage === 'Hired'
  ).length;
  const offerAcceptanceRate =
    offeredOrHired > 0 ? Math.round((hiredCount / offeredOrHired) * 100) : 0;

  const avgDaysToHire = useMemo(() => {
    const sample = scopedCandidates.filter(
      (c) => c.stage === 'Hired' || c.stage === 'Offered'
    );
    const list = sample.length > 0 ? sample : scopedCandidates;
    if (list.length === 0) return 0;
    return Math.round(
      list.reduce((sum, c) => sum + c.daysInPipeline, 0) / list.length
    );
  }, [scopedCandidates]);

  const campusCount = scopedCandidates.filter(
    (c) => c.hiringTrack === 'Campus'
  ).length;
  const lateralCount = scopedCandidates.filter(
    (c) => c.hiringTrack === 'Lateral'
  ).length;

  // Priority action items across stages
  const actionQueue = useMemo(() => {
    return scopedCandidates
      .map((c) => {
        if (c.stage === 'Applied') {
          return {
            candidate: c,
            actionLabel: 'Screen Resume',
            tab: 'screening' as DrawerTab,
            detail: 'Awaiting initial score & eligibility check',
            priority: 1,
          };
        }
        if (
          c.stage === 'Interviewed' &&
          c.interviews.some((i) => i.status === 'Scheduled')
        ) {
          return {
            candidate: c,
            actionLabel: 'Enter Feedback',
            tab: 'interviews' as DrawerTab,
            detail: 'Scheduled interview round awaiting evaluation',
            priority: 2,
          };
        }
        if (
          c.stage === 'Offered' &&
          c.offer &&
          c.offer.approvalStatus !== 'Issued'
        ) {
          return {
            candidate: c,
            actionLabel: 'Approve Offer',
            tab: 'offer' as DrawerTab,
            detail: `Offer ${c.offer.approvalStatus} · ₹${c.offer.ctcLpa} LPA`,
            priority: 3,
          };
        }
        if (c.stage === 'Screened') {
          return {
            candidate: c,
            actionLabel: 'Schedule Panel',
            tab: 'interviews' as DrawerTab,
            detail: `Scored ${c.screening?.resumeScore ?? 80}/100 · Ready for Round 1`,
            priority: 4,
          };
        }
        if (c.stage === 'Hired' && !c.onboarding?.employeeId) {
          return {
            candidate: c,
            actionLabel: 'Assign Emp ID',
            tab: 'profile' as DrawerTab,
            detail: 'Hired · Pending Employee ID provisioning',
            priority: 0,
          };
        }
        return null;
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .sort((a, b) => a.priority - b.priority)
      .slice(0, 7);
  }, [scopedCandidates]);

  return (
    <div className="space-y-6">
      {/* Workspace Header & Track Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1D2D3E] tracking-tight">
            Orane Consulting Recruiting & Onboarding Overview
          </h1>
          <p className="text-sm text-[#556B82] mt-1">
            Campus & Lateral SAP hiring command center across SuccessFactors,
            FICO, and Advisory practices
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-white border border-[#D9E2EC] rounded-md">
            {(['All', 'Campus', 'Lateral'] as const).map((track) => (
              <button
                key={track}
                type="button"
                onClick={() => onTrackFilterChange(track)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                  trackFilter === track
                    ? 'bg-[#0A6ED1] text-white font-semibold'
                    : 'text-[#475E75] hover:text-[#1D2D3E]'
                }`}
              >
                {track === 'All' ? 'All Tracks' : `${track} Hiring`}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onResetDemoData}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#475E75] hover:text-[#1D2D3E] bg-white border border-[#D9E2EC] rounded-md cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo Data</span>
          </button>
        </div>
      </div>

      {/* 4-Column SAP Fiori KPI Cards */}
      <section
        aria-label="Key recruitment metrics"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div className="bg-white border border-[#D9E2EC] rounded-lg p-5">
          <div className="text-xs font-semibold text-[#556B82]">
            Open Job Requisitions
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-3xl font-bold text-[#1D2D3E] tabular-nums font-display">
              {openReqs.length}
            </span>
            <span className="text-xs font-semibold text-[#0A6ED1] tabular-nums">
              {totalOpenPositions} positions
            </span>
          </div>
          <div className="mt-2 text-xs text-[#556B82]">
            {scopedRequisitions.length} total requisitions in {trackFilter === 'All' ? 'all tracks' : `${trackFilter} track`}
          </div>
        </div>

        <div className="bg-white border border-[#D9E2EC] rounded-lg p-5">
          <div className="text-xs font-semibold text-[#556B82]">
            Candidates in Pipeline
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-3xl font-bold text-[#1D2D3E] tabular-nums font-display">
              {scopedCandidates.length}
            </span>
            <span className="text-xs font-semibold text-[#107E3E] tabular-nums">
              {hiredCount} hired
            </span>
          </div>
          <div className="mt-2 text-xs text-[#556B82] tabular-nums">
            {campusCount} Campus · {lateralCount} Lateral applicants
          </div>
        </div>

        <div className="bg-white border border-[#D9E2EC] rounded-lg p-5">
          <div className="text-xs font-semibold text-[#556B82]">
            Offer-to-Hire Conversion
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-3xl font-bold text-[#1D2D3E] tabular-nums font-display">
              {offerAcceptanceRate}%
            </span>
            <span className="text-xs font-semibold text-[#0A6ED1] tabular-nums">
              {hiredCount}/{offeredOrHired} offers
            </span>
          </div>
          <div className="mt-2 text-xs text-[#556B82]">
            Across issued & approved offer letters
          </div>
        </div>

        <div className="bg-white border border-[#D9E2EC] rounded-lg p-5">
          <div className="text-xs font-semibold text-[#556B82]">
            Avg. Time-to-Hire
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-3xl font-bold text-[#1D2D3E] tabular-nums font-display">
              {avgDaysToHire}d
            </span>
            <span
              className={`text-xs font-semibold tabular-nums ${
                avgDaysToHire <= 28 ? 'text-[#107E3E]' : 'text-[#B45309]'
              }`}
            >
              SLA: 28d target
            </span>
          </div>
          <div className="mt-2 text-xs text-[#556B82]">
            Application to signed offer acceptance
          </div>
        </div>
      </section>

      {/* End-to-End Workflow Tracker */}
      <PipelineWorkflowTracker
        candidates={scopedCandidates}
        onSelectStage={onSelectStageToCandidates}
      />

      {/* Two-Column Action Queue & Active Requisitions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Priority Action Queue */}
        <section className="lg:col-span-7 bg-white border border-[#D9E2EC] rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E5E9F0] flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-[#1D2D3E]">
                Recruiter & Hiring Manager Action Queue
              </h2>
              <p className="text-xs text-[#556B82] mt-0.5">
                Next-step actions across screening, interview evaluation, and
                offer approval
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectStageToCandidates('Applied')}
              className="text-xs font-semibold text-[#0A6ED1] hover:underline whitespace-nowrap cursor-pointer"
            >
              View All Candidates
            </button>
          </div>

          <div className="divide-y divide-[#E5E9F0]">
            {actionQueue.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#556B82]">
                All pending actions in this track are up to date.
              </div>
            ) : (
              actionQueue.map((item) => (
                <div
                  key={item.candidate.id}
                  className="px-5 py-3.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 hover:bg-[#F8FAFC] transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-[#1D2D3E]">
                        {item.candidate.name}
                      </span>
                      <StageIndicator stage={item.candidate.stage} />
                    </div>
                    <div className="text-xs text-[#556B82] mt-0.5 truncate">
                      {item.candidate.roleApplied} · {item.candidate.hiringTrack}{' '}
                      · {item.detail}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onOpenCandidateDrawer(item.candidate.id, item.tab)
                    }
                    className="px-3 py-1.5 text-xs font-semibold text-[#0A6ED1] hover:bg-[#EBF5FF] border border-[#0A6ED1]/40 rounded whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {item.actionLabel}
                  </button>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Active Requisitions & Analytics Shortcut */}
        <section className="lg:col-span-5 bg-white border border-[#D9E2EC] rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E5E9F0] flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-[#1D2D3E]">
                Active SAP Requisitions
              </h2>
              <p className="text-xs text-[#556B82] mt-0.5">
                Fill progress against approved openings
              </p>
            </div>
            <button
              type="button"
              onClick={onNavigateRequisitions}
              className="text-xs font-semibold text-[#0A6ED1] hover:underline whitespace-nowrap cursor-pointer"
            >
              Manage All
            </button>
          </div>

          <div className="divide-y divide-[#E5E9F0]">
            {openReqs.slice(0, 5).map((req) => {
              const linked = candidates.filter(
                (c) => c.requisitionId === req.id
              );
              const hired = linked.filter((c) => c.stage === 'Hired').length;
              const fillPct = Math.min(
                100,
                Math.round((hired / req.positionsOpen) * 100)
              );

              return (
                <div key={req.id} className="px-5 py-3.5 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-[#1D2D3E]">
                        {req.title}
                      </div>
                      <div className="text-xs text-[#556B82] mt-0.5">
                        <span className="font-mono text-[#0A6ED1]">
                          {req.id}
                        </span>{' '}
                        · {req.hiringTrack} · {req.location}
                      </div>
                    </div>
                    <div className="text-right text-xs tabular-nums shrink-0">
                      <span className="font-semibold text-[#1D2D3E]">
                        {hired}/{req.positionsOpen}
                      </span>{' '}
                      <span className="text-[#556B82]">hired</span>
                    </div>
                  </div>
                  <div className="h-1.5 w-full bg-[#E5E9F0] rounded-sm overflow-hidden">
                    <div
                      className="h-full bg-[#0A6ED1]"
                      style={{ width: `${Math.max(6, fillPct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="px-5 py-3.5 bg-[#F8FAFC] border-t border-[#E5E9F0] flex items-center justify-between">
            <span className="text-xs text-[#556B82]">
              Need funnel yield or source ROI?
            </span>
            <button
              type="button"
              onClick={onNavigateReports}
              className="text-xs font-semibold text-[#0A6ED1] hover:underline cursor-pointer"
            >
              Open Recruiting Reports
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
