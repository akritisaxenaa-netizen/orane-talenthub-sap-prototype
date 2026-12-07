export type HiringTrack = 'Campus' | 'Lateral';

export type PipelineStage =
  | 'Applied'
  | 'Screened'
  | 'Interviewed'
  | 'Offered'
  | 'Hired';

export const PIPELINE_STAGES: PipelineStage[] = [
  'Applied',
  'Screened',
  'Interviewed',
  'Offered',
  'Hired',
];

export type SourceChannel =
  | 'Campus Drive'
  | 'LinkedIn'
  | 'Employee Referral'
  | 'Naukri Portal'
  | 'Executive Search';

export type RequisitionStatus = 'Open' | 'On Hold' | 'Closed';

export interface JobRequisition {
  id: string;
  title: string;
  department: string;
  hiringTrack: HiringTrack;
  location: string;
  positionsOpen: number;
  minExperience: number;
  maxExperience: number;
  compensationBand: string;
  hiringManager: string;
  status: RequisitionStatus;
  targetDate: string;
  skillsRequired: string[];
  justification: string;
  createdAt: string;
}

export interface ScreeningEvaluation {
  resumeScore: number;
  skillMatchPct: number;
  eligibilityVerified: boolean;
  recommendation: 'Proceed' | 'Hold' | 'Reject';
  screenerNotes: string;
  screenedBy: string;
  screenedAt: string;
}

export type InterviewVerdict = 'Strong Hire' | 'Hire' | 'Hold' | 'No Hire';

export interface InterviewRound {
  id: string;
  roundName: string;
  scheduledDate: string;
  scheduledTime: string;
  interviewer: string;
  mode: 'MS Teams' | 'In-Person (Noida HQ)' | 'Campus Panel';
  status: 'Scheduled' | 'Completed';
  technicalRating?: number;
  sapDomainRating?: number;
  communicationRating?: number;
  feedback?: string;
  verdict?: InterviewVerdict;
  evaluatedAt?: string;
}

export type OfferApprovalStatus =
  | 'Draft'
  | 'Pending Approval'
  | 'Approved'
  | 'Issued';

export interface OfferDetails {
  offerId: string;
  ctcLpa: number;
  joiningBonusLpa: number;
  joiningDate: string;
  workLocation: string;
  reportingManager: string;
  designation: string;
  approvalStatus: OfferApprovalStatus;
  approvedBy?: string;
  generatedAt: string;
  notes?: string;
}

export interface OnboardingTask {
  id: string;
  category: 'Documentation' | 'IT & Access' | 'SAP Systems' | 'Orientation';
  title: string;
  owner: string;
  dueLabel: string;
  completed: boolean;
  completedAt?: string;
}

export interface OnboardingRecord {
  employeeId?: string;
  workEmail?: string;
  sapUserId?: string;
  buddyAssigned?: string;
  assignedAt?: string;
  checklist: OnboardingTask[];
}

export interface StageDurations {
  appliedDays: number;
  screenedDays: number;
  interviewedDays: number;
  offeredDays: number;
}

export interface Candidate {
  id: string;
  name: string;
  email: string;
  phone: string;
  requisitionId: string;
  roleApplied: string;
  hiringTrack: HiringTrack;
  source: SourceChannel;
  stage: PipelineStage;
  appliedDate: string;
  daysInPipeline: number;
  stageDurations: StageDurations;
  currentOrgOrCampus: string;
  education: string;
  experienceYears: number;
  location: string;
  skills: string[];
  resumeSummary: string;
  screening?: ScreeningEvaluation;
  interviews: InterviewRound[];
  offer?: OfferDetails;
  onboarding?: OnboardingRecord;
}

export type NavSection =
  | 'overview'
  | 'requisitions'
  | 'candidates'
  | 'onboarding'
  | 'reports';
