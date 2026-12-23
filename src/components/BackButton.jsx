import React from 'react';
import { ArrowLeft } from 'lucide-react';

export default function BackButton({ onClick, label = 'Back', className = '' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex min-h-[36px] items-center gap-1.5 border border-[#E5E5E0] bg-[#FFFFFF] px-3 text-[12px] font-medium text-[#555555] transition-colors hover:border-[#171717] hover:text-[#171717] focus-visible:outline focus-visible:outline-[#E66B35] ${className}`}
      aria-label={label}
    >
      <ArrowLeft className="h-3.5 w-3.5 shrink-0" strokeWidth={1.7} />
      <span>{label}</span>
    </button>
  );
}
