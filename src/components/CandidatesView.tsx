import React, { useMemo } from 'react';
import { Plus, Search } from 'lucide-react';
import {
  Candidate,
  HiringTrack,
  JobRequisition,
  PIPELINE_STAGES,
  PipelineStage,
  SourceChannel,
} from '../types/recruitment';
import { DrawerTab } from './CandidateDetailDrawer';
import { StageIndicator } from './StageIndicator';

interface CandidatesViewProps {
  candidates: Candidate[];
  requisitions: JobRequisition[];
  search: string;
  onSearchChange: (value: string) => void;
  trackFilter: 'All' | HiringTrack;
  onTrackFilterChange: (track: 'All' | HiringTrack) => void;
  stageFilter: 'All' | PipelineStage;
  onStageFilterChange: (stage: 'All' | PipelineStage) => void;
  reqFilter: string;
  onReqFilterChange: (reqId: string) => void;
  sourceFilter: 'All' | SourceChannel;
  onSourceFilterChange: (source: 'All' | SourceChannel) => void;
  onOpenNewCandidate: () => void;
  onOpenCandidateDrawer: (candidateId: string, tab: DrawerTab) => void;
}

export const CandidatesView: React.FC<CandidatesViewProps> = ({
  candidates,
  requisitions,
  search,
  onSearchChange,
  trackFilter,
  onTrackFilterChange,
  stageFilter,
  onStageFilterChange,
  reqFilter,
  onReqFilterChange,
  sourceFilter,
  onSourceFilterChange,
  onOpenNewCandidate,
  onOpenCandidateDrawer,
}) => {
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return candidates.filter((c) => {
      const matchesTrack =
        trackFilter === 'All' || c.hiringTrack === trackFilter;
      const matchesStage = stageFilter === 'All' || c.stage === stageFilter;
      const matchesReq = reqFilter === 'All' || c.requisitionId === reqFilter;
      const matchesSource =
        sourceFilter === 'All' || c.source === sourceFilter;
      const matchesSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q) ||
        c.roleApplied.toLowerCase().includes(q) ||
        c.currentOrgOrCampus.toLowerCase().includes(q) ||
        c.skills.some((s) => s.toLowerCase().includes(q));
      return (
        matchesTrack &&
        matchesStage &&
        matchesReq &&
        matchesSource &&
        matchesSearch
      );
    });
  }, [
    candidates,
    search,
    trackFilter,
    stageFilter,
    reqFilter,
    sourceFilter,
  ]);

  const getStageAction = (
    c: Candidate
  ): { label: string; tab: DrawerTab } => {
    switch (c.stage) {
      case 'Applied':
        return { label: 'Screen & Score', tab: 'screening' };
      case 'Screened':
        return { label: 'Schedule Interview', tab: 'interviews' };
      case 'Interviewed':
        return {
          label: c.interviews.some((i) => i.status === 'Scheduled')
            ? 'Evaluate Round'
            : 'Prepare Offer',
          tab: c.interviews.some((i) => i.status === 'Scheduled')
            ? 'interviews'
            : 'offer',
        };
      case 'Offered':
        return { label: 'Manage Offer', tab: 'offer' };
      case 'Hired':
        return { label: 'View Record', tab: 'profile' };
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1D2D3E] tracking-tight">
            Candidate Pipeline
          </h1>
          <p className="text-sm text-[#556B82] mt-1">
            Screen applications, schedule SAP technical panels, evaluate
            feedback, and generate offers
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewCandidate}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#0A6ED1] hover:bg-[#085CAF] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Application</span>
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white border border-[#D9E2EC] rounded-lg p-4 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-[#556B82] absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search name, ID, role, SAP skill, or institute..."
              aria-label="Search candidates"
              className="w-full pl-9 pr-3 py-2 text-sm border border-[#CBD5E1] rounded-md bg-white text-[#1D2D3E] focus:outline-none focus:ring-2 focus:ring-[#0A6ED1]/25"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1 p-1 bg-[#F5F7FA] border border-[#E5E9F0] rounded-md">
              {(['All', 'Campus', 'Lateral'] as const).map((track) => (
                <button
                  key={track}
                  type="button"
                  onClick={() => onTrackFilterChange(track)}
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
              aria-label="Filter by Requisition"
              value={reqFilter}
              onChange={(e) => onReqFilterChange(e.target.value)}
              className="px-3 py-2 text-xs font-medium border border-[#CBD5E1] rounded-md bg-white text-[#354A5F]"
            >
              <option value="All">All Requisitions</option>
              {requisitions.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.id} · {r.title} ({r.hiringTrack})
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by Source"
              value={sourceFilter}
              onChange={(e) =>
                onSourceFilterChange(
                  e.target.value as 'All' | SourceChannel
                )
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

        {/* Stage Segmented Filter */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E5E9F0]">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F5F7FA] border border-[#E5E9F0] rounded-md">
            {(['All', ...PIPELINE_STAGES] as const).map((st) => {
              const count =
                st === 'All'
                  ? candidates.length
                  : candidates.filter((c) => c.stage === st).length;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => onStageFilterChange(st)}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                    stageFilter === st
                      ? 'bg-white text-[#0A6ED1] font-semibold border border-[#D9E2EC]'
                      : 'text-[#556B82] hover:text-[#1D2D3E]'
                  }`}
                >
                  {st} ({count})
                </button>
              );
            })}
          </div>

          <div className="text-xs text-[#556B82] tabular-nums">
            Showing <strong className="text-[#1D2D3E]">{filtered.length}</strong>{' '}
            of {candidates.length} candidates
          </div>
        </div>
      </div>

      {/* Candidate Table */}
      <div className="bg-white border border-[#D9E2EC] rounded-lg overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm font-semibold text-[#1D2D3E]">
              No candidate records match the selected filters
            </p>
            <p className="text-xs text-[#556B82] mt-1">
              Clear a filter or submit a new candidate application.
            </p>
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                onTrackFilterChange('All');
                onStageFilterChange('All');
                onReqFilterChange('All');
                onSourceFilterChange('All');
              }}
              className="mt-4 px-4 py-2 text-xs font-semibold text-[#0A6ED1] border border-[#0A6ED1] rounded-md hover:bg-[#EBF5FF] cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5E9F0] bg-[#F8FAFC] text-xs font-semibold text-[#475E75]">
                  <th className="py-3 px-4 whitespace-nowrap">Candidate</th>
                  <th className="py-3 px-4 whitespace-nowrap">
                    Role & Requisition
                  </th>
                  <th className="py-3 px-4 whitespace-nowrap">
                    Track & Source
                  </th>
                  <th className="py-3 px-4 whitespace-nowrap">Stage</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">
                    Screen Score
                  </th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">
                    Pipeline Age
                  </th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">
                    Workflow Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E9F0] text-sm">
                {filtered.map((c) => {
                  const action = getStageAction(c);
                  return (
                    <tr
                      key={c.id}
                      className="hover:bg-[#F8FAFC] transition-colors"
                    >
                      <td className="py-3 px-4 align-top">
                        <button
                          type="button"
                          onClick={() => onOpenCandidateDrawer(c.id, 'profile')}
                          className="font-semibold text-[#0A6ED1] hover:underline text-left cursor-pointer"
                        >
                          {c.name}
                        </button>
                        <div className="text-xs text-[#556B82] mt-0.5 flex flex-wrap items-center gap-1.5">
                          <span className="font-mono">{c.id}</span>
                          <span aria-hidden="true">·</span>
                          <span>{c.currentOrgOrCampus}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {c.experienceYears} yrs
                          </span>
                        </div>
                      </td>

                      <td className="py-3 px-4 align-top">
                        <div className="font-medium text-[#1D2D3E]">
                          {c.roleApplied}
                        </div>
                        <div className="text-xs text-[#556B82] mt-0.5 flex items-center gap-1.5">
                          <span className="font-mono">{c.requisitionId}</span>
                          <span aria-hidden="true">·</span>
                          <span>{c.location}</span>
                        </div>
                      </td>

                      <td className="py-3 px-4 align-top whitespace-nowrap">
                        <div className="text-[#1D2D3E] font-medium">
                          {c.hiringTrack}
                        </div>
                        <div className="text-xs text-[#556B82] mt-0.5">
                          {c.source}
                        </div>
                      </td>

                      <td className="py-3 px-4 align-top whitespace-nowrap">
                        <StageIndicator stage={c.stage} />
                        {c.offer && (
                          <div className="text-[11px] text-[#556B82] mt-0.5">
                            Offer: {c.offer.approvalStatus}
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-4 align-top text-right font-mono tabular-nums">
                        {c.screening ? (
                          <span
                            className={`font-semibold ${
                              c.screening.resumeScore >= 85
                                ? 'text-[#107E3E]'
                                : c.screening.resumeScore >= 75
                                  ? 'text-[#0A6ED1]'
                                  : 'text-[#B45309]'
                            }`}
                          >
                            {c.screening.resumeScore}/100
                          </span>
                        ) : (
                          <span className="text-xs text-[#899BAE]">
                            Pending
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 align-top text-right font-mono text-xs text-[#475E75] tabular-nums whitespace-nowrap">
                        {c.daysInPipeline}d
                      </td>

                      <td className="py-3 px-4 align-top text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() =>
                            onOpenCandidateDrawer(c.id, action.tab)
                          }
                          className="px-3 py-1.5 text-xs font-semibold text-[#0A6ED1] hover:bg-[#EBF5FF] border border-[#0A6ED1]/40 rounded transition-colors cursor-pointer"
                        >
                          {action.label}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
