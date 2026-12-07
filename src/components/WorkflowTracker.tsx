import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import {
  Candidate,
  PIPELINE_STAGES,
  PipelineStage,
} from '../types/recruitment';
import { STAGE_COLORS, stageIndex } from '../utils/recruitmentHelpers';

interface PipelineWorkflowTrackerProps {
  candidates: Candidate[];
  activeStageFilter?: PipelineStage | 'All';
  onSelectStage: (stage: PipelineStage) => void;
}

export const PipelineWorkflowTracker: React.FC<PipelineWorkflowTrackerProps> = ({
  candidates,
  activeStageFilter = 'All',
  onSelectStage,
}) => {
  const stageStats = PIPELINE_STAGES.map((stage, idx) => {
    const inStage = candidates.filter((c) => c.stage === stage).length;
    const reachedStage = candidates.filter(
      (c) => stageIndex(c.stage) >= idx
    ).length;
    const prevReached =
      idx === 0
        ? candidates.length
        : candidates.filter((c) => stageIndex(c.stage) >= idx - 1).length;
    const stepConversion =
      idx === 0
        ? 100
        : prevReached > 0
          ? Math.round((reachedStage / prevReached) * 100)
          : 0;

    return {
      stage,
      inStage,
      reachedStage,
      stepConversion,
    };
  });

  return (
    <section
      aria-label="End-to-end recruitment workflow tracker"
      className="bg-white border border-[#D9E2EC] rounded-lg p-5 sm:p-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-5">
        <div>
          <h2 className="text-base font-semibold text-[#1D2D3E]">
            End-to-End Recruiting & Onboarding Workflow
          </h2>
          <p className="text-xs text-[#556B82] mt-0.5">
            Click any stage node to filter candidates and execute stage actions
          </p>
        </div>
        <div className="text-xs text-[#556B82] tabular-nums">
          Total active pipeline:{' '}
          <span className="font-semibold text-[#1D2D3E]">
            {candidates.length} candidates
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
        {stageStats.map((item, idx) => {
          const isSelected = activeStageFilter === item.stage;
          const colors = STAGE_COLORS[item.stage];

          return (
            <div key={item.stage} className="relative flex items-stretch gap-2">
              <button
                type="button"
                onClick={() => onSelectStage(item.stage)}
                className={`flex-1 text-left p-4 rounded-md border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6ED1] ${
                  isSelected
                    ? 'bg-[#EBF5FF] border-[#0A6ED1]'
                    : 'bg-[#FAFCFF] border-[#E5E9F0] hover:border-[#0A6ED1] hover:bg-[#F4F9FF]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#556B82] font-mono tabular-nums">
                    0{idx + 1}
                  </span>
                  {idx > 0 && (
                    <span className="text-xs text-[#556B82] tabular-nums">
                      {item.stepConversion}% conv.
                    </span>
                  )}
                </div>

                <div className="mt-2 flex items-baseline justify-between gap-2">
                  <span className={`text-sm font-semibold ${colors.text}`}>
                    {item.stage}
                  </span>
                  <span className="text-2xl font-bold text-[#1D2D3E] tabular-nums font-display">
                    {item.inStage}
                  </span>
                </div>

                <div className="mt-3 h-1.5 w-full bg-[#E5E9F0] rounded-sm overflow-hidden">
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: `${
                        candidates.length > 0
                          ? Math.max(
                              8,
                              Math.round(
                                (item.reachedStage / candidates.length) * 100
                              )
                            )
                          : 0
                      }%`,
                      backgroundColor: colors.bar,
                    }}
                  />
                </div>

                <p className="mt-2 text-[11px] text-[#556B82] leading-snug">
                  <span className="font-semibold text-[#1D2D3E] tabular-nums">
                    {item.reachedStage}
                  </span>{' '}
                  reached stage
                </p>
              </button>

              {idx < stageStats.length - 1 && (
                <div
                  aria-hidden="true"
                  className="hidden md:flex items-center justify-center text-[#899BAE] shrink-0"
                >
                  <ArrowRight className="w-4 h-4" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};

interface CandidateStageStepperProps {
  currentStage: PipelineStage;
  onStepClick?: (stage: PipelineStage) => void;
}

export const CandidateStageStepper: React.FC<CandidateStageStepperProps> = ({
  currentStage,
  onStepClick,
}) => {
  const currentIdx = stageIndex(currentStage);

  return (
    <div
      aria-label="Candidate workflow progress"
      className="flex items-center justify-between gap-1 sm:gap-2 overflow-x-auto py-1"
    >
      {PIPELINE_STAGES.map((stage, idx) => {
        const isCompleted = idx < currentIdx;
        const isCurrent = idx === currentIdx;

        return (
          <React.Fragment key={stage}>
            <button
              type="button"
              onClick={() => onStepClick?.(stage)}
              className={`flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isCurrent
                  ? 'bg-[#0A6ED1] text-white font-semibold'
                  : isCompleted
                    ? 'bg-[#EBF5FF] text-[#0A6ED1]'
                    : 'bg-[#F5F7FA] text-[#556B82] hover:text-[#1D2D3E]'
              }`}
            >
              <span
                className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-mono tabular-nums ${
                  isCurrent
                    ? 'bg-white text-[#0A6ED1] font-bold'
                    : isCompleted
                      ? 'bg-[#0A6ED1] text-white'
                      : 'bg-[#D9E2EC] text-[#475E75]'
                }`}
              >
                {isCompleted ? <Check className="w-2.5 h-2.5" /> : idx + 1}
              </span>
              <span>{stage}</span>
            </button>
            {idx < PIPELINE_STAGES.length - 1 && (
              <div
                aria-hidden="true"
                className={`h-[1px] flex-1 min-w-[12px] ${
                  idx < currentIdx ? 'bg-[#0A6ED1]' : 'bg-[#D9E2EC]'
                }`}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};
