import React, { useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
import { HiringTrack, JobRequisition } from '../types/recruitment';

interface NewRequisitionModalProps {
  isOpen: boolean;
  existingIds: string[];
  onClose: () => void;
  onCreate: (req: JobRequisition) => void;
}

interface FormErrors {
  title?: string;
  department?: string;
  location?: string;
  positionsOpen?: string;
  experience?: string;
  compensationBand?: string;
  hiringManager?: string;
  targetDate?: string;
  skillsRequired?: string;
  justification?: string;
}

export const NewRequisitionModal: React.FC<NewRequisitionModalProps> = ({
  isOpen,
  existingIds,
  onClose,
  onCreate,
}) => {
  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState('SAP HCM Practice');
  const [hiringTrack, setHiringTrack] = useState<HiringTrack>('Lateral');
  const [location, setLocation] = useState('Noida / Hybrid');
  const [positionsOpen, setPositionsOpen] = useState('2');
  const [minExperience, setMinExperience] = useState('2');
  const [maxExperience, setMaxExperience] = useState('5');
  const [compensationBand, setCompensationBand] = useState('₹12.0 – ₹18.0 LPA');
  const [hiringManager, setHiringManager] = useState('Rajeshwari Kulkarni');
  const [targetDate, setTargetDate] = useState('2027-01-31');
  const [skillsText, setSkillsText] = useState(
    'Employee Central, RBP Configuration, Onboarding 2.0'
  );
  const [justification, setJustification] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submittedOnce, setSubmittedOnce] = useState(false);

  if (!isOpen) return null;

  const validate = (): FormErrors => {
    const next: FormErrors = {};

    if (title.trim().length < 4) {
      next.title = 'Requisition title must be at least 4 characters.';
    }
    if (!department.trim()) {
      next.department = 'Select or enter a practice department.';
    }
    if (location.trim().length < 2) {
      next.location = 'Work location is required.';
    }

    const pos = Number(positionsOpen);
    if (!Number.isInteger(pos) || pos < 1 || pos > 50) {
      next.positionsOpen = 'Headcount must be a whole number between 1 and 50.';
    }

    const minExp = Number(minExperience);
    const maxExp = Number(maxExperience);
    if (
      Number.isNaN(minExp) ||
      Number.isNaN(maxExp) ||
      minExp < 0 ||
      maxExp < 0
    ) {
      next.experience = 'Experience values must be 0 or greater.';
    } else if (minExp > maxExp) {
      next.experience =
        'Minimum experience cannot exceed maximum experience.';
    } else if (hiringTrack === 'Campus' && maxExp > 2) {
      next.experience =
        'Campus track requisitions cannot exceed 2 years maximum experience.';
    }

    if (compensationBand.trim().length < 4) {
      next.compensationBand =
        'Enter a valid CTC band (e.g., ₹12.0 – ₹18.0 LPA).';
    }
    if (hiringManager.trim().length < 3) {
      next.hiringManager = 'Hiring manager name is required.';
    }

    if (!targetDate) {
      next.targetDate = 'Target onboarding date is required.';
    } else if (targetDate < '2026-12-05') {
      next.targetDate = 'Target onboarding date must be on or after today.';
    }

    const parsedSkills = skillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (parsedSkills.length < 2) {
      next.skillsRequired =
        'Provide at least 2 comma-separated required skills.';
    }

    if (justification.trim().length < 20) {
      next.justification =
        'Business justification must be at least 20 characters for approval.';
    }

    return next;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedOnce(true);
    const foundErrors = validate();
    setErrors(foundErrors);

    if (Object.keys(foundErrors).length > 0) {
      return;
    }

    const nums = existingIds
      .map((id) => parseInt(id.split('-').pop() || '100', 10))
      .filter((n) => !Number.isNaN(n));
    const nextSeq = nums.length > 0 ? Math.max(...nums) + 1 : 107;

    const newReq: JobRequisition = {
      id: `REQ-2026-${nextSeq}`,
      title: title.trim(),
      department: department.trim(),
      hiringTrack,
      location: location.trim(),
      positionsOpen: Number(positionsOpen),
      minExperience: Number(minExperience),
      maxExperience: Number(maxExperience),
      compensationBand: compensationBand.trim(),
      hiringManager: hiringManager.trim(),
      status: 'Open',
      targetDate,
      skillsRequired: skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      justification: justification.trim(),
      createdAt: '2026-12-05',
    };

    onCreate(newReq);
    onClose();
  };

  const errorCount = Object.keys(errors).length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-req-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1D2D3E]/40 p-4"
    >
      <div className="bg-white border border-[#D9E2EC] rounded-lg w-full max-w-2xl max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b border-[#E5E9F0] flex items-center justify-between gap-4">
          <div>
            <h2
              id="new-req-title"
              className="text-lg font-semibold text-[#1D2D3E]"
            >
              Create Job Requisition
            </h2>
            <p className="text-xs text-[#556B82] mt-0.5">
              Orane Consulting SAP Practice & Campus Demand Intake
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
          className="flex-1 overflow-y-auto px-6 py-5 space-y-5"
        >
          {submittedOnce && errorCount > 0 && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 rounded-md bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-xs"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">
                  Please resolve {errorCount} validation{' '}
                  {errorCount === 1 ? 'error' : 'errors'} before publishing this
                  requisition.
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="req-title"
                className="block text-xs font-semibold text-[#354A5F] mb-1.5"
              >
                Job Requisition Title *
              </label>
              <input
                id="req-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (submittedOnce) setErrors((p) => ({ ...p, title: undefined }));
                }}
                placeholder="e.g., SAP SuccessFactors EC Consultant"
                className={`w-full px-3 py-2 text-sm rounded-md border bg-white text-[#1D2D3E] focus:outline-none focus:ring-2 focus:ring-[#0A6ED1]/25 ${
                  errors.title ? 'border-[#DC2626]' : 'border-[#CBD5E1]'
                }`}
              />
              {errors.title && (
                <p className="mt-1 text-xs text-[#DC2626]">{errors.title}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="req-track"
                className="block text-xs font-semibold text-[#354A5F] mb-1.5"
              >
                Hiring Track *
              </label>
              <div className="flex items-center gap-1 p-1 bg-[#F5F7FA] border border-[#D9E2EC] rounded-md">
                {(['Lateral', 'Campus'] as HiringTrack[]).map((track) => (
                  <button
                    key={track}
                    type="button"
                    onClick={() => {
                      setHiringTrack(track);
                      if (track === 'Campus') {
                        setMinExperience('0');
                        setMaxExperience('1');
                        setCompensationBand('₹7.5 – ₹9.5 LPA');
                      } else {
                        setMinExperience('2');
                        setMaxExperience('6');
                        setCompensationBand('₹12.0 – ₹18.0 LPA');
                      }
                    }}
                    className={`flex-1 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                      hiringTrack === track
                        ? 'bg-white text-[#0A6ED1] font-semibold border border-[#D9E2EC]'
                        : 'text-[#556B82] hover:text-[#1D2D3E]'
                    }`}
                  >
                    {track} Hiring
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="req-dept"
                className="block text-xs font-semibold text-[#354A5F] mb-1.5"
              >
                Practice / Department *
              </label>
              <select
                id="req-dept"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-md border border-[#CBD5E1] bg-white text-[#1D2D3E] focus:outline-none focus:ring-2 focus:ring-[#0A6ED1]/25"
              >
                <option value="SAP HCM Practice">SAP HCM Practice</option>
                <option value="Finance & Controlling">
                  Finance & Controlling
                </option>
                <option value="Enterprise Advisory">Enterprise Advisory</option>
                <option value="SAP S/4HANA Technical">
                  SAP S/4HANA Technical
                </option>
                <option value="SAP Ariba & Supply Chain">
                  SAP Ariba & Supply Chain
                </option>
              </select>
            </div>

            <div>
              <label
                htmlFor="req-location"
                className="block text-xs font-semibold text-[#354A5F] mb-1.5"
              >
                Work Location *
              </label>
              <input
                id="req-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className={`w-full px-3 py-2 text-sm rounded-md border bg-white text-[#1D2D3E] focus:outline-none focus:ring-2 focus:ring-[#0A6ED1]/25 ${
                  errors.location ? 'border-[#DC2626]' : 'border-[#CBD5E1]'
                }`}
              />
              {errors.location && (
                <p className="mt-1 text-xs text-[#DC2626]">{errors.location}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="req-positions"
                className="block text-xs font-semibold text-[#354A5F] mb-1.5"
              >
                Approved Positions (1–50) *
              </label>
              <input
                id="req-positions"
                type="number"
                min={1}
                max={50}
                value={positionsOpen}
                onChange={(e) => setPositionsOpen(e.target.value)}
                className={`w-full px-3 py-2 text-sm rounded-md border bg-white text-[#1D2D3E] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0A6ED1]/25 ${
                  errors.positionsOpen ? 'border-[#DC2626]' : 'border-[#CBD5E1]'
                }`}
              />
              {errors.positionsOpen && (
                <p className="mt-1 text-xs text-[#DC2626]">
                  {errors.positionsOpen}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#354A5F] mb-1.5">
                Experience Range (Years) *
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min={0}
                  max={25}
                  aria-label="Minimum experience years"
                  value={minExperience}
                  onChange={(e) => setMinExperience(e.target.value)}
                  placeholder="Min"
                  className={`w-full px-3 py-2 text-sm rounded-md border bg-white text-[#1D2D3E] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0A6ED1]/25 ${
                    errors.experience ? 'border-[#DC2626]' : 'border-[#CBD5E1]'
                  }`}
                />
                <input
                  type="number"
                  min={0}
                  max={25}
                  aria-label="Maximum experience years"
                  value={maxExperience}
                  onChange={(e) => setMaxExperience(e.target.value)}
                  placeholder="Max"
                  className={`w-full px-3 py-2 text-sm rounded-md border bg-white text-[#1D2D3E] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0A6ED1]/25 ${
                    errors.experience ? 'border-[#DC2626]' : 'border-[#CBD5E1]'
                  }`}
                />
              </div>
              {errors.experience && (
                <p className="mt-1 text-xs text-[#DC2626]">
                  {errors.experience}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="req-comp"
                className="block text-xs font-semibold text-[#354A5F] mb-1.5"
              >
                Compensation Band *
              </label>
              <input
                id="req-comp"
                type="text"
                value={compensationBand}
                onChange={(e) => setCompensationBand(e.target.value)}
                className={`w-full px-3 py-2 text-sm rounded-md border bg-white text-[#1D2D3E] focus:outline-none focus:ring-2 focus:ring-[#0A6ED1]/25 ${
                  errors.compensationBand
                    ? 'border-[#DC2626]'
                    : 'border-[#CBD5E1]'
                }`}
              />
              {errors.compensationBand && (
                <p className="mt-1 text-xs text-[#DC2626]">
                  {errors.compensationBand}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="req-manager"
                className="block text-xs font-semibold text-[#354A5F] mb-1.5"
              >
                Hiring Manager *
              </label>
              <input
                id="req-manager"
                type="text"
                value={hiringManager}
                onChange={(e) => setHiringManager(e.target.value)}
                className={`w-full px-3 py-2 text-sm rounded-md border bg-white text-[#1D2D3E] focus:outline-none focus:ring-2 focus:ring-[#0A6ED1]/25 ${
                  errors.hiringManager
                    ? 'border-[#DC2626]'
                    : 'border-[#CBD5E1]'
                }`}
              />
              {errors.hiringManager && (
                <p className="mt-1 text-xs text-[#DC2626]">
                  {errors.hiringManager}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="req-target"
                className="block text-xs font-semibold text-[#354A5F] mb-1.5"
              >
                Target Onboarding Date *
              </label>
              <input
                id="req-target"
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className={`w-full px-3 py-2 text-sm rounded-md border bg-white text-[#1D2D3E] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0A6ED1]/25 ${
                  errors.targetDate ? 'border-[#DC2626]' : 'border-[#CBD5E1]'
                }`}
              />
              {errors.targetDate && (
                <p className="mt-1 text-xs text-[#DC2626]">
                  {errors.targetDate}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="req-skills"
                className="block text-xs font-semibold text-[#354A5F] mb-1.5"
              >
                Core SAP / Functional Skills (comma-separated, min 2) *
              </label>
              <input
                id="req-skills"
                type="text"
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                className={`w-full px-3 py-2 text-sm rounded-md border bg-white text-[#1D2D3E] focus:outline-none focus:ring-2 focus:ring-[#0A6ED1]/25 ${
                  errors.skillsRequired
                    ? 'border-[#DC2626]'
                    : 'border-[#CBD5E1]'
                }`}
              />
              {errors.skillsRequired && (
                <p className="mt-1 text-xs text-[#DC2626]">
                  {errors.skillsRequired}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="req-just"
                className="block text-xs font-semibold text-[#354A5F] mb-1.5"
              >
                Business Justification (min 20 characters) *
              </label>
              <textarea
                id="req-just"
                rows={3}
                value={justification}
                onChange={(e) => setJustification(e.target.value)}
                placeholder="Describe client project demand, delivery pod gap, or campus batch plan..."
                className={`w-full px-3 py-2 text-sm rounded-md border bg-white text-[#1D2D3E] focus:outline-none focus:ring-2 focus:ring-[#0A6ED1]/25 ${
                  errors.justification
                    ? 'border-[#DC2626]'
                    : 'border-[#CBD5E1]'
                }`}
              />
              <div className="mt-1 flex items-center justify-between text-[11px]">
                <span className="text-[#DC2626]">
                  {errors.justification || ''}
                </span>
                <span className="text-[#556B82] tabular-nums">
                  {justification.trim().length} / 20 min chars
                </span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E5E9F0] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-[#475E75] hover:text-[#1D2D3E] border border-[#CBD5E1] rounded-md cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-semibold text-white bg-[#0A6ED1] hover:bg-[#085CAF] rounded-md transition-colors cursor-pointer"
            >
              Publish Requisition
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
