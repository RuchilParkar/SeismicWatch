import React from 'react';
import BackButton from '../components/BackButton';

export default function NotFound({ pathname, onGoHome, onGoBack, canGoBack }) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <div className="mb-8">
        <BackButton
          onClick={canGoBack ? onGoBack : onGoHome}
          label={canGoBack ? 'Back' : 'Back to overview'}
        />
      </div>

      <div className="border-t border-[#171717] pt-6">
        <p className="font-mono text-[12px] text-[#E66B35]">404 — Route not found</p>
        <h1 className="mt-2 font-serif text-[32px] font-normal leading-tight tracking-[-0.02em] text-[#171717] sm:text-[38px]">
          This monitoring page does not exist.
        </h1>
        <p className="mt-3 text-[14px] leading-relaxed text-[#777777]">
          No view is registered at{' '}
          <code className="border border-[#E5E5E0] bg-[#FFFFFF] px-1.5 py-0.5 font-mono text-[12px] text-[#171717]">
            {pathname}
          </code>
          . Return to the global overview to continue monitoring live USGS seismic activity.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex min-h-[40px] items-center border border-[#171717] bg-[#171717] px-4 text-[13px] font-medium text-[#FFFFFF] transition-colors hover:bg-[#2F2F2F]"
          >
            Go to Overview
          </button>
        </div>
      </div>
    </div>
  );
}
