import React, { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import {
  Candidate,
  HiringTrack,
  PIPELINE_STAGES,
  PipelineStage,
  SourceChannel,
} from '../types/recruitment';
import {
  STAGE_COLORS,
  computeCumulativeFunnel,
  computeRoleTimeToHire,
  computeSourceMetrics,
  downloadCsv,
  stageIndex,
} from '../utils/recruitmentHelpers';

interface ReportsViewProps {
  candidates: Candidate[];
}

export const ReportsView: React.FC<ReportsViewProps> = ({ candidates }) => {
  const [activeReport, setActiveReport] = useState<'funnel' | 'time-source'>(
    'funnel'
  );
  const [trackFilter, setTrackFilter] = useState<'All' | HiringTrack>('All');
  const [roleFilter, setRoleFilter] = useState<string>('All');
  const [sourceFilter, setSourceFilter] = useState<'All' | SourceChannel>(
    'All'
  );
  const [selectedFunnelStage, setSelectedFunnelStage] =
    useState<PipelineStage | null>(null);
  const [hoveredSource, setHoveredSource] = useState<string | null>(null);
  const [hoveredRole, setHoveredRole] = useState<string | null>(null);

  const uniqueRoles = useMemo(
    () => Array.from(new Set(candidates.map((c) => c.roleApplied))),
    [candidates]
  );

  const filteredCandidates = useMemo(() => {
    return candidates.filter((c) => {
      const okTrack = trackFilter === 'All' || c.hiringTrack === trackFilter;
      const okRole = roleFilter === 'All' || c.roleApplied === roleFilter;
      const okSource = sourceFilter === 'All' || c.source === sourceFilter;
      return okTrack && okRole && okSource;
    });
  }, [candidates, trackFilter, roleFilter, sourceFilter]);

  const funnelData = useMemo(
    () => computeCumulativeFunnel(filteredCandidates),
    [filteredCandidates]
  );

  const sourceMetrics = useMemo(
    () => computeSourceMetrics(filteredCandidates),
    [filteredCandidates]
  );

  const roleTimeMetrics = useMemo(
    () => computeRoleTimeToHire(filteredCandidates, trackFilter),
    [filteredCandidates, trackFilter]
  );

  const stageDropOffs = useMemo(() => {
    return funnelData.map((step, idx) => {
      if (idx === 0) {
        return {
          ...step,
          stepConversionPct: 100,
          dropOffCount: 0,
        };
      }
      const prev = funnelData[idx - 1].reachedCount;
      const conv =
        prev > 0 ? Math.round((step.reachedCount / prev) * 100) : 0;
      return {
        ...step,
        stepConversionPct: conv,
        dropOffCount: Math.max(0, prev - step.reachedCount),
      };
    });
  }, [funnelData]);

  const handleExportCsv = () => {
    if (activeReport === 'funnel') {
      const rows = [
        [
          'Stage',
          'Cumulative Reached',
          'Currently In Stage',
          'Step Conversion %',
          'Overall Yield %',
        ],
        ...stageDropOffs.map((s) => [
          s.stage,
          String(s.reachedCount),
          String(s.currentlyInStage),
          `${s.stepConversionPct}%`,
          `${s.pctOfTotal}%`,
        ]),
      ];
      downloadCsv('orane_recruitment_funnel_report.csv', rows);
    } else {
      const rows = [
        [
          'Source Channel',
          'Applicants',
          'Offered + Hired',
          'Hired',
          'Hire Rate %',
          'Avg Screen Score',
          'Avg Days',
        ],
        ...sourceMetrics.map((m) => [
          m.source,
          String(m.total),
          String(m.offeredOrHired),
          String(m.hired),
          `${m.hireRatePct}%`,
          String(m.avgScore),
          String(m.avgDays),
        ]),
      ];
      downloadCsv('orane_time_to_hire_source_report.csv', rows);
    }
  };

  const maxSourceTotal = Math.max(
    1,
    ...sourceMetrics.map((m) => m.total)
  );
  const maxRoleDays = Math.max(
    36,
    ...roleTimeMetrics.map((r) => r.totalAvg + 4)
  );

  return (
    <div className="space-y-6">
      {/* Header + Export */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1D2D3E] tracking-tight">
            Recruiting & Onboarding Analytics
          </h1>
          <p className="text-sm text-[#556B82] mt-1">
            Interactive SAP SuccessFactors funnel conversion, cycle-time, and
            sourcing channel effectiveness reports
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0A6ED1] bg-white border border-[#0A6ED1] hover:bg-[#EBF5FF] rounded-md whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export Report CSV</span>
        </button>
      </div>

      {/* Report Switcher & Interactive Dimension Filters */}
      <div className="bg-white border border-[#D9E2EC] rounded-lg p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-[#F5F7FA] border border-[#E5E9F0] rounded-md w-fit">
          <button
            type="button"
            onClick={() => setActiveReport('funnel')}
            className={`px-4 py-2 text-xs font-semibold rounded transition-colors whitespace-nowrap cursor-pointer ${
              activeReport === 'funnel'
                ? 'bg-[#0A6ED1] text-white'
                : 'text-[#475E75] hover:text-[#1D2D3E]'
            }`}
          >
            1. Recruitment Funnel & Stage Conversion
          </button>
          <button
            type="button"
            onClick={() => setActiveReport('time-source')}
            className={`px-4 py-2 text-xs font-semibold rounded transition-colors whitespace-nowrap cursor-pointer ${
              activeReport === 'time-source'
                ? 'bg-[#0A6ED1] text-white'
                : 'text-[#475E75] hover:text-[#1D2D3E]'
            }`}
          >
            2. Time-to-Hire & Source Effectiveness
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-[#F5F7FA] border border-[#E5E9F0] rounded-md">
            {(['All', 'Campus', 'Lateral'] as const).map((track) => (
              <button
                key={track}
                type="button"
                onClick={() => setTrackFilter(track)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                  trackFilter === track
                    ? 'bg-white text-[#0A6ED1] font-semibold border border-[#D9E2EC]'
                    : 'text-[#556B82] hover:text-[#1D2D3E]'
                }`}
              >
                {track === 'All' ? 'All Tracks' : track}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter report by role"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 text-xs font-medium border border-[#CBD5E1] rounded-md bg-white text-[#354A5F]"
          >
            <option value="All">All Roles</option>
            {uniqueRoles.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter report by source"
            value={sourceFilter}
            onChange={(e) =>
              setSourceFilter(e.target.value as 'All' | SourceChannel)
            }
            className="px-3 py-2 text-xs font-medium border border-[#CBD5E1] rounded-md bg-white text-[#354A5F]"
          >
            <option value="All">All Sources</option>
            <option value="Campus Drive">Campus Drive</option>
            <option value="LinkedIn">LinkedIn</option>
            <option value="Employee Referral">Employee Referral</option>
            <option value="Naukri Portal">Naukri Portal</option>
            <option value="Executive Search">Executive Search</option>
          </select>
        </div>
      </div>

      {filteredCandidates.length === 0 ? (
        <div className="bg-white border border-[#D9E2EC] rounded-lg p-12 text-center">
          <p className="text-sm font-semibold text-[#1D2D3E]">
            No records match this filter combination
          </p>
          <p className="text-xs text-[#556B82] mt-1">
            Adjust Track, Role, or Source filters to inspect pipeline metrics.
          </p>
          <button
            type="button"
            onClick={() => {
              setTrackFilter('All');
              setRoleFilter('All');
              setSourceFilter('All');
            }}
            className="mt-4 px-4 py-2 text-xs font-semibold text-[#0A6ED1] border border-[#0A6ED1] rounded-md cursor-pointer"
          >
            Reset Report Filters
          </button>
        </div>
      ) : activeReport === 'funnel' ? (
        /* REPORT A: RECRUITMENT FUNNEL & STAGE CONVERSION REPORT */
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Interactive SVG Conversion Funnel */}
            <section className="lg:col-span-7 bg-white border border-[#D9E2EC] rounded-lg p-6">
              <div className="flex items-start justify-between gap-4 mb-5">
                <div>
                  <h2 className="text-base font-semibold text-[#1D2D3E]">
                    Cumulative Stage Conversion Funnel
                  </h2>
                  <p className="text-xs text-[#556B82] mt-0.5">
                    Click any funnel bar to inspect candidates and role
                    conversion at that stage
                  </p>
                </div>
                <span className="text-xs font-mono text-[#0A6ED1] font-semibold tabular-nums">
                  n = {filteredCandidates.length} applicants
                </span>
              </div>

              <div className="space-y-3">
                {stageDropOffs.map((item, idx) => {
                  const widthPct = Math.max(14, item.pctOfTotal);
                  const isFocused = selectedFunnelStage === item.stage;
                  const stageColor = STAGE_COLORS[item.stage].bar;

                  return (
                    <button
                      key={item.stage}
                      type="button"
                      onClick={() =>
                        setSelectedFunnelStage(
                          isFocused ? null : item.stage
                        )
                      }
                      className={`w-full text-left p-3 rounded-md border transition-colors cursor-pointer ${
                        isFocused
                          ? 'bg-[#F4F9FF] border-[#0A6ED1]'
                          : 'bg-white border-[#E5E9F0] hover:border-[#0A6ED1]/60'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs mb-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[#556B82]">
                            0{idx + 1}
                          </span>
                          <span className="font-semibold text-[#1D2D3E]">
                            {item.stage}
                          </span>
                          <span className="text-[#556B82] tabular-nums">
                            ({item.currentlyInStage} currently here)
                          </span>
                        </div>

                        <div className="flex items-center gap-4 tabular-nums font-mono">
                          {idx > 0 && (
                            <span className="text-[#556B82]">
                              Step conv: {item.stepConversionPct}%
                            </span>
                          )}
                          <span className="font-bold text-[#1D2D3E]">
                            {item.reachedCount} ({item.pctOfTotal}%)
                          </span>
                        </div>
                      </div>

                      <div className="h-7 w-full bg-[#F1F5F9] rounded-sm overflow-hidden flex items-center">
                        <div
                          className="h-full transition-all duration-300 flex items-center justify-end pr-2.5 text-[11px] font-mono font-semibold text-white tabular-nums"
                          style={{
                            width: `${widthPct}%`,
                            backgroundColor: stageColor,
                          }}
                        >
                          {item.pctOfTotal}%
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Stage Conversion Summary & Role Matrix */}
            <section className="lg:col-span-5 bg-white border border-[#D9E2EC] rounded-lg p-6 space-y-5">
              <div>
                <h2 className="text-base font-semibold text-[#1D2D3E]">
                  Stage-to-Stage Yield Breakdown
                </h2>
                <p className="text-xs text-[#556B82] mt-0.5">
                  {selectedFunnelStage
                    ? `Filtered focus: candidates reaching ${selectedFunnelStage}`
                    : 'Conversion efficiency across all 5 pipeline stages'}
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#E5E9F0] text-[#475E75]">
                      <th className="py-2 pr-3 font-semibold">Transition</th>
                      <th className="py-2 px-2 text-right font-semibold">
                        Converted
                      </th>
                      <th className="py-2 px-2 text-right font-semibold">
                        Held/Active
                      </th>
                      <th className="py-2 pl-2 text-right font-semibold">
                        Rate
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9] tabular-nums">
                    {stageDropOffs.slice(1).map((step, i) => (
                      <tr key={step.stage}>
                        <td className="py-2.5 pr-3 font-medium text-[#1D2D3E]">
                          {PIPELINE_STAGES[i]} → {step.stage}
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono text-[#107E3E] font-semibold">
                          {step.reachedCount}
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono text-[#556B82]">
                          {step.dropOffCount}
                        </td>
                        <td className="py-2.5 pl-2 text-right font-mono font-bold text-[#0A6ED1]">
                          {step.stepConversionPct}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Drill-down candidate preview when a funnel stage is selected */}
              <div className="pt-4 border-t border-[#E5E9F0]">
                <div className="text-xs font-semibold text-[#354A5F] mb-2">
                  {selectedFunnelStage
                    ? `Candidates at or past ${selectedFunnelStage}`
                    : 'Role-Wise End-to-End Yield'}
                </div>

                {selectedFunnelStage ? (
                  <div className="max-h-56 overflow-y-auto divide-y divide-[#F1F5F9]">
                    {filteredCandidates
                      .filter(
                        (c) =>
                          stageIndex(c.stage) >=
                          stageIndex(selectedFunnelStage)
                      )
                      .map((c) => (
                        <div
                          key={c.id}
                          className="py-2 flex items-center justify-between text-xs"
                        >
                          <div>
                            <span className="font-semibold text-[#1D2D3E]">
                              {c.name}
                            </span>
                            <span className="text-[#556B82] ml-2">
                              {c.roleApplied}
                            </span>
                          </div>
                          <span className="font-mono text-[#0A6ED1]">
                            {c.stage}
                          </span>
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {uniqueRoles.map((role) => {
                      const roleGroup = filteredCandidates.filter(
                        (c) => c.roleApplied === role
                      );
                      if (roleGroup.length === 0) return null;
                      const roleHired = roleGroup.filter(
                        (c) => c.stage === 'Hired' || c.stage === 'Offered'
                      ).length;
                      const pct = Math.round(
                        (roleHired / roleGroup.length) * 100
                      );
                      return (
                        <div key={role} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="font-medium text-[#1D2D3E]">
                              {role}
                            </span>
                            <span className="font-mono text-[#556B82] tabular-nums">
                              {roleHired}/{roleGroup.length} offered/hired (
                              {pct}%)
                            </span>
                          </div>
                          <div className="h-1.5 bg-[#E5E9F0] rounded-sm overflow-hidden">
                            <div
                              className="h-full bg-[#0A6ED1]"
                              style={{ width: `${Math.max(5, pct)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      ) : (
        /* REPORT B: TIME-TO-HIRE & SOURCE EFFECTIVENESS REPORT */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Source Effectiveness Interactive Chart */}
          <section className="lg:col-span-6 bg-white border border-[#D9E2EC] rounded-lg p-6 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-[#1D2D3E]">
                  Source Channel Effectiveness
                </h2>
                <p className="text-xs text-[#556B82] mt-0.5">
                  Applicants vs. Offered/Hired yield and average screening score
                  by channel
                </p>
              </div>
              <div className="flex items-center gap-3 text-[11px] text-[#556B82]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 bg-[#93C5FD] inline-block rounded-[2px]" />
                  Applicants
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 bg-[#0A6ED1] inline-block rounded-[2px]" />
                  Offered/Hired
                </span>
              </div>
            </div>

            <div className="space-y-4">
              {sourceMetrics.map((m) => {
                const totalW = (m.total / maxSourceTotal) * 100;
                const yieldW = (m.offeredOrHired / maxSourceTotal) * 100;
                const isHovered = hoveredSource === m.source;

                return (
                  <div
                    key={m.source}
                    onMouseEnter={() => setHoveredSource(m.source)}
                    onMouseLeave={() => setHoveredSource(null)}
                    className={`p-3 rounded-md border transition-colors ${
                      isHovered
                        ? 'border-[#0A6ED1] bg-[#F8FAFC]'
                        : 'border-[#E5E9F0]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
                      <span className="font-semibold text-[#1D2D3E]">
                        {m.source}
                      </span>
                      <div className="flex items-center gap-3 font-mono tabular-nums text-[#475E75]">
                        <span>
                          Yield:{' '}
                          <strong className="text-[#0A6ED1]">
                            {m.offerYieldPct}%
                          </strong>
                        </span>
                        <span>
                          Score:{' '}
                          <strong className="text-[#1D2D3E]">
                            {m.avgScore || '—'}
                          </strong>
                        </span>
                        <span>
                          Avg: <strong>{m.avgDays}d</strong>
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-3 bg-[#F1F5F9] rounded-sm overflow-hidden">
                          <div
                            className="h-full bg-[#93C5FD] transition-all duration-300"
                            style={{ width: `${totalW}%` }}
                          />
                        </div>
                        <span className="w-7 text-right text-[11px] font-mono tabular-nums text-[#556B82]">
                          {m.total}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-3 bg-[#F1F5F9] rounded-sm overflow-hidden">
                          <div
                            className="h-full bg-[#0A6ED1] transition-all duration-300"
                            style={{ width: `${yieldW}%` }}
                          />
                        </div>
                        <span className="w-7 text-right text-[11px] font-mono tabular-nums font-semibold text-[#0A6ED1]">
                          {m.offeredOrHired}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Time-to-Hire Stage Breakdown by Role */}
          <section className="lg:col-span-6 bg-white border border-[#D9E2EC] rounded-lg p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-[#1D2D3E]">
                  Time-to-Hire by Role & Stage (Days)
                </h2>
                <p className="text-xs text-[#556B82] mt-0.5">
                  Cycle time across Applied, Screening, Interview, and Offer
                  stages vs. Orane SLA
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-[#556B82]">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 bg-[#94A3B8] inline-block rounded-[2px]" />
                  Applied
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 bg-[#38BDF8] inline-block rounded-[2px]" />
                  Screen
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 bg-[#0A6ED1] inline-block rounded-[2px]" />
                  Interview
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 bg-[#107E3E] inline-block rounded-[2px]" />
                  Offer
                </span>
              </div>
            </div>

            <div className="space-y-4">
              {roleTimeMetrics.map((r) => {
                const slaLeftPct = Math.min(
                  95,
                  Math.round((r.slaDays / maxRoleDays) * 100)
                );
                const isHovered = hoveredRole === r.role;

                return (
                  <div
                    key={r.role}
                    onMouseEnter={() => setHoveredRole(r.role)}
                    onMouseLeave={() => setHoveredRole(null)}
                    className={`p-3.5 rounded-md border transition-colors ${
                      isHovered
                        ? 'border-[#0A6ED1] bg-[#F8FAFC]'
                        : 'border-[#E5E9F0]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
                      <div>
                        <span className="font-semibold text-[#1D2D3E]">
                          {r.role}
                        </span>
                        <span className="text-[#556B82] ml-2 tabular-nums">
                          ({r.candidateCount} candidates · {r.hiredCount} hired)
                        </span>
                      </div>
                      <span
                        className={`font-mono font-bold tabular-nums ${
                          r.withinSla ? 'text-[#107E3E]' : 'text-[#B45309]'
                        }`}
                      >
                        {r.totalAvg}d total (SLA {r.slaDays}d)
                      </span>
                    </div>

                    <div className="relative h-6 w-full bg-[#F1F5F9] rounded-sm overflow-hidden flex">
                      <div
                        title={`Applied: ${r.appliedAvg}d`}
                        className="h-full bg-[#94A3B8]"
                        style={{
                          width: `${(r.appliedAvg / maxRoleDays) * 100}%`,
                        }}
                      />
                      <div
                        title={`Screened: ${r.screenedAvg}d`}
                        className="h-full bg-[#38BDF8]"
                        style={{
                          width: `${(r.screenedAvg / maxRoleDays) * 100}%`,
                        }}
                      />
                      <div
                        title={`Interviewed: ${r.interviewedAvg}d`}
                        className="h-full bg-[#0A6ED1]"
                        style={{
                          width: `${(r.interviewedAvg / maxRoleDays) * 100}%`,
                        }}
                      />
                      <div
                        title={`Offered: ${r.offeredAvg}d`}
                        className="h-full bg-[#107E3E]"
                        style={{
                          width: `${(r.offeredAvg / maxRoleDays) * 100}%`,
                        }}
                      />
                      {/* SLA Marker */}
                      <div
                        aria-hidden="true"
                        className="absolute top-0 bottom-0 w-[2px] bg-[#DC2626]"
                        style={{ left: `${slaLeftPct}%` }}
                      />
                    </div>

                    <div className="mt-2 flex flex-wrap justify-between gap-2 text-[11px] font-mono text-[#556B82] tabular-nums">
                      <span>Applied: {r.appliedAvg}d</span>
                      <span>Screen: {r.screenedAvg}d</span>
                      <span>Interview: {r.interviewedAvg}d</span>
                      <span>Offer: {r.offeredAvg}d</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
