import { useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import {
  CandidateDetailDrawer,
  DrawerTab,
} from './components/CandidateDetailDrawer';
import { CandidatesView } from './components/CandidatesView';
import { NewCandidateModal } from './components/NewCandidateModal';
import { NewRequisitionModal } from './components/NewRequisitionModal';
import { OnboardingView } from './components/OnboardingView';
import { OverviewDashboard } from './components/OverviewDashboard';
import { ReportsView } from './components/ReportsView';
import { RequisitionsView } from './components/RequisitionsView';
import { TopNav } from './components/TopNav';
import {
  INITIAL_CANDIDATES,
  INITIAL_REQUISITIONS,
  createDefaultOnboardingChecklist,
} from './data/seedData';
import {
  Candidate,
  HiringTrack,
  InterviewRound,
  JobRequisition,
  NavSection,
  OfferApprovalStatus,
  OfferDetails,
  OnboardingTask,
  PipelineStage,
  RequisitionStatus,
  ScreeningEvaluation,
  SourceChannel,
} from './types/recruitment';
import {
  generateEmployeeId,
  generateSapUserId,
  generateWorkEmail,
} from './utils/recruitmentHelpers';

const STORAGE_KEYS = {
  requisitions: 'orane_talenthub_reqs_v1',
  candidates: 'orane_talenthub_cands_v1',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [requisitions, setRequisitions] = useState<JobRequisition[]>(() =>
    loadFromStorage(STORAGE_KEYS.requisitions, INITIAL_REQUISITIONS)
  );
  const [candidates, setCandidates] = useState<Candidate[]>(() =>
    loadFromStorage(STORAGE_KEYS.candidates, INITIAL_CANDIDATES)
  );

  // Overview & Candidates filter states
  const [overviewTrack, setOverviewTrack] = useState<'All' | HiringTrack>('All');
  const [candSearch, setCandSearch] = useState('');
  const [candTrack, setCandTrack] = useState<'All' | HiringTrack>('All');
  const [candStage, setCandStage] = useState<'All' | PipelineStage>('All');
  const [candReq, setCandReq] = useState<string>('All');
  const [candSource, setCandSource] = useState<'All' | SourceChannel>('All');

  // Modals & Drawers
  const [isNewReqOpen, setIsNewReqOpen] = useState(false);
  const [isNewCandOpen, setIsNewCandOpen] = useState(false);
  const [drawerCandidateId, setDrawerCandidateId] = useState<string | null>(
    null
  );
  const [drawerTab, setDrawerTab] = useState<DrawerTab>('profile');
  const [selectedOnboardingId, setSelectedOnboardingId] = useState<
    string | null
  >(null);

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.requisitions,
        JSON.stringify(requisitions)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [requisitions]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.candidates,
        JSON.stringify(candidates)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [candidates]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const drawerCandidate =
    candidates.find((c) => c.id === drawerCandidateId) || null;
  const drawerRequisition = drawerCandidate
    ? requisitions.find((r) => r.id === drawerCandidate.requisitionId)
    : undefined;

  // Functionality 1: Create Requisition
  const handleCreateRequisition = (req: JobRequisition) => {
    setRequisitions((prev) => [req, ...prev]);
    setActiveSection('requisitions');
    showToast(`Published requisition ${req.id} (${req.title})`);
  };

  const handleUpdateReqStatus = (reqId: string, status: RequisitionStatus) => {
    setRequisitions((prev) =>
      prev.map((r) => (r.id === reqId ? { ...r, status } : r))
    );
    showToast(`Requisition ${reqId} marked as ${status}`);
  };

  // Functionality 2: Add Application & Screening / Scoring
  const handleCreateCandidate = (cand: Candidate) => {
    setCandidates((prev) => [cand, ...prev]);
    setActiveSection('candidates');
    setCandStage('Applied');
    showToast(`Submitted ${cand.name} (${cand.id}) to Applied stage`);
  };

  const handleSaveScreening = (
    candidateId: string,
    screening: ScreeningEvaluation,
    advanceToScreened: boolean
  ) => {
    setCandidates((prev) =>
      prev.map((c) => {
        if (c.id !== candidateId) return c;
        const shouldAdvance = advanceToScreened && c.stage === 'Applied';
        return {
          ...c,
          screening,
          stage: shouldAdvance ? 'Screened' : c.stage,
          stageDurations: shouldAdvance
            ? {
                ...c.stageDurations,
                screenedDays: Math.max(1, c.stageDurations.screenedDays || 2),
              }
            : c.stageDurations,
        };
      })
    );
    showToast(
      advanceToScreened
        ? 'Screening score saved and candidate advanced to Screened'
        : 'Screening score updated'
    );
  };

  // Functionality 3: Schedule Interview & Submit Evaluation Feedback
  const handleScheduleInterview = (
    candidateId: string,
    round: InterviewRound
  ) => {
    setCandidates((prev) =>
      prev.map((c) => {
        if (c.id !== candidateId) return c;
        const nextStage: PipelineStage =
          c.stage === 'Applied' || c.stage === 'Screened'
            ? 'Interviewed'
            : c.stage;
        return {
          ...c,
          stage: nextStage,
          interviews: [...c.interviews, round],
          stageDurations:
            nextStage === 'Interviewed' && c.stageDurations.interviewedDays === 0
              ? { ...c.stageDurations, interviewedDays: 4 }
              : c.stageDurations,
        };
      })
    );
    showToast(`Scheduled ${round.roundName} with ${round.interviewer}`);
  };

  const handleEvaluateInterview = (
    candidateId: string,
    roundId: string,
    evaluation: Partial<InterviewRound>,
    advanceToInterviewed: boolean
  ) => {
    setCandidates((prev) =>
      prev.map((c) => {
        if (c.id !== candidateId) return c;
        const nextStage: PipelineStage =
          advanceToInterviewed &&
          (c.stage === 'Applied' || c.stage === 'Screened')
            ? 'Interviewed'
            : c.stage;
        return {
          ...c,
          stage: nextStage,
          interviews: c.interviews.map((r) =>
            r.id === roundId ? { ...r, ...evaluation } : r
          ),
          stageDurations:
            nextStage === 'Interviewed' && c.stageDurations.interviewedDays === 0
              ? { ...c.stageDurations, interviewedDays: 5 }
              : c.stageDurations,
        };
      })
    );
    showToast('Interview evaluation recorded');
  };

  // Functionality 4: Offer Letter Generation & Approval Status Toggle
  const handleSaveOffer = (
    candidateId: string,
    offer: OfferDetails,
    advanceToOffered: boolean
  ) => {
    setCandidates((prev) =>
      prev.map((c) => {
        if (c.id !== candidateId) return c;
        const nextStage: PipelineStage =
          advanceToOffered && c.stage !== 'Hired' ? 'Offered' : c.stage;
        return {
          ...c,
          stage: nextStage,
          offer,
          onboarding: c.onboarding || {
            checklist: createDefaultOnboardingChecklist(c.hiringTrack),
          },
          stageDurations:
            nextStage === 'Offered' && c.stageDurations.offeredDays === 0
              ? { ...c.stageDurations, offeredDays: 3 }
              : c.stageDurations,
        };
      })
    );
    showToast(`Offer letter ${offer.offerId} generated`);
  };

  const handleToggleOfferApproval = (
    candidateId: string,
    status: OfferApprovalStatus
  ) => {
    setCandidates((prev) =>
      prev.map((c) => {
        if (c.id !== candidateId || !c.offer) return c;
        return {
          ...c,
          offer: {
            ...c.offer,
            approvalStatus: status,
            approvedBy:
              status === 'Approved' || status === 'Issued'
                ? 'VP Talent & Practice Head'
                : undefined,
          },
        };
      })
    );
    showToast(`Offer approval status updated to ${status}`);
  };

  const handleMarkHired = (candidateId: string) => {
    setCandidates((prev) =>
      prev.map((c) => {
        if (c.id !== candidateId) return c;
        return {
          ...c,
          stage: 'Hired',
          offer: c.offer
            ? { ...c.offer, approvalStatus: 'Issued' }
            : undefined,
          onboarding: c.onboarding || {
            checklist: createDefaultOnboardingChecklist(c.hiringTrack),
          },
        };
      })
    );
    showToast('Candidate marked Hired and queued for Employee ID assignment');
  };

  // Functionality 5: Automated Employee ID Assignment & Onboarding Checklist
  const handleAssignEmployeeId = (candidateId: string, buddyName: string) => {
    const newEmpId = generateEmployeeId(candidates);
    setCandidates((prev) =>
      prev.map((c) => {
        if (c.id !== candidateId) return c;
        return {
          ...c,
          stage: 'Hired',
          offer: c.offer
            ? { ...c.offer, approvalStatus: 'Issued' }
            : undefined,
          onboarding: {
            employeeId: newEmpId,
            workEmail: generateWorkEmail(c.name),
            sapUserId: generateSapUserId(c.name),
            buddyAssigned: buddyName,
            assignedAt: '2026-12-05',
            checklist:
              c.onboarding?.checklist ||
              createDefaultOnboardingChecklist(c.hiringTrack),
          },
        };
      })
    );
    showToast(`Assigned Employee ID ${newEmpId} and provisioned SAP access`);
  };

  const handleToggleOnboardingTask = (candidateId: string, taskId: string) => {
    setCandidates((prev) =>
      prev.map((c) => {
        if (c.id !== candidateId || !c.onboarding) return c;
        return {
          ...c,
          onboarding: {
            ...c.onboarding,
            checklist: c.onboarding.checklist.map((t) =>
              t.id === taskId
                ? {
                    ...t,
                    completed: !t.completed,
                    completedAt: !t.completed ? '2026-12-05' : undefined,
                  }
                : t
            ),
          },
        };
      })
    );
  };

  const handleCompleteAllOnboardingTasks = (candidateId: string) => {
    setCandidates((prev) =>
      prev.map((c) => {
        if (c.id !== candidateId || !c.onboarding) return c;
        return {
          ...c,
          onboarding: {
            ...c.onboarding,
            checklist: c.onboarding.checklist.map((t) => ({
              ...t,
              completed: true,
              completedAt: t.completedAt || '2026-12-05',
            })),
          },
        };
      })
    );
    showToast('All onboarding checklist milestones marked complete');
  };

  const handleAddCustomOnboardingTask = (
    candidateId: string,
    title: string,
    category: OnboardingTask['category'],
    owner: string
  ) => {
    setCandidates((prev) =>
      prev.map((c) => {
        if (c.id !== candidateId) return c;
        const existing = c.onboarding || {
          checklist: createDefaultOnboardingChecklist(c.hiringTrack),
        };
        const newTask: OnboardingTask = {
          id: `OB-CUSTOM-${existing.checklist.length + 1}`,
          category,
          title,
          owner,
          dueLabel: 'Day 2',
          completed: false,
        };
        return {
          ...c,
          onboarding: {
            ...existing,
            checklist: [...existing.checklist, newTask],
          },
        };
      })
    );
    showToast('Added custom onboarding task');
  };

  const handleResetDemoData = () => {
    setRequisitions(INITIAL_REQUISITIONS);
    setCandidates(INITIAL_CANDIDATES);
    setOverviewTrack('All');
    setCandSearch('');
    setCandTrack('All');
    setCandStage('All');
    setCandReq('All');
    setCandSource('All');
    showToast('Restored 22 pre-loaded candidate records & 6 SAP requisitions');
  };

  const openCandidateDrawer = (candidateId: string, tab: DrawerTab) => {
    setDrawerCandidateId(candidateId);
    setDrawerTab(tab);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA] text-[#1D2D3E]">
      <TopNav
        activeSection={activeSection}
        onNavigate={setActiveSection}
        onOpenNewRequisition={() => setIsNewReqOpen(true)}
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeSection === 'overview' && (
          <OverviewDashboard
            candidates={candidates}
            requisitions={requisitions}
            trackFilter={overviewTrack}
            onTrackFilterChange={setOverviewTrack}
            onSelectStageToCandidates={(stage) => {
              setCandStage(stage);
              setCandTrack(overviewTrack);
              setActiveSection('candidates');
            }}
            onOpenCandidateDrawer={openCandidateDrawer}
            onNavigateRequisitions={() => setActiveSection('requisitions')}
            onNavigateReports={() => setActiveSection('reports')}
            onResetDemoData={handleResetDemoData}
          />
        )}

        {activeSection === 'requisitions' && (
          <RequisitionsView
            requisitions={requisitions}
            candidates={candidates}
            onOpenCreate={() => setIsNewReqOpen(true)}
            onUpdateStatus={handleUpdateReqStatus}
            onViewCandidatesForReq={(reqId) => {
              setCandReq(reqId);
              setCandStage('All');
              setActiveSection('candidates');
            }}
          />
        )}

        {activeSection === 'candidates' && (
          <CandidatesView
            candidates={candidates}
            requisitions={requisitions}
            search={candSearch}
            onSearchChange={setCandSearch}
            trackFilter={candTrack}
            onTrackFilterChange={setCandTrack}
            stageFilter={candStage}
            onStageFilterChange={setCandStage}
            reqFilter={candReq}
            onReqFilterChange={setCandReq}
            sourceFilter={candSource}
            onSourceFilterChange={setCandSource}
            onOpenNewCandidate={() => setIsNewCandOpen(true)}
            onOpenCandidateDrawer={openCandidateDrawer}
          />
        )}

        {activeSection === 'onboarding' && (
          <OnboardingView
            candidates={candidates}
            selectedCandidateId={selectedOnboardingId}
            onSelectCandidate={setSelectedOnboardingId}
            onAssignEmployeeId={handleAssignEmployeeId}
            onToggleTask={handleToggleOnboardingTask}
            onCompleteAllTasks={handleCompleteAllOnboardingTasks}
            onAddCustomTask={handleAddCustomOnboardingTask}
          />
        )}

        {activeSection === 'reports' && <ReportsView candidates={candidates} />}
      </main>

      <footer className="border-t border-[#D9E2EC] bg-white mt-8">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#556B82]">
          <span>
            Orane Consulting · SAP SuccessFactors Recruiting & Onboarding
            Prototype
          </span>
          <span className="tabular-nums">
            {requisitions.length} Requisitions · {candidates.length} Candidate
            Records
          </span>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <NewRequisitionModal
        isOpen={isNewReqOpen}
        existingIds={requisitions.map((r) => r.id)}
        onClose={() => setIsNewReqOpen(false)}
        onCreate={handleCreateRequisition}
      />

      <NewCandidateModal
        isOpen={isNewCandOpen}
        requisitions={requisitions}
        existingIds={candidates.map((c) => c.id)}
        onClose={() => setIsNewCandOpen(false)}
        onCreate={handleCreateCandidate}
      />

      <CandidateDetailDrawer
        candidate={drawerCandidate}
        requisition={drawerRequisition}
        initialTab={drawerTab}
        onClose={() => setDrawerCandidateId(null)}
        onSaveScreening={handleSaveScreening}
        onScheduleInterview={handleScheduleInterview}
        onEvaluateInterview={handleEvaluateInterview}
        onSaveOffer={handleSaveOffer}
        onToggleOfferApproval={handleToggleOfferApproval}
        onMarkHired={handleMarkHired}
        onJumpToOnboarding={(candidateId) => {
          setDrawerCandidateId(null);
          setSelectedOnboardingId(candidateId);
          setActiveSection('onboarding');
        }}
      />

      {/* Non-blocking Confirmation Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-[#1D2D3E] text-white px-4 py-3 rounded-md border border-[#354A5F] flex items-center gap-3 text-xs font-medium shadow-sm max-w-sm"
        >
          <CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0" />
          <span className="flex-1">{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Dismiss notification"
            className="text-[#94A3B8] hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
