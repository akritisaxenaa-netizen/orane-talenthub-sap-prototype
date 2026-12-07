import {
  Candidate,
  HiringTrack,
  PIPELINE_STAGES,
  PipelineStage,
  SourceChannel,
} from '../types/recruitment';

export const STAGE_COLORS: Record<
  PipelineStage,
  { text: string; bar: string; dot: string; description: string }
> = {
  Applied: {
    text: 'text-[#354A5F]',
    bar: '#6A829C',
    dot: 'bg-[#6A829C]',
    description: 'Application received & awaiting resume screening',
  },
  Screened: {
    text: 'text-[#0057D2]',
    bar: '#1B90FF',
    dot: 'bg-[#1B90FF]',
    description: 'Resume scored & eligibility verified for interviews',
  },
  Interviewed: {
    text: 'text-[#0A6ED1]',
    bar: '#0A6ED1',
    dot: 'bg-[#0A6ED1]',
    description: 'Technical / functional panel interviews underway or evaluated',
  },
  Offered: {
    text: 'text-[#B45309]',
    bar: '#D97706',
    dot: 'bg-[#D97706]',
    description: 'Offer generated & awaiting approval or acceptance',
  },
  Hired: {
    text: 'text-[#107E3E]',
    bar: '#107E3E',
    dot: 'bg-[#107E3E]',
    description: 'Offer accepted, Employee ID provisioned & onboarding active',
  },
};

export function stageIndex(stage: PipelineStage): number {
  return PIPELINE_STAGES.indexOf(stage);
}

export function generateEmployeeId(existingCandidates: Candidate[]): string {
  const existingNumbers = existingCandidates
    .map((c) => c.onboarding?.employeeId)
    .filter((id): id is string => Boolean(id))
    .map((id) => {
      const parts = id.split('-');
      return parseInt(parts[parts.length - 1], 10);
    })
    .filter((n) => !Number.isNaN(n));

  const nextNum =
    existingNumbers.length > 0 ? Math.max(...existingNumbers) + 1 : 4805;
  return `OC-2026-${nextNum}`;
}

export function generateWorkEmail(name: string): string {
  const clean = name
    .toLowerCase()
    .replace(/[^a-z\s]/g, '')
    .trim()
    .split(/\s+/);
  if (clean.length === 1) return `${clean[0]}@oraneconsulting.com`;
  return `${clean[0]}.${clean[clean.length - 1]}@oraneconsulting.com`;
}

export function generateSapUserId(name: string): string {
  const parts = name
    .toUpperCase()
    .replace(/[^A-Z\s]/g, '')
    .trim()
    .split(/\s+/);
  const first = parts[0]?.[0] || 'U';
  const last = (parts[parts.length - 1] || 'USER').slice(0, 4);
  return `ORANE_${first}${last}`;
}

export function computeCumulativeFunnel(candidates: Candidate[]) {
  // Cumulative reach: a candidate at 'Hired' has passed through Applied, Screened, Interviewed, Offered, Hired.
  return PIPELINE_STAGES.map((stage, idx) => {
    const reachedCount = candidates.filter(
      (c) => stageIndex(c.stage) >= idx
    ).length;
    const currentlyInStage = candidates.filter((c) => c.stage === stage).length;
    return {
      stage,
      reachedCount,
      currentlyInStage,
      pctOfTotal:
        candidates.length > 0
          ? Math.round((reachedCount / candidates.length) * 100)
          : 0,
    };
  });
}

export function computeSourceMetrics(candidates: Candidate[]) {
  const sources: SourceChannel[] = [
    'Campus Drive',
    'LinkedIn',
    'Employee Referral',
    'Naukri Portal',
    'Executive Search',
  ];

  return sources.map((source) => {
    const group = candidates.filter((c) => c.source === source);
    const total = group.length;
    const hired = group.filter((c) => c.stage === 'Hired').length;
    const offeredOrHired = group.filter(
      (c) => c.stage === 'Offered' || c.stage === 'Hired'
    ).length;
    const scored = group.filter((c) => c.screening?.resumeScore !== undefined);
    const avgScore =
      scored.length > 0
        ? Math.round(
            scored.reduce((acc, c) => acc + (c.screening?.resumeScore ?? 0), 0) /
              scored.length
          )
        : 0;
    const avgDays =
      total > 0
        ? Math.round(
            group.reduce((acc, c) => acc + c.daysInPipeline, 0) / total
          )
        : 0;

    return {
      source,
      total,
      offeredOrHired,
      hired,
      hireRatePct: total > 0 ? Math.round((hired / total) * 100) : 0,
      offerYieldPct: total > 0 ? Math.round((offeredOrHired / total) * 100) : 0,
      avgScore,
      avgDays,
    };
  });
}

export function computeRoleTimeToHire(
  candidates: Candidate[],
  trackFilter: 'All' | HiringTrack
) {
  const filtered =
    trackFilter === 'All'
      ? candidates
      : candidates.filter((c) => c.hiringTrack === trackFilter);

  const roles = Array.from(new Set(filtered.map((c) => c.roleApplied)));

  return roles.map((role) => {
    const group = filtered.filter((c) => c.roleApplied === role);
    const completedOrOffered = group.filter(
      (c) => c.stage === 'Hired' || c.stage === 'Offered'
    );
    const sample = completedOrOffered.length > 0 ? completedOrOffered : group;
    const count = sample.length || 1;

    const appliedAvg = Math.round(
      sample.reduce((s, c) => s + c.stageDurations.appliedDays, 0) / count
    );
    const screenedAvg = Math.round(
      sample.reduce((s, c) => s + c.stageDurations.screenedDays, 0) / count
    );
    const interviewedAvg = Math.round(
      sample.reduce((s, c) => s + c.stageDurations.interviewedDays, 0) / count
    );
    const offeredAvg = Math.round(
      sample.reduce((s, c) => s + c.stageDurations.offeredDays, 0) / count
    );
    const totalAvg = appliedAvg + screenedAvg + interviewedAvg + offeredAvg;
    const slaDays =
      trackFilter === 'Campus' ? 24 : trackFilter === 'Lateral' ? 32 : 28;

    return {
      role,
      candidateCount: group.length,
      hiredCount: group.filter((c) => c.stage === 'Hired').length,
      appliedAvg,
      screenedAvg,
      interviewedAvg,
      offeredAvg,
      totalAvg,
      slaDays,
      withinSla: totalAvg <= slaDays,
    };
  });
}

export function downloadCsv(filename: string, rows: string[][]) {
  const csv = rows
    .map((r) =>
      r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
    )
    .join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
