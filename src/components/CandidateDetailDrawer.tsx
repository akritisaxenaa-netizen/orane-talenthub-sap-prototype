import React, { useEffect, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Printer,
  ShieldCheck,
  Star,
  UserPlus,
  X,
} from 'lucide-react';
import {
  Candidate,
  InterviewRound,
  InterviewVerdict,
  JobRequisition,
  OfferApprovalStatus,
  OfferDetails,
  PipelineStage,
  ScreeningEvaluation,
} from '../types/recruitment';
import { StageIndicator } from './StageIndicator';
import { CandidateStageStepper } from './WorkflowTracker';

export type DrawerTab =
  | 'profile'
  | 'screening'
  | 'interviews'
  | 'offer';

interface CandidateDetailDrawerProps {
  candidate: Candidate | null;
  requisition?: JobRequisition;
  initialTab?: DrawerTab;
  onClose: () => void;
  onSaveScreening: (
    candidateId: string,
    screening: ScreeningEvaluation,
    advanceToScreened: boolean
  ) => void;
  onScheduleInterview: (candidateId: string, round: InterviewRound) => void;
  onEvaluateInterview: (
    candidateId: string,
    roundId: string,
    evaluation: Partial<InterviewRound>,
    advanceToInterviewed: boolean
  ) => void;
  onSaveOffer: (
    candidateId: string,
    offer: OfferDetails,
    advanceToOffered: boolean
  ) => void;
  onToggleOfferApproval: (
    candidateId: string,
    status: OfferApprovalStatus
  ) => void;
  onMarkHired: (candidateId: string) => void;
  onJumpToOnboarding: (candidateId: string) => void;
}

export const CandidateDetailDrawer: React.FC<CandidateDetailDrawerProps> = ({
  candidate,
  requisition,
  initialTab = 'profile',
  onClose,
  onSaveScreening,
  onScheduleInterview,
  onEvaluateInterview,
  onSaveOffer,
  onToggleOfferApproval,
  onMarkHired,
  onJumpToOnboarding,
}) => {
  const [activeTab, setActiveTab] = useState<DrawerTab>(initialTab);

  // Screening form state
  const [resumeScore, setResumeScore] = useState(82);
  const [skillMatchPct, setSkillMatchPct] = useState(85);
  const [eligibilityVerified, setEligibilityVerified] = useState(true);
  const [recommendation, setRecommendation] = useState<
    'Proceed' | 'Hold' | 'Reject'
  >('Proceed');
  const [screenerNotes, setScreenerNotes] = useState('');
  const [screenedBy, setScreenedBy] = useState('Meera Nair');
  const [screeningError, setScreeningError] = useState('');

  // Interview Schedule form state
  const [roundName, setRoundName] = useState('Technical Round 1');
  const [scheduledDate, setScheduledDate] = useState('2026-12-09');
  const [scheduledTime, setScheduledTime] = useState('11:00 AM');
  const [interviewer, setInterviewer] = useState('Saurabh Tiwari');
  const [mode, setMode] = useState<
    'MS Teams' | 'In-Person (Noida HQ)' | 'Campus Panel'
  >('MS Teams');
  const [scheduleError, setScheduleError] = useState('');

  // Evaluation form state for a selected round
  const [evaluatingRoundId, setEvaluatingRoundId] = useState<string | null>(
    null
  );
  const [techRating, setTechRating] = useState(4);
  const [sapRating, setSapRating] = useState(4);
  const [commRating, setCommRating] = useState(4);
  const [evalFeedback, setEvalFeedback] = useState('');
  const [evalVerdict, setEvalVerdict] = useState<InterviewVerdict>('Hire');
  const [evalError, setEvalError] = useState('');

  // Offer Letter form state
  const [ctcLpa, setCtcLpa] = useState('16.0');
  const [joiningBonusLpa, setJoiningBonusLpa] = useState('0.75');
  const [joiningDate, setJoiningDate] = useState('2027-01-10');
  const [workLocation, setWorkLocation] = useState('Noida / Hybrid');
  const [reportingManager, setReportingManager] = useState(
    'Rajeshwari Kulkarni'
  );
  const [designation, setDesignation] = useState('');
  const [offerError, setOfferError] = useState('');
  const [showOfferPreview, setShowOfferPreview] = useState(false);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab, candidate?.id]);

  useEffect(() => {
    if (!candidate) return;

    // Populate screening
    if (candidate.screening) {
      setResumeScore(candidate.screening.resumeScore);
      setSkillMatchPct(candidate.screening.skillMatchPct);
      setEligibilityVerified(candidate.screening.eligibilityVerified);
      setRecommendation(candidate.screening.recommendation);
      setScreenerNotes(candidate.screening.screenerNotes);
      setScreenedBy(candidate.screening.screenedBy);
    } else {
      setResumeScore(78);
      setSkillMatchPct(80);
      setEligibilityVerified(true);
      setRecommendation('Proceed');
      setScreenerNotes('');
      setScreenedBy(
        candidate.hiringTrack === 'Campus' ? 'Karan Malhotra' : 'Meera Nair'
      );
    }
    setScreeningError('');

    // Populate interview defaults
    setMode(
      candidate.hiringTrack === 'Campus' ? 'Campus Panel' : 'MS Teams'
    );
    setInterviewer(requisition?.hiringManager || 'Saurabh Tiwari');
    const pendingRound = candidate.interviews.find(
      (i) => i.status === 'Scheduled'
    );
    setEvaluatingRoundId(pendingRound?.id || null);
    setEvalFeedback('');
    setEvalError('');
    setScheduleError('');

    // Populate offer defaults
    if (candidate.offer) {
      setCtcLpa(String(candidate.offer.ctcLpa));
      setJoiningBonusLpa(String(candidate.offer.joiningBonusLpa));
      setJoiningDate(candidate.offer.joiningDate);
      setWorkLocation(candidate.offer.workLocation);
      setReportingManager(candidate.offer.reportingManager);
      setDesignation(candidate.offer.designation);
      setShowOfferPreview(true);
    } else {
      setCtcLpa(candidate.hiringTrack === 'Campus' ? '8.5' : '16.5');
      setJoiningBonusLpa(candidate.hiringTrack === 'Campus' ? '0.5' : '0.75');
      setJoiningDate('2027-01-12');
      setWorkLocation(requisition?.location || candidate.location);
      setReportingManager(
        requisition?.hiringManager || 'Rajeshwari Kulkarni'
      );
      setDesignation(
        candidate.hiringTrack === 'Campus'
          ? `Associate ${candidate.roleApplied}`
          : candidate.roleApplied
      );
      setShowOfferPreview(false);
    }
    setOfferError('');
  }, [candidate, requisition]);

  if (!candidate) return null;

  const handleStepClick = (stage: PipelineStage) => {
    if (stage === 'Applied') setActiveTab('profile');
    if (stage === 'Screened') setActiveTab('screening');
    if (stage === 'Interviewed') setActiveTab('interviews');
    if (stage === 'Offered') setActiveTab('offer');
    if (stage === 'Hired') onJumpToOnboarding(candidate.id);
  };

  const submitScreening = (advance: boolean) => {
    if (resumeScore < 0 || resumeScore > 100) {
      setScreeningError('Resume score must be between 0 and 100.');
      return;
    }
    if (screenerNotes.trim().length < 10) {
      setScreeningError(
        'Enter concise screening notes (min 10 characters) before saving.'
      );
      return;
    }
    if (advance && !eligibilityVerified) {
      setScreeningError(
        'Eligibility verification must be checked before advancing to Screened.'
      );
      return;
    }
    setScreeningError('');
    onSaveScreening(
      candidate.id,
      {
        resumeScore: Number(resumeScore),
        skillMatchPct: Number(skillMatchPct),
        eligibilityVerified,
        recommendation,
        screenerNotes: screenerNotes.trim(),
        screenedBy: screenedBy.trim() || 'Talent Acquisition Team',
        screenedAt: '2026-12-05',
      },
      advance
    );
  };

  const submitSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roundName.trim() || !scheduledDate || !interviewer.trim()) {
      setScheduleError(
        'Round name, date, and interviewer are required to schedule.'
      );
      return;
    }
    if (scheduledDate < '2026-12-05') {
      setScheduleError('Interview date cannot be in the past.');
      return;
    }
    setScheduleError('');
    const newRound: InterviewRound = {
      id: `INT-${candidate.id}-${candidate.interviews.length + 1}`,
      roundName: roundName.trim(),
      scheduledDate,
      scheduledTime,
      interviewer: interviewer.trim(),
      mode,
      status: 'Scheduled',
    };
    onScheduleInterview(candidate.id, newRound);
    setEvaluatingRoundId(newRound.id);
  };

  const submitEvaluation = (roundId: string, advance: boolean) => {
    if (evalFeedback.trim().length < 12) {
      setEvalError(
        'Provide structured evaluation feedback (min 12 characters).'
      );
      return;
    }
    setEvalError('');
    onEvaluateInterview(
      candidate.id,
      roundId,
      {
        status: 'Completed',
        technicalRating: techRating,
        sapDomainRating: sapRating,
        communicationRating: commRating,
        feedback: evalFeedback.trim(),
        verdict: evalVerdict,
        evaluatedAt: '2026-12-05',
      },
      advance
    );
    setEvaluatingRoundId(null);
    setEvalFeedback('');
  };

  const submitOffer = (advanceToOffered: boolean) => {
    const ctc = Number(ctcLpa);
    const bonus = Number(joiningBonusLpa);
    if (Number.isNaN(ctc) || ctc <= 0) {
      setOfferError('Enter a valid annual CTC in LPA.');
      return;
    }
    if (Number.isNaN(bonus) || bonus < 0) {
      setOfferError('Joining bonus cannot be negative.');
      return;
    }
    if (!joiningDate || joiningDate < '2026-12-05') {
      setOfferError('Joining date must be on or after today.');
      return;
    }
    if (!designation.trim() || !reportingManager.trim()) {
      setOfferError('Designation and Reporting Manager are required.');
      return;
    }
    setOfferError('');

    const existingOfferId =
      candidate.offer?.offerId ||
      `OFR-2026-${Math.floor(890 + (candidate.id.charCodeAt(4) || 1))}`;

    const nextOffer: OfferDetails = {
      offerId: existingOfferId,
      ctcLpa: ctc,
      joiningBonusLpa: bonus,
      joiningDate,
      workLocation: workLocation.trim(),
      reportingManager: reportingManager.trim(),
      designation: designation.trim(),
      approvalStatus: candidate.offer?.approvalStatus || 'Pending Approval',
      approvedBy: candidate.offer?.approvedBy,
      generatedAt: candidate.offer?.generatedAt || '2026-12-05',
    };
    onSaveOffer(candidate.id, nextOffer, advanceToOffered);
    setShowOfferPreview(true);
  };

  const approvalStages: OfferApprovalStatus[] = [
    'Draft',
    'Pending Approval',
    'Approved',
    'Issued',
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-cand-name"
      className="fixed inset-0 z-50 flex justify-end bg-[#1D2D3E]/40"
    >
      <div className="bg-white w-full max-w-3xl h-full border-l border-[#D9E2EC] flex flex-col">
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-[#E5E9F0] flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2
                id="drawer-cand-name"
                className="text-xl font-bold text-[#1D2D3E]"
              >
                {candidate.name}
              </h2>
              <StageIndicator stage={candidate.stage} />
            </div>
            <div className="text-xs text-[#556B82] mt-1 flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-[#0A6ED1] font-medium">
                {candidate.id}
              </span>
              <span aria-hidden="true">·</span>
              <span>{candidate.roleApplied}</span>
              <span aria-hidden="true">·</span>
              <span>{candidate.hiringTrack} Track</span>
              <span aria-hidden="true">·</span>
              <span>{candidate.source}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{candidate.requisitionId}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close candidate workspace"
            className="p-2 text-[#556B82] hover:text-[#1D2D3E] rounded-md cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* End-to-End Candidate Workflow Tracker */}
        <div className="px-6 py-3 bg-[#F8FAFC] border-b border-[#E5E9F0]">
          <CandidateStageStepper
            currentStage={candidate.stage}
            onStepClick={handleStepClick}
          />
        </div>

        {/* Sub-Navigation Tabs */}
        <div className="px-6 border-b border-[#E5E9F0] flex items-center gap-6 overflow-x-auto bg-white">
          {[
            { id: 'profile' as const, label: 'Profile & Resume' },
            { id: 'screening' as const, label: 'Screening & Scoring' },
            {
              id: 'interviews' as const,
              label: `Interviews (${candidate.interviews.length})`,
            },
            { id: 'offer' as const, label: 'Offer & Approval' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative py-3 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                activeTab === tab.id
                  ? 'text-[#0A6ED1]'
                  : 'text-[#556B82] hover:text-[#1D2D3E]'
              }`}
            >
              {tab.label}
              {activeTab === tab.id && (
                <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#0A6ED1]" />
              )}
            </button>
          ))}
        </div>

        {/* Drawer Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* TAB 1: PROFILE */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-5 border-b border-[#E5E9F0]">
                <div>
                  <div className="text-[11px] text-[#556B82]">
                    Experience
                  </div>
                  <div className="text-sm font-semibold text-[#1D2D3E] mt-0.5 tabular-nums">
                    {candidate.experienceYears} years
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#556B82]">
                    Current Org / Campus
                  </div>
                  <div className="text-sm font-semibold text-[#1D2D3E] mt-0.5">
                    {candidate.currentOrgOrCampus}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#556B82]">Location</div>
                  <div className="text-sm font-semibold text-[#1D2D3E] mt-0.5">
                    {candidate.location}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#556B82]">
                    Days in Pipeline
                  </div>
                  <div className="text-sm font-semibold text-[#1D2D3E] mt-0.5 tabular-nums font-mono">
                    {candidate.daysInPipeline} days
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="text-xs font-semibold text-[#475E75]">
                    Contact & Education
                  </h3>
                  <div className="mt-2 text-sm text-[#1D2D3E] space-y-1">
                    <p>
                      <span className="text-[#556B82]">Email:</span>{' '}
                      {candidate.email}
                    </p>
                    <p>
                      <span className="text-[#556B82]">Phone:</span>{' '}
                      <span className="tabular-nums">{candidate.phone}</span>
                    </p>
                    <p>
                      <span className="text-[#556B82]">Qualification:</span>{' '}
                      {candidate.education}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-[#475E75]">
                    Core Skills
                  </h3>
                  <p className="mt-1.5 text-sm text-[#1D2D3E] font-medium">
                    {candidate.skills.join(' · ')}
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-[#475E75]">
                    Resume Summary
                  </h3>
                  <p className="mt-1.5 text-sm text-[#354A5F] leading-relaxed bg-[#F8FAFC] border border-[#E5E9F0] rounded-md p-4">
                    {candidate.resumeSummary}
                  </p>
                </div>

                {candidate.onboarding?.employeeId && (
                  <div className="p-4 rounded-md bg-[#ECFDF5] border border-[#A7F3D0] flex items-center justify-between gap-4">
                    <div>
                      <div className="text-xs font-semibold text-[#107E3E]">
                        Employee ID Assigned & Onboarding Active
                      </div>
                      <div className="text-sm font-mono font-bold text-[#1D2D3E] mt-0.5">
                        {candidate.onboarding.employeeId} ·{' '}
                        {candidate.onboarding.workEmail}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onJumpToOnboarding(candidate.id)}
                      className="px-3 py-1.5 text-xs font-semibold text-white bg-[#107E3E] hover:bg-[#0B5F2E] rounded-md whitespace-nowrap cursor-pointer"
                    >
                      Open Onboarding
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: RESUME SCREENING & SCORING */}
          {activeTab === 'screening' && (
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-base font-semibold text-[#1D2D3E]">
                    Resume Screening & Scoring Evaluation
                  </h3>
                  <p className="text-xs text-[#556B82] mt-0.5">
                    Assess SAP domain match, verify academic/experience
                    eligibility, and record screener recommendation.
                  </p>
                </div>
                {candidate.screening && (
                  <span className="text-xs font-mono text-[#107E3E] font-semibold">
                    Screened {candidate.screening.screenedAt}
                  </span>
                )}
              </div>

              {screeningError && (
                <div
                  role="alert"
                  className="p-3 rounded-md bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C]"
                >
                  {screeningError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 bg-[#F8FAFC] border border-[#E5E9F0] rounded-md p-5">
                <div>
                  <div className="flex items-center justify-between text-xs font-semibold text-[#354A5F] mb-2">
                    <label htmlFor="scr-score">Resume Evaluation Score</label>
                    <span className="font-mono text-base text-[#0A6ED1] tabular-nums">
                      {resumeScore} / 100
                    </span>
                  </div>
                  <input
                    id="scr-score"
                    type="range"
                    min={0}
                    max={100}
                    value={resumeScore}
                    onChange={(e) => setResumeScore(Number(e.target.value))}
                    className="w-full accent-[#0A6ED1] cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-[#556B82] mt-1 tabular-nums">
                    <span>0</span>
                    <span>Cutoff: 75</span>
                    <span>100</span>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs font-semibold text-[#354A5F] mb-2">
                    <label htmlFor="scr-match">Role Skill Match %</label>
                    <span className="font-mono text-base text-[#1D2D3E] tabular-nums">
                      {skillMatchPct}%
                    </span>
                  </div>
                  <input
                    id="scr-match"
                    type="range"
                    min={0}
                    max={100}
                    value={skillMatchPct}
                    onChange={(e) => setSkillMatchPct(Number(e.target.value))}
                    className="w-full accent-[#0A6ED1] cursor-pointer"
                  />
                  <div className="text-[11px] text-[#556B82] mt-1">
                    Requisition skills:{' '}
                    {requisition?.skillsRequired.join(', ') ||
                      candidate.skills.join(', ')}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="scr-rec"
                    className="block text-xs font-semibold text-[#354A5F] mb-1.5"
                  >
                    Screening Recommendation
                  </label>
                  <select
                    id="scr-rec"
                    value={recommendation}
                    onChange={(e) =>
                      setRecommendation(
                        e.target.value as 'Proceed' | 'Hold' | 'Reject'
                      )
                    }
                    className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-md bg-white text-[#1D2D3E]"
                  >
                    <option value="Proceed">Proceed to Interviews</option>
                    <option value="Hold">Keep on Hold</option>
                    <option value="Reject">Do Not Advance</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="scr-by"
                    className="block text-xs font-semibold text-[#354A5F] mb-1.5"
                  >
                    Screened By
                  </label>
                  <input
                    id="scr-by"
                    type="text"
                    value={screenedBy}
                    onChange={(e) => setScreenedBy(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-md bg-white text-[#1D2D3E]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="inline-flex items-center gap-2.5 text-sm text-[#1D2D3E] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={eligibilityVerified}
                      onChange={(e) => setEligibilityVerified(e.target.checked)}
                      className="w-4 h-4 accent-[#0A6ED1]"
                    />
                    <span>
                      Eligibility & notice period / campus CGPA criteria verified
                      against requisition {candidate.requisitionId}
                    </span>
                  </label>
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="scr-notes"
                    className="block text-xs font-semibold text-[#354A5F] mb-1.5"
                  >
                    Screener Assessment Notes *
                  </label>
                  <textarea
                    id="scr-notes"
                    rows={3}
                    value={screenerNotes}
                    onChange={(e) => setScreenerNotes(e.target.value)}
                    placeholder="Summarize SAP module experience, certification status, compensation alignment..."
                    className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-md bg-white text-[#1D2D3E]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => submitScreening(false)}
                  className="px-4 py-2 text-sm font-medium text-[#0A6ED1] border border-[#0A6ED1] hover:bg-[#EBF5FF] rounded-md cursor-pointer"
                >
                  Save Score Only
                </button>
                <button
                  type="button"
                  onClick={() => submitScreening(true)}
                  className="px-4 py-2 text-sm font-semibold text-white bg-[#0A6ED1] hover:bg-[#085CAF] rounded-md cursor-pointer"
                >
                  {candidate.stage === 'Applied'
                    ? 'Save & Advance to Screened'
                    : 'Update Screening Evaluation'}
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: INTERVIEWS & EVALUATION FEEDBACK */}
          {activeTab === 'interviews' && (
            <div className="space-y-6">
              {/* Schedule New Round */}
              <form
                onSubmit={submitSchedule}
                className="bg-[#F8FAFC] border border-[#E5E9F0] rounded-md p-5 space-y-4"
              >
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#0A6ED1]" />
                  <h3 className="text-sm font-semibold text-[#1D2D3E]">
                    Schedule Interview Round
                  </h3>
                </div>

                {scheduleError && (
                  <p className="text-xs text-[#DC2626]">{scheduleError}</p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label
                      htmlFor="int-round"
                      className="block text-[11px] font-semibold text-[#475E75] mb-1"
                    >
                      Round Name
                    </label>
                    <select
                      id="int-round"
                      value={roundName}
                      onChange={(e) => setRoundName(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-sm border border-[#CBD5E1] rounded-md bg-white"
                    >
                      <option value="Technical Round 1">
                        Technical Round 1
                      </option>
                      <option value="Functional Deep-Dive">
                        Functional Deep-Dive
                      </option>
                      <option value="Campus Panel Evaluation">
                        Campus Panel Evaluation
                      </option>
                      <option value="Managerial / HR Round">
                        Managerial / HR Round
                      </option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="int-date"
                      className="block text-[11px] font-semibold text-[#475E75] mb-1"
                    >
                      Date
                    </label>
                    <input
                      id="int-date"
                      type="date"
                      value={scheduledDate}
                      onChange={(e) => setScheduledDate(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-sm border border-[#CBD5E1] rounded-md bg-white tabular-nums"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="int-time"
                      className="block text-[11px] font-semibold text-[#475E75] mb-1"
                    >
                      Time Slot
                    </label>
                    <select
                      id="int-time"
                      value={scheduledTime}
                      onChange={(e) => setScheduledTime(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-sm border border-[#CBD5E1] rounded-md bg-white"
                    >
                      <option value="10:00 AM">10:00 AM</option>
                      <option value="11:00 AM">11:00 AM</option>
                      <option value="02:00 PM">02:00 PM</option>
                      <option value="03:30 PM">03:30 PM</option>
                      <option value="05:00 PM">05:00 PM</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="int-panel"
                      className="block text-[11px] font-semibold text-[#475E75] mb-1"
                    >
                      Interviewer / Panelist
                    </label>
                    <input
                      id="int-panel"
                      type="text"
                      value={interviewer}
                      onChange={(e) => setInterviewer(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-sm border border-[#CBD5E1] rounded-md bg-white"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="int-mode"
                      className="block text-[11px] font-semibold text-[#475E75] mb-1"
                    >
                      Interview Mode
                    </label>
                    <select
                      id="int-mode"
                      value={mode}
                      onChange={(e) =>
                        setMode(
                          e.target.value as
                            | 'MS Teams'
                            | 'In-Person (Noida HQ)'
                            | 'Campus Panel'
                        )
                      }
                      className="w-full px-2.5 py-1.5 text-sm border border-[#CBD5E1] rounded-md bg-white"
                    >
                      <option value="MS Teams">MS Teams</option>
                      <option value="In-Person (Noida HQ)">
                        In-Person (Noida HQ)
                      </option>
                      <option value="Campus Panel">Campus Panel</option>
                    </select>
                  </div>

                  <div className="flex items-end">
                    <button
                      type="submit"
                      className="w-full py-1.5 px-3 text-sm font-semibold text-white bg-[#0A6ED1] hover:bg-[#085CAF] rounded-md cursor-pointer"
                    >
                      Schedule Interview
                    </button>
                  </div>
                </div>
              </form>

              {/* Existing Interview Rounds & Evaluation Feedback */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-[#1D2D3E]">
                  Interview Rounds & Evaluation Feedback
                </h3>

                {candidate.interviews.length === 0 ? (
                  <p className="text-sm text-[#556B82] py-6 text-center border border-dashed border-[#D9E2EC] rounded-md">
                    No interviews scheduled yet. Use the scheduler above to book
                    Round 1.
                  </p>
                ) : (
                  candidate.interviews.map((round) => {
                    const isEvaluating = evaluatingRoundId === round.id;

                    return (
                      <div
                        key={round.id}
                        className="border border-[#D9E2EC] rounded-md p-4 space-y-3 bg-white"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <div className="text-sm font-semibold text-[#1D2D3E]">
                              {round.roundName}
                            </div>
                            <div className="text-xs text-[#556B82] mt-0.5 flex flex-wrap items-center gap-1.5">
                              <span className="tabular-nums">
                                {round.scheduledDate} · {round.scheduledTime}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>Panel: {round.interviewer}</span>
                              <span aria-hidden="true">·</span>
                              <span>{round.mode}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <span
                              className={`text-xs font-semibold ${
                                round.status === 'Completed'
                                  ? 'text-[#107E3E]'
                                  : 'text-[#B45309]'
                              }`}
                            >
                              {round.status}
                              {round.verdict ? ` · ${round.verdict}` : ''}
                            </span>
                            {round.status === 'Scheduled' && !isEvaluating && (
                              <button
                                type="button"
                                onClick={() => setEvaluatingRoundId(round.id)}
                                className="px-3 py-1 text-xs font-semibold text-[#0A6ED1] border border-[#0A6ED1] hover:bg-[#EBF5FF] rounded cursor-pointer"
                              >
                                Enter Feedback
                              </button>
                            )}
                          </div>
                        </div>

                        {round.status === 'Completed' && (
                          <div className="pt-3 border-t border-[#E5E9F0] space-y-2">
                            <div className="flex flex-wrap gap-6 text-xs text-[#354A5F] tabular-nums">
                              <span>
                                Technical:{' '}
                                <strong className="text-[#1D2D3E]">
                                  {round.technicalRating}/5
                                </strong>
                              </span>
                              <span>
                                SAP Domain:{' '}
                                <strong className="text-[#1D2D3E]">
                                  {round.sapDomainRating}/5
                                </strong>
                              </span>
                              <span>
                                Communication:{' '}
                                <strong className="text-[#1D2D3E]">
                                  {round.communicationRating}/5
                                </strong>
                              </span>
                            </div>
                            <p className="text-sm text-[#354A5F]">
                              {round.feedback}
                            </p>
                          </div>
                        )}

                        {isEvaluating && (
                          <div className="pt-3 border-t border-[#E5E9F0] space-y-3">
                            {evalError && (
                              <p className="text-xs text-[#DC2626]">
                                {evalError}
                              </p>
                            )}

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              {[
                                {
                                  label: 'Technical Depth',
                                  val: techRating,
                                  set: setTechRating,
                                },
                                {
                                  label: 'SAP / Functional Fit',
                                  val: sapRating,
                                  set: setSapRating,
                                },
                                {
                                  label: 'Communication',
                                  val: commRating,
                                  set: setCommRating,
                                },
                              ].map((metric) => (
                                <div key={metric.label}>
                                  <div className="text-[11px] font-semibold text-[#475E75] mb-1">
                                    {metric.label} ({metric.val}/5)
                                  </div>
                                  <div className="flex items-center gap-1">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                      <button
                                        key={star}
                                        type="button"
                                        aria-label={`${metric.label} ${star} out of 5`}
                                        onClick={() => metric.set(star)}
                                        className="p-1 cursor-pointer"
                                      >
                                        <Star
                                          className={`w-4 h-4 ${
                                            star <= metric.val
                                              ? 'fill-[#0A6ED1] text-[#0A6ED1]'
                                              : 'text-[#CBD5E1]'
                                          }`}
                                        />
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              ))}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              <div>
                                <label className="block text-[11px] font-semibold text-[#475E75] mb-1">
                                  Panel Verdict
                                </label>
                                <select
                                  value={evalVerdict}
                                  onChange={(e) =>
                                    setEvalVerdict(
                                      e.target.value as InterviewVerdict
                                    )
                                  }
                                  className="w-full px-2.5 py-1.5 text-sm border border-[#CBD5E1] rounded-md bg-white"
                                >
                                  <option value="Strong Hire">
                                    Strong Hire
                                  </option>
                                  <option value="Hire">Hire</option>
                                  <option value="Hold">Hold</option>
                                  <option value="No Hire">No Hire</option>
                                </select>
                              </div>
                              <div className="sm:col-span-2">
                                <label className="block text-[11px] font-semibold text-[#475E75] mb-1">
                                  Evaluation Feedback *
                                </label>
                                <textarea
                                  rows={2}
                                  value={evalFeedback}
                                  onChange={(e) =>
                                    setEvalFeedback(e.target.value)
                                  }
                                  placeholder="Enter strengths, SAP scenario performance, and hiring recommendation..."
                                  className="w-full px-2.5 py-1.5 text-sm border border-[#CBD5E1] rounded-md bg-white"
                                />
                              </div>
                            </div>

                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setEvaluatingRoundId(null)}
                                className="px-3 py-1.5 text-xs font-medium text-[#556B82] border border-[#CBD5E1] rounded cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => submitEvaluation(round.id, true)}
                                className="px-4 py-1.5 text-xs font-semibold text-white bg-[#0A6ED1] hover:bg-[#085CAF] rounded cursor-pointer"
                              >
                                Submit Evaluation & Mark Interviewed
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* TAB 4: OFFER LETTER GENERATION & APPROVAL STATUS TOGGLE */}
          {activeTab === 'offer' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h3 className="text-base font-semibold text-[#1D2D3E]">
                    Offer Letter Generation & Approval Workflow
                  </h3>
                  <p className="text-xs text-[#556B82] mt-0.5">
                    Configure compensation package, toggle HR/Practice approval
                    status, and generate formal Orane Consulting offer letter.
                  </p>
                </div>

                {candidate.offer && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0A6ED1] border border-[#0A6ED1] hover:bg-[#EBF5FF] rounded-md cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Print Offer</span>
                    </button>
                  </div>
                )}
              </div>

              {offerError && (
                <div
                  role="alert"
                  className="p-3 rounded-md bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C]"
                >
                  {offerError}
                </div>
              )}

              {/* Offer Parameters Form */}
              <div className="bg-[#F8FAFC] border border-[#E5E9F0] rounded-md p-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label
                    htmlFor="off-desig"
                    className="block text-[11px] font-semibold text-[#475E75] mb-1"
                  >
                    Offered Designation *
                  </label>
                  <input
                    id="off-desig"
                    type="text"
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    className="w-full px-3 py-1.5 text-sm border border-[#CBD5E1] rounded-md bg-white"
                  />
                </div>

                <div>
                  <label
                    htmlFor="off-ctc"
                    className="block text-[11px] font-semibold text-[#475E75] mb-1"
                  >
                    Annual Fixed CTC (₹ LPA) *
                  </label>
                  <input
                    id="off-ctc"
                    type="number"
                    step="0.1"
                    value={ctcLpa}
                    onChange={(e) => setCtcLpa(e.target.value)}
                    className="w-full px-3 py-1.5 text-sm border border-[#CBD5E1] rounded-md bg-white tabular-nums"
                  />
                </div>

                <div>
                  <label
                    htmlFor="off-bonus"
                    className="block text-[11px] font-semibold text-[#475E75] mb-1"
                  >
                    Joining Bonus (₹ LPA)
                  </label>
                  <input
                    id="off-bonus"
                    type="number"
                    step="0.05"
                    value={joiningBonusLpa}
                    onChange={(e) => setJoiningBonusLpa(e.target.value)}
                    className="w-full px-3 py-1.5 text-sm border border-[#CBD5E1] rounded-md bg-white tabular-nums"
                  />
                </div>

                <div>
                  <label
                    htmlFor="off-join"
                    className="block text-[11px] font-semibold text-[#475E75] mb-1"
                  >
                    Target Joining Date *
                  </label>
                  <input
                    id="off-join"
                    type="date"
                    value={joiningDate}
                    onChange={(e) => setJoiningDate(e.target.value)}
                    className="w-full px-3 py-1.5 text-sm border border-[#CBD5E1] rounded-md bg-white tabular-nums"
                  />
                </div>

                <div>
                  <label
                    htmlFor="off-loc"
                    className="block text-[11px] font-semibold text-[#475E75] mb-1"
                  >
                    Work Location *
                  </label>
                  <input
                    id="off-loc"
                    type="text"
                    value={workLocation}
                    onChange={(e) => setWorkLocation(e.target.value)}
                    className="w-full px-3 py-1.5 text-sm border border-[#CBD5E1] rounded-md bg-white"
                  />
                </div>

                <div>
                  <label
                    htmlFor="off-mgr"
                    className="block text-[11px] font-semibold text-[#475E75] mb-1"
                  >
                    Reporting Manager *
                  </label>
                  <input
                    id="off-mgr"
                    type="text"
                    value={reportingManager}
                    onChange={(e) => setReportingManager(e.target.value)}
                    className="w-full px-3 py-1.5 text-sm border border-[#CBD5E1] rounded-md bg-white"
                  />
                </div>

                <div className="sm:col-span-3 flex flex-wrap items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => submitOffer(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#0A6ED1] hover:bg-[#085CAF] rounded-md cursor-pointer"
                  >
                    <FileText className="w-4 h-4" />
                    <span>
                      {candidate.offer
                        ? 'Update & Regenerate Offer Letter'
                        : 'Generate Offer Letter & Move to Offered'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Approval Status Toggle Control */}
              {candidate.offer && (
                <div className="border border-[#D9E2EC] rounded-md p-4 bg-white space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-[#0A6ED1]" />
                      <span className="text-sm font-semibold text-[#1D2D3E]">
                        Offer Approval Status Toggle
                      </span>
                    </div>
                    <span className="text-xs text-[#556B82] font-mono">
                      {candidate.offer.offerId}
                      {candidate.offer.approvedBy
                        ? ` · Approved by ${candidate.offer.approvedBy}`
                        : ''}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-[#F5F7FA] border border-[#E5E9F0] rounded-md">
                    {approvalStages.map((status) => {
                      const isActive =
                        candidate.offer?.approvalStatus === status;
                      return (
                        <button
                          key={status}
                          type="button"
                          onClick={() =>
                            onToggleOfferApproval(candidate.id, status)
                          }
                          className={`py-2 px-2 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                            isActive
                              ? status === 'Issued' || status === 'Approved'
                                ? 'bg-[#107E3E] text-white font-semibold'
                                : 'bg-[#0A6ED1] text-white font-semibold'
                              : 'text-[#475E75] hover:text-[#1D2D3E] hover:bg-white'
                          }`}
                        >
                          {status}
                        </button>
                      );
                    })}
                  </div>

                  {candidate.stage === 'Offered' && (
                    <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E9F0]">
                      <p className="text-xs text-[#556B82]">
                        Once candidate signs the issued offer, convert to Hired
                        to trigger automated Employee ID & Onboarding.
                      </p>
                      <button
                        type="button"
                        onClick={() => onMarkHired(candidate.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#107E3E] hover:bg-[#0B5F2E] rounded-md cursor-pointer whitespace-nowrap"
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>Mark Offer Accepted (Move to Hired)</span>
                      </button>
                    </div>
                  )}

                  {candidate.stage === 'Hired' && (
                    <div className="pt-2 flex items-center justify-between gap-3 border-t border-[#E5E9F0]">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#107E3E]">
                        <CheckCircle2 className="w-4 h-4" />
                        Candidate is Hired and active in Onboarding
                      </span>
                      <button
                        type="button"
                        onClick={() => onJumpToOnboarding(candidate.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0A6ED1] border border-[#0A6ED1] hover:bg-[#EBF5FF] rounded-md cursor-pointer"
                      >
                        <ClipboardCheck className="w-3.5 h-3.5" />
                        <span>Go to Onboarding Checklist</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Formal Offer Letter Preview Document */}
              {(showOfferPreview || candidate.offer) && candidate.offer && (
                <div className="printable-offer border border-[#CBD5E1] rounded-md bg-white p-6 sm:p-8 space-y-5 text-sm text-[#1D2D3E]">
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#D9E2EC]">
                    <div>
                      <div className="text-base font-bold text-[#0A6ED1] font-display">
                        Orane Consulting Pvt. Ltd.
                      </div>
                      <div className="text-xs text-[#556B82] mt-0.5">
                        SAP Gold Partner · Enterprise Digital Transformation ·
                        Noida / Bengaluru / Mumbai
                      </div>
                    </div>
                    <div className="text-right text-xs text-[#556B82] font-mono tabular-nums">
                      <div>Ref: {candidate.offer.offerId}</div>
                      <div>Date: {candidate.offer.generatedAt}</div>
                      <div className="font-semibold text-[#0A6ED1]">
                        Status: {candidate.offer.approvalStatus}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 leading-relaxed">
                    <p>
                      Dear <strong>{candidate.name}</strong>,
                    </p>
                    <p>
                      Following your recent evaluations for requisition{' '}
                      <span className="font-mono">{candidate.requisitionId}</span>{' '}
                      ({candidate.hiringTrack} Hiring Track), we are pleased to
                      extend an offer of employment with{' '}
                      <strong>Orane Consulting</strong> as{' '}
                      <strong>{candidate.offer.designation}</strong>.
                    </p>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-3 px-4 bg-[#F8FAFC] border border-[#E5E9F0] rounded text-xs">
                      <div>
                        <div className="text-[#556B82]">Annual Fixed CTC</div>
                        <div className="font-bold text-[#1D2D3E] text-sm mt-0.5 tabular-nums font-mono">
                          ₹{candidate.offer.ctcLpa.toFixed(2)} LPA
                        </div>
                      </div>
                      <div>
                        <div className="text-[#556B82]">Joining Bonus</div>
                        <div className="font-bold text-[#1D2D3E] text-sm mt-0.5 tabular-nums font-mono">
                          ₹{candidate.offer.joiningBonusLpa.toFixed(2)} LPA
                        </div>
                      </div>
                      <div>
                        <div className="text-[#556B82]">Joining Date</div>
                        <div className="font-bold text-[#1D2D3E] text-sm mt-0.5 tabular-nums font-mono">
                          {candidate.offer.joiningDate}
                        </div>
                      </div>
                      <div>
                        <div className="text-[#556B82]">Base Location</div>
                        <div className="font-bold text-[#1D2D3E] text-sm mt-0.5">
                          {candidate.offer.workLocation}
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-[#475E75]">
                      You will report to{' '}
                      <strong>{candidate.offer.reportingManager}</strong>. This
                      offer is subject to standard background verification and
                      completion of pre-joining documentation in Orane TalentHub
                      Onboarding.
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#E5E9F0] flex flex-wrap items-center justify-between gap-4 text-xs text-[#556B82]">
                    <div>
                      <div className="font-semibold text-[#1D2D3E]">
                        Authorized Signatory — Talent & People Operations
                      </div>
                      <div>Orane Consulting Pvt. Ltd.</div>
                    </div>
                    <div className="text-right">
                      <div>
                        Approval:{' '}
                        <strong className="text-[#1D2D3E]">
                          {candidate.offer.approvalStatus}
                        </strong>
                      </div>
                      {candidate.offer.approvedBy && (
                        <div>Verified by {candidate.offer.approvedBy}</div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
