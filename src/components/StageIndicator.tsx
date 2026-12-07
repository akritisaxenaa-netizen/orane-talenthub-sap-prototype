import React from 'react';
import {
  CheckCircle2,
  Clock,
  FileCheck2,
  FileText,
  UserCheck,
} from 'lucide-react';
import { PipelineStage } from '../types/recruitment';
import { STAGE_COLORS } from '../utils/recruitmentHelpers';

interface StageIndicatorProps {
  stage: PipelineStage;
}

const STAGE_ICONS: Record<PipelineStage, React.ReactNode> = {
  Applied: <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
  Screened: <FileCheck2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
  Interviewed: <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
  Offered: <UserCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
  Hired: <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
};

export const StageIndicator: React.FC<StageIndicatorProps> = ({ stage }) => {
  const palette = STAGE_COLORS[stage];
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${palette.text}`}
    >
      {STAGE_ICONS[stage]}
      <span>{stage}</span>
    </span>
  );
};
