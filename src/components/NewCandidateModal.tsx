import React, { useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
import {
  Candidate,
  JobRequisition,
  SourceChannel,
} from '../types/recruitment';

interface NewCandidateModalProps {
  isOpen: boolean;
  requisitions: JobRequisition[];
  existingIds: string[];
  onClose: () => void;
  onCreate: (candidate: Candidate) => void;
}

interface CandidateErrors {
  name?: string;
  email?: string;
  phone?: string;
  requisitionId?: string;
  currentOrgOrCampus?: string;
  education?: string;
  experienceYears?: string;
  skills?: string;
  resumeSummary?: string;
}

export const NewCandidateModal: React.FC<NewCandidateModalProps> = ({
  isOpen,
  requisitions,
  existingIds,
  onClose,
  onCreate,
}) => {
  const openReqs = requisitions.filter((r) => r.status === 'Open');
  const defaultReq = openReqs[0] || requisitions[0];

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+91 ');
  const [requisitionId, setRequisitionId] = useState(defaultReq?.id || '');
  const [source, setSource] = useState<SourceChannel>('LinkedIn');
  const [currentOrgOrCampus, setCurrentOrgOrCampus] = useState('');
  const [education, setEducation] = useState('');
  const [experienceYears, setExperienceYears] = useState('2.5');
  const [location, setLocation] = useState('Noida');
  const [skillsText, setSkillsText] = useState('');
  const [resumeSummary, setResumeSummary] = useState('');
  const [errors, setErrors] = useState<CandidateErrors>({});
  const [submittedOnce, setSubmittedOnce] = useState(false);

  if (!isOpen) return null;

  const selectedReq =
    requisitions.find((r) => r.id === requisitionId) || defaultReq;

  const validate = (): CandidateErrors => {
    const next: CandidateErrors = {};
    if (name.trim().length < 3) next.name = 'Enter candidate full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    if (phone.replace(/\D/g, '').length < 10) {
      next.phone = 'Enter a valid 10+ digit contact number.';
    }
    if (!selectedReq) next.requisitionId = 'Select a target job requisition.';
    if (currentOrgOrCampus.trim().length < 2) {
      next.currentOrgOrCampus = 'Enter current employer or campus name.';
    }
    if (education.trim().length < 3) {
      next.education = 'Enter highest degree and institution.';
    }
    const exp = Number(experienceYears);
    if (Number.isNaN(exp) || exp < 0 || exp > 30) {
      next.experienceYears = 'Experience must be between 0 and 30 years.';
    }
    const parsedSkills = skillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (parsedSkills.length < 2) {
      next.skills = 'Enter at least 2 comma-separated skills.';
    }
    if (resumeSummary.trim().length < 20) {
      next.resumeSummary =
        'Provide a brief resume summary (min 20 characters) for screening.';
    }
    return next;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedOnce(true);
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0 || !selectedReq) return;

    const seqs = existingIds
      .map((id) => parseInt(id.split('-').pop() || '1000', 10))
      .filter((n) => !Number.isNaN(n));
    const nextId = seqs.length > 0 ? Math.max(...seqs) + 1 : 1023;

    const candidate: Candidate = {
      id: `CAN-${nextId}`,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      requisitionId: selectedReq.id,
      roleApplied: selectedReq.title,
      hiringTrack: selectedReq.hiringTrack,
      source,
      stage: 'Applied',
      appliedDate: '2026-12-05',
      daysInPipeline: 1,
      stageDurations: {
        appliedDays: 1,
        screenedDays: 0,
        interviewedDays: 0,
        offeredDays: 0,
      },
      currentOrgOrCampus: currentOrgOrCampus.trim(),
      education: education.trim(),
      experienceYears: Number(experienceYears),
      location: location.trim() || selectedReq.location,
      skills: skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      resumeSummary: resumeSummary.trim(),
      interviews: [],
    };

    onCreate(candidate);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-cand-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1D2D3E]/40 p-4"
    >
      <div className="bg-white border border-[#D9E2EC] rounded-lg w-full max-w-2xl max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b border-[#E5E9F0] flex items-center justify-between gap-4">
          <div>
            <h2
              id="new-cand-title"
              className="text-lg font-semibold text-[#1D2D3E]"
            >
              Submit Candidate Application
            </h2>
            <p className="text-xs text-[#556B82] mt-0.5">
              Intake new applicant into Orane TalentHub Recruiting Pipeline
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 text-[#556B82] hover:text-[#1D2D3E] rounded-md cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex-1 overflow-y-auto px-6 py-5 space-y-4"
        >
          {submittedOnce && Object.keys(errors).length > 0 && (
            <div
              role="alert"
              className="flex items-center gap-2 p-3 rounded-md bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-xs font-medium"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>
                Please complete all required application fields accurately.
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="cand-name"
                className="block text-xs font-semibold text-[#354A5F] mb-1.5"
              >
                Full Name *
              </label>
              <input
                id="cand-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Aditi Sharma"
                className={`w-full px-3 py-2 text-sm rounded-md border bg-white text-[#1D2D3E] ${
                  errors.name ? 'border-[#DC2626]' : 'border-[#CBD5E1]'
                }`}
              />
              {errors.name && (
                <p className="mt-1 text-xs text-[#DC2626]">{errors.name}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="cand-email"
                className="block text-xs font-semibold text-[#354A5F] mb-1.5"
              >
                Email Address *
              </label>
              <input
                id="cand-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="aditi.sharma@domain.com"
                className={`w-full px-3 py-2 text-sm rounded-md border bg-white text-[#1D2D3E] ${
                  errors.email ? 'border-[#DC2626]' : 'border-[#CBD5E1]'
                }`}
              />
              {errors.email && (
                <p className="mt-1 text-xs text-[#DC2626]">{errors.email}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="cand-phone"
                className="block text-xs font-semibold text-[#354A5F] mb-1.5"
              >
                Mobile Number *
              </label>
              <input
                id="cand-phone"
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={`w-full px-3 py-2 text-sm rounded-md border bg-white text-[#1D2D3E] tabular-nums ${
                  errors.phone ? 'border-[#DC2626]' : 'border-[#CBD5E1]'
                }`}
              />
              {errors.phone && (
                <p className="mt-1 text-xs text-[#DC2626]">{errors.phone}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="cand-req"
                className="block text-xs font-semibold text-[#354A5F] mb-1.5"
              >
                Job Requisition *
              </label>
              <select
                id="cand-req"
                value={requisitionId}
                onChange={(e) => {
                  const id = e.target.value;
                  setRequisitionId(id);
                  const found = requisitions.find((r) => r.id === id);
                  if (found) {
                    setSource(
                      found.hiringTrack === 'Campus'
                        ? 'Campus Drive'
                        : 'LinkedIn'
                    );
                    if (found.hiringTrack === 'Campus') {
                      setExperienceYears('0');
                    }
                  }
                }}
                className="w-full px-3 py-2 text-sm rounded-md border border-[#CBD5E1] bg-white text-[#1D2D3E]"
              >
                {requisitions.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.id} · {r.title} ({r.hiringTrack})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="cand-source"
                className="block text-xs font-semibold text-[#354A5F] mb-1.5"
              >
                Sourcing Channel *
              </label>
              <select
                id="cand-source"
                value={source}
                onChange={(e) => setSource(e.target.value as SourceChannel)}
                className="w-full px-3 py-2 text-sm rounded-md border border-[#CBD5E1] bg-white text-[#1D2D3E]"
              >
                <option value="Campus Drive">Campus Drive</option>
                <option value="LinkedIn">LinkedIn</option>
                <option value="Employee Referral">Employee Referral</option>
                <option value="Naukri Portal">Naukri Portal</option>
                <option value="Executive Search">Executive Search</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="cand-org"
                className="block text-xs font-semibold text-[#354A5F] mb-1.5"
              >
                {selectedReq?.hiringTrack === 'Campus'
                  ? 'University / Campus Institute *'
                  : 'Current Organization *'}
              </label>
              <input
                id="cand-org"
                type="text"
                value={currentOrgOrCampus}
                onChange={(e) => setCurrentOrgOrCampus(e.target.value)}
                placeholder={
                  selectedReq?.hiringTrack === 'Campus'
                    ? 'e.g., IIM Kozhikode (Class of 2026)'
                    : 'e.g., Infosys Consulting'
                }
                className={`w-full px-3 py-2 text-sm rounded-md border bg-white text-[#1D2D3E] ${
                  errors.currentOrgOrCampus
                    ? 'border-[#DC2626]'
                    : 'border-[#CBD5E1]'
                }`}
              />
              {errors.currentOrgOrCampus && (
                <p className="mt-1 text-xs text-[#DC2626]">
                  {errors.currentOrgOrCampus}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="cand-edu"
                className="block text-xs font-semibold text-[#354A5F] mb-1.5"
              >
                Education Qualification *
              </label>
              <input
                id="cand-edu"
                type="text"
                value={education}
                onChange={(e) => setEducation(e.target.value)}
                placeholder="e.g., B.Tech CS, NIT Trichy"
                className={`w-full px-3 py-2 text-sm rounded-md border bg-white text-[#1D2D3E] ${
                  errors.education ? 'border-[#DC2626]' : 'border-[#CBD5E1]'
                }`}
              />
              {errors.education && (
                <p className="mt-1 text-xs text-[#DC2626]">
                  {errors.education}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="cand-exp"
                  className="block text-xs font-semibold text-[#354A5F] mb-1.5"
                >
                  Experience (Yrs) *
                </label>
                <input
                  id="cand-exp"
                  type="number"
                  step="0.5"
                  min={0}
                  max={30}
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(e.target.value)}
                  className={`w-full px-3 py-2 text-sm rounded-md border bg-white text-[#1D2D3E] tabular-nums ${
                    errors.experienceYears
                      ? 'border-[#DC2626]'
                      : 'border-[#CBD5E1]'
                  }`}
                />
              </div>
              <div>
                <label
                  htmlFor="cand-loc"
                  className="block text-xs font-semibold text-[#354A5F] mb-1.5"
                >
                  Preferred City
                </label>
                <input
                  id="cand-loc"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-md border border-[#CBD5E1] bg-white text-[#1D2D3E]"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="cand-skills"
                className="block text-xs font-semibold text-[#354A5F] mb-1.5"
              >
                Candidate Skills (comma-separated) *
              </label>
              <input
                id="cand-skills"
                type="text"
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                placeholder="e.g., Employee Central, SAP FICO, SQL, BPMN"
                className={`w-full px-3 py-2 text-sm rounded-md border bg-white text-[#1D2D3E] ${
                  errors.skills ? 'border-[#DC2626]' : 'border-[#CBD5E1]'
                }`}
              />
              {errors.skills && (
                <p className="mt-1 text-xs text-[#DC2626]">{errors.skills}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="cand-summary"
                className="block text-xs font-semibold text-[#354A5F] mb-1.5"
              >
                Resume Highlights & Experience Summary *
              </label>
              <textarea
                id="cand-summary"
                rows={3}
                value={resumeSummary}
                onChange={(e) => setResumeSummary(e.target.value)}
                placeholder="Paste key SAP project implementations, internships, or certifications..."
                className={`w-full px-3 py-2 text-sm rounded-md border bg-white text-[#1D2D3E] ${
                  errors.resumeSummary ? 'border-[#DC2626]' : 'border-[#CBD5E1]'
                }`}
              />
              {errors.resumeSummary && (
                <p className="mt-1 text-xs text-[#DC2626]">
                  {errors.resumeSummary}
                </p>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-[#E5E9F0] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-[#475E75] border border-[#CBD5E1] rounded-md cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-semibold text-white bg-[#0A6ED1] hover:bg-[#085CAF] rounded-md cursor-pointer"
            >
              Add to Applied Stage
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
