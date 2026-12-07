import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { NavSection } from '../types/recruitment';

interface TopNavProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  onOpenNewRequisition: () => void;
}

const NAV_ITEMS: { id: NavSection; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'requisitions', label: 'Requisitions' },
  { id: 'candidates', label: 'Candidates' },
  { id: 'onboarding', label: 'Onboarding' },
  { id: 'reports', label: 'Reports' },
];

export const TopNav: React.FC<TopNavProps> = ({
  activeSection,
  onNavigate,
  onOpenNewRequisition,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-[#D9E2EC]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('overview')}
          className="text-lg font-bold tracking-tight text-[#0A6ED1] hover:text-[#0040B0] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6ED1]"
        >
          Orane TalentHub
        </button>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6ED1] ${
                  isActive
                    ? 'text-[#0A6ED1] font-semibold'
                    : 'text-[#475E75] hover:text-[#1D2D3E]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#0A6ED1]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenNewRequisition}
            className="px-4 py-2 text-sm font-semibold text-white bg-[#0A6ED1] hover:bg-[#085CAF] active:bg-[#0040B0] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6ED1]"
          >
            New Requisition
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 text-[#475E75] hover:text-[#1D2D3E] rounded-md cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[#E5E9F0] bg-white px-4 py-3 flex flex-col gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onNavigate(item.id);
                  setMobileOpen(false);
                }}
                className={`text-left px-3 py-2.5 rounded-md text-sm font-medium whitespace-nowrap ${
                  isActive
                    ? 'bg-[#EBF5FF] text-[#0A6ED1] font-semibold'
                    : 'text-[#475E75] hover:bg-[#F5F7FA]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
};
