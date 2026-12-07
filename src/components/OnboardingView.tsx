import React, { useEffect, useState } from 'react';
import {
  BadgeCheck,
  CheckSquare,
  IdCard,
  Plus,
  Square,
  UserCheck,
} from 'lucide-react';
import { Candidate, OnboardingTask } from '../types/recruitment';
import { StageIndicator } from './StageIndicator';

interface OnboardingViewProps {
  candidates: Candidate[];
  selectedCandidateId: string | null;
  onSelectCandidate: (candidateId: string) => void;
  onAssignEmployeeId: (candidateId: string, buddyName: string) => void;
  onToggleTask: (candidateId: string, taskId: string) => void;
  onCompleteAllTasks: (candidateId: string) => void;
  onAddCustomTask: (
    candidateId: string,
    title: string,
    category: OnboardingTask['category'],
    owner: string
  ) => void;
}

export const OnboardingView: React.FC<OnboardingViewProps> = ({
  candidates,
  selectedCandidateId,
  onSelectCandidate,
  onAssignEmployeeId,
  onToggleTask,
  onCompleteAllTasks,
  onAddCustomTask,
}) => {
  const onboardingPool = candidates.filter(
    (c) => c.stage === 'Hired' || c.stage === 'Offered'
  );

  const activeCandidate =
    onboardingPool.find((c) => c.id === selectedCandidateId) ||
    onboardingPool[0] ||
    null;

  const [buddyName, setBuddyName] = useState('Saurabh Tiwari');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskCategory, setNewTaskCategory] =
    useState<OnboardingTask['category']>('SAP Systems');
  const [newTaskOwner, setNewTaskOwner] = useState('Practice Enablement');
  const [taskError, setTaskError] = useState('');

  useEffect(() => {
    if (activeCandidate?.onboarding?.buddyAssigned) {
      setBuddyName(activeCandidate.onboarding.buddyAssigned);
    } else if (activeCandidate?.hiringTrack === 'Campus') {
      setBuddyName('Nikhil Verma');
    } else {
      setBuddyName('Saurabh Tiwari');
    }
    setTaskError('');
  }, [activeCandidate?.id]);

  const checklist = activeCandidate?.onboarding?.checklist || [];
  const completedCount = checklist.filter((t) => t.completed).length;
  const progressPct =
    checklist.length > 0
      ? Math.round((completedCount / checklist.length) * 100)
      : 0;

  const categories: OnboardingTask['category'][] = [
    'Documentation',
    'IT & Access',
    'SAP Systems',
    'Orientation',
  ];

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCandidate) return;
    if (newTaskTitle.trim().length < 5) {
      setTaskError('Enter an onboarding task description (min 5 characters).');
      return;
    }
    setTaskError('');
    onAddCustomTask(
      activeCandidate.id,
      newTaskTitle.trim(),
      newTaskCategory,
      newTaskOwner.trim() || 'HR Operations'
    );
    setNewTaskTitle('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1D2D3E] tracking-tight">
          Automated Onboarding & Employee ID Provisioning
        </h1>
        <p className="text-sm text-[#556B82] mt-1">
          Assign Orane Employee IDs, provision SAP SuccessFactors & corporate
          credentials, and track Day-1 readiness
        </p>
      </div>

      {onboardingPool.length === 0 ? (
        <div className="bg-white border border-[#D9E2EC] rounded-lg p-12 text-center">
          <p className="text-sm font-semibold text-[#1D2D3E]">
            No candidates currently in Offered or Hired stages
          </p>
          <p className="text-xs text-[#556B82] mt-1">
            Generate and approve an offer in Candidates to initiate automated
            onboarding.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Queue: Offered & Hired Candidates */}
          <aside className="lg:col-span-4 bg-white border border-[#D9E2EC] rounded-lg overflow-hidden">
            <div className="px-4 py-3 border-b border-[#E5E9F0] bg-[#F8FAFC] flex items-center justify-between">
              <span className="text-xs font-semibold text-[#354A5F]">
                Pre-Boarding & Hired Queue
              </span>
              <span className="text-xs font-mono text-[#0A6ED1] font-semibold tabular-nums">
                {onboardingPool.length} total
              </span>
            </div>

            <div className="divide-y divide-[#E5E9F0]">
              {onboardingPool.map((cand) => {
                const isSelected = activeCandidate?.id === cand.id;
                const tasks = cand.onboarding?.checklist || [];
                const done = tasks.filter((t) => t.completed).length;

                return (
                  <button
                    key={cand.id}
                    type="button"
                    onClick={() => onSelectCandidate(cand.id)}
                    className={`w-full text-left p-4 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#EBF5FF]'
                        : 'bg-white hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-semibold text-[#1D2D3E]">
                          {cand.name}
                        </div>
                        <div className="text-xs text-[#556B82] mt-0.5">
                          {cand.roleApplied} · {cand.hiringTrack}
                        </div>
                      </div>
                      <StageIndicator stage={cand.stage} />
                    </div>

                    <div className="mt-2.5 flex items-center justify-between text-xs">
                      <span className="font-mono text-[#0A6ED1] font-medium">
                        {cand.onboarding?.employeeId
                          ? cand.onboarding.employeeId
                          : 'ID Unassigned'}
                      </span>
                      <span className="text-[#556B82] tabular-nums">
                        {done}/{tasks.length} tasks
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right Workspace: Employee ID Assignment & Automated Checklist */}
          {activeCandidate && (
            <section className="lg:col-span-8 space-y-6">
              {/* Employee ID & Provisioning Panel */}
              <div className="bg-white border border-[#D9E2EC] rounded-lg p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#E5E9F0]">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h2 className="text-lg font-bold text-[#1D2D3E]">
                        {activeCandidate.name}
                      </h2>
                      <StageIndicator stage={activeCandidate.stage} />
                    </div>
                    <div className="text-xs text-[#556B82] mt-1 flex flex-wrap items-center gap-1.5">
                      <span>{activeCandidate.roleApplied}</span>
                      <span aria-hidden="true">·</span>
                      <span>{activeCandidate.hiringTrack} Track</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        Joining{' '}
                        {activeCandidate.offer?.joiningDate || 'TBD'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {activeCandidate.offer?.workLocation ||
                          activeCandidate.location}
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-[11px] text-[#556B82]">
                      Checklist Completion
                    </div>
                    <div className="text-xl font-bold text-[#0A6ED1] font-mono tabular-nums">
                      {progressPct}% ({completedCount}/{checklist.length})
                    </div>
                  </div>
                </div>

                {activeCandidate.onboarding?.employeeId ? (
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 bg-[#F4F9FF] border border-[#BFDBFE] rounded-md p-4">
                    <div>
                      <div className="text-[11px] text-[#475E75] flex items-center gap-1">
                        <IdCard className="w-3.5 h-3.5 text-[#0A6ED1]" />
                        <span>Orane Employee ID</span>
                      </div>
                      <div className="text-base font-bold font-mono text-[#0A6ED1] mt-1">
                        {activeCandidate.onboarding.employeeId}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#475E75]">
                        Corporate Email
                      </div>
                      <div className="text-xs font-mono font-semibold text-[#1D2D3E] mt-1.5 break-all">
                        {activeCandidate.onboarding.workEmail}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#475E75]">
                        SAP Sandbox User
                      </div>
                      <div className="text-xs font-mono font-semibold text-[#1D2D3E] mt-1.5">
                        {activeCandidate.onboarding.sapUserId}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#475E75]">
                        Assigned Practice Buddy
                      </div>
                      <div className="text-xs font-semibold text-[#1D2D3E] mt-1.5">
                        {activeCandidate.onboarding.buddyAssigned}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-md p-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div className="space-y-2 flex-1">
                      <div className="text-xs font-semibold text-[#92400E]">
                        Employee ID Pending Assignment
                      </div>
                      <p className="text-xs text-[#78350F]">
                        Trigger automated provisioning to assign an{' '}
                        <span className="font-mono font-semibold">
                          OC-2026-XXXX
                        </span>{' '}
                        Employee ID, corporate email, SAP user ID, and promote
                        candidate to Hired.
                      </p>
                      <div className="max-w-xs pt-1">
                        <label
                          htmlFor="buddy-select"
                          className="block text-[11px] font-semibold text-[#78350F] mb-1"
                        >
                          Assign Onboarding Buddy
                        </label>
                        <input
                          id="buddy-select"
                          type="text"
                          value={buddyName}
                          onChange={(e) => setBuddyName(e.target.value)}
                          className="w-full px-2.5 py-1.5 text-xs border border-[#FCD34D] rounded bg-white text-[#1D2D3E]"
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        onAssignEmployeeId(
                          activeCandidate.id,
                          buddyName.trim() || 'Saurabh Tiwari'
                        )
                      }
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#0A6ED1] hover:bg-[#085CAF] rounded-md whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <UserCheck className="w-4 h-4" />
                      <span>Auto-Assign Employee ID & Provision</span>
                    </button>
                  </div>
                )}

                {/* Progress Bar */}
                <div>
                  <div className="h-2 w-full bg-[#E5E9F0] rounded-sm overflow-hidden">
                    <div
                      className="h-full bg-[#0A6ED1] transition-all duration-300"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Automated Onboarding Checklist */}
              <div className="bg-white border border-[#D9E2EC] rounded-lg p-6 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-[#1D2D3E]">
                      Automated Onboarding Checklist
                    </h3>
                    <p className="text-xs text-[#556B82] mt-0.5">
                      Toggle tasks as HR Operations, IT Infrastructure, and SAP
                      Basis complete each milestone
                    </p>
                  </div>

                  {completedCount < checklist.length && (
                    <button
                      type="button"
                      onClick={() => onCompleteAllTasks(activeCandidate.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#107E3E] border border-[#107E3E] hover:bg-[#ECFDF5] rounded-md cursor-pointer"
                    >
                      <BadgeCheck className="w-3.5 h-3.5" />
                      <span>Mark All Complete</span>
                    </button>
                  )}
                </div>

                <div className="space-y-5">
                  {categories.map((cat) => {
                    const catTasks = checklist.filter(
                      (t) => t.category === cat
                    );
                    if (catTasks.length === 0) return null;
                    return (
                      <div key={cat} className="space-y-2">
                        <div className="text-xs font-semibold text-[#475E75] pb-1.5 border-b border-[#E5E9F0]">
                          {cat}
                        </div>
                        <div className="divide-y divide-[#F1F5F9]">
                          {catTasks.map((task) => (
                            <button
                              key={task.id}
                              type="button"
                              onClick={() =>
                                onToggleTask(activeCandidate.id, task.id)
                              }
                              className="w-full text-left py-2.5 px-2 hover:bg-[#F8FAFC] rounded flex items-start justify-between gap-4 transition-colors cursor-pointer"
                            >
                              <div className="flex items-start gap-3">
                                {task.completed ? (
                                  <CheckSquare className="w-4 h-4 text-[#107E3E] shrink-0 mt-0.5" />
                                ) : (
                                  <Square className="w-4 h-4 text-[#899BAE] shrink-0 mt-0.5" />
                                )}
                                <div>
                                  <div
                                    className={`text-sm ${
                                      task.completed
                                        ? 'line-through text-[#6A829C]'
                                        : 'text-[#1D2D3E] font-medium'
                                    }`}
                                  >
                                    {task.title}
                                  </div>
                                  <div className="text-xs text-[#556B82] mt-0.5">
                                    Owner: {task.owner} · Due {task.dueLabel}
                                  </div>
                                </div>
                              </div>

                              <span
                                className={`text-xs font-mono whitespace-nowrap ${
                                  task.completed
                                    ? 'text-[#107E3E] font-semibold'
                                    : 'text-[#556B82]'
                                }`}
                              >
                                {task.completed
                                  ? `Done ${task.completedAt || ''}`
                                  : 'Pending'}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Add Custom Task */}
                <form
                  onSubmit={handleAddTask}
                  className="pt-4 border-t border-[#E5E9F0] space-y-2"
                >
                  <div className="text-xs font-semibold text-[#354A5F]">
                    Add Custom Practice Onboarding Task
                  </div>
                  {taskError && (
                    <p className="text-xs text-[#DC2626]">{taskError}</p>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                    <input
                      type="text"
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                      placeholder="e.g., Provision client VPN & SAP Solution Manager role"
                      className="sm:col-span-6 px-3 py-1.5 text-sm border border-[#CBD5E1] rounded-md bg-white"
                    />
                    <select
                      value={newTaskCategory}
                      onChange={(e) =>
                        setNewTaskCategory(
                          e.target.value as OnboardingTask['category']
                        )
                      }
                      className="sm:col-span-3 px-2.5 py-1.5 text-xs border border-[#CBD5E1] rounded-md bg-white"
                    >
                      <option value="Documentation">Documentation</option>
                      <option value="IT & Access">IT & Access</option>
                      <option value="SAP Systems">SAP Systems</option>
                      <option value="Orientation">Orientation</option>
                    </select>
                    <input
                      type="text"
                      value={newTaskOwner}
                      onChange={(e) => setNewTaskOwner(e.target.value)}
                      placeholder="Owner"
                      className="sm:col-span-2 px-2.5 py-1.5 text-xs border border-[#CBD5E1] rounded-md bg-white"
                    />
                    <button
                      type="submit"
                      aria-label="Add task"
                      className="sm:col-span-1 inline-flex items-center justify-center py-1.5 px-3 text-xs font-semibold text-white bg-[#0A6ED1] hover:bg-[#085CAF] rounded-md cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
