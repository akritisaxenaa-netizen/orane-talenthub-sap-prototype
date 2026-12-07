import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  PauseCircle,
  Plus,
  Search,
  XCircle,
} from 'lucide-react';
import {
  Candidate,
  HiringTrack,
  JobRequisition,
  RequisitionStatus,
} from '../types/recruitment';

interface RequisitionsViewProps {
  requisitions: JobRequisition[];
  candidates: Candidate[];
  onOpenCreate: () => void;
  onUpdateStatus: (reqId: string, status: RequisitionStatus) => void;
  onViewCandidatesForReq: (reqId: string) => void;
}

export const RequisitionsView: React.FC<RequisitionsViewProps> = ({
  requisitions,
  candidates,
  onOpenCreate,
  onUpdateStatus,
  onViewCandidatesForReq,
}) => {
  const [search, setSearch] = useState('');
  const [trackFilter, setTrackFilter] = useState<'All' | HiringTrack>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | RequisitionStatus>(
    'All'
  );

  const filtered = useMemo(() => {
    return requisitions.filter((req) => {
      const matchesTrack =
        trackFilter === 'All' || req.hiringTrack === trackFilter;
      const matchesStatus =
        statusFilter === 'All' || req.status === statusFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        req.id.toLowerCase().includes(q) ||
        req.title.toLowerCase().includes(q) ||
        req.department.toLowerCase().includes(q) ||
        req.hiringManager.toLowerCase().includes(q);
      return matchesTrack && matchesStatus && matchesSearch;
    });
  }, [requisitions, trackFilter, statusFilter, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1D2D3E] tracking-tight">
            Job Requisitions
          </h1>
          <p className="text-sm text-[#556B82] mt-1">
            Approved SAP practice demands across Campus and Lateral hiring tracks
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenCreate}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#0A6ED1] hover:bg-[#085CAF] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Create Requisition</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-[#D9E2EC] rounded-lg p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 text-[#556B82] absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Req ID, role title, practice, or manager..."
            aria-label="Search requisitions"
            className="w-full pl-9 pr-3 py-2 text-sm border border-[#CBD5E1] rounded-md bg-white text-[#1D2D3E] focus:outline-none focus:ring-2 focus:ring-[#0A6ED1]/25"
          />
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

          <div className="flex items-center gap-1 p-1 bg-[#F5F7FA] border border-[#E5E9F0] rounded-md">
            {(['All', 'Open', 'On Hold', 'Closed'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                  statusFilter === st
                    ? 'bg-white text-[#0A6ED1] font-semibold border border-[#D9E2EC]'
                    : 'text-[#556B82] hover:text-[#1D2D3E]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Requisitions Table */}
      <div className="bg-white border border-[#D9E2EC] rounded-lg overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm font-semibold text-[#1D2D3E]">
              No requisitions match your current filter
            </p>
            <p className="text-xs text-[#556B82] mt-1">
              Adjust your search terms or create a new SAP practice requisition.
            </p>
            <button
              type="button"
              onClick={onOpenCreate}
              className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-[#0A6ED1] hover:bg-[#085CAF] rounded-md cursor-pointer"
            >
              Create Requisition
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5E9F0] bg-[#F8FAFC] text-xs font-semibold text-[#475E75]">
                  <th className="py-3 px-4 whitespace-nowrap">Requisition</th>
                  <th className="py-3 px-4 whitespace-nowrap">
                    Track & Location
                  </th>
                  <th className="py-3 px-4 whitespace-nowrap">Hiring Manager</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">
                    Openings
                  </th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">
                    Pipeline
                  </th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">
                    Hired
                  </th>
                  <th className="py-3 px-4 whitespace-nowrap">Status</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E9F0] text-sm">
                {filtered.map((req) => {
                  const linked = candidates.filter(
                    (c) => c.requisitionId === req.id
                  );
                  const hiredCount = linked.filter(
                    (c) => c.stage === 'Hired'
                  ).length;

                  return (
                    <tr
                      key={req.id}
                      className="hover:bg-[#F8FAFC] transition-colors"
                    >
                      <td className="py-3.5 px-4 align-top">
                        <div className="font-semibold text-[#1D2D3E]">
                          {req.title}
                        </div>
                        <div className="text-xs text-[#556B82] mt-0.5 flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-[#0A6ED1] font-medium">
                            {req.id}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{req.department}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {req.minExperience}–{req.maxExperience} yrs
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {req.compensationBand}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#556B82] mt-1">
                          Skills: {req.skillsRequired.join(' · ')}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        <div className="font-medium text-[#1D2D3E]">
                          {req.hiringTrack}
                        </div>
                        <div className="text-xs text-[#556B82] mt-0.5">
                          {req.location}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        <div className="text-[#1D2D3E]">
                          {req.hiringManager}
                        </div>
                        <div className="text-xs text-[#556B82] mt-0.5 tabular-nums">
                          Target {req.targetDate}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 align-top text-right font-mono font-semibold text-[#1D2D3E] tabular-nums">
                        {req.positionsOpen}
                      </td>

                      <td className="py-3.5 px-4 align-top text-right font-mono text-[#0A6ED1] font-semibold tabular-nums">
                        {linked.length}
                      </td>

                      <td className="py-3.5 px-4 align-top text-right font-mono text-[#107E3E] font-semibold tabular-nums">
                        {hiredCount}
                      </td>

                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                            req.status === 'Open'
                              ? 'text-[#107E3E]'
                              : req.status === 'On Hold'
                                ? 'text-[#B45309]'
                                : 'text-[#556B82]'
                          }`}
                        >
                          {req.status === 'Open' && (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          )}
                          {req.status === 'On Hold' && (
                            <PauseCircle className="w-3.5 h-3.5" />
                          )}
                          {req.status === 'Closed' && (
                            <XCircle className="w-3.5 h-3.5" />
                          )}
                          <span>{req.status}</span>
                        </span>
                      </td>

                      <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <select
                            aria-label={`Change status for ${req.id}`}
                            value={req.status}
                            onChange={(e) =>
                              onUpdateStatus(
                                req.id,
                                e.target.value as RequisitionStatus
                              )
                            }
                            className="text-xs border border-[#CBD5E1] rounded px-2 py-1 bg-white text-[#354A5F] cursor-pointer"
                          >
                            <option value="Open">Open</option>
                            <option value="On Hold">On Hold</option>
                            <option value="Closed">Closed</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => onViewCandidatesForReq(req.id)}
                            className="px-2.5 py-1 text-xs font-semibold text-[#0A6ED1] hover:bg-[#EBF5FF] border border-[#0A6ED1]/30 rounded transition-colors cursor-pointer"
                          >
                            View Applicants
                          </button>
                        </div>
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
