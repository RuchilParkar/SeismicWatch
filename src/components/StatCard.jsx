import React from 'react';

export default function StatCard({
  label,
  value,
  unit,
  detail,
  tone = 'default',
  loading = false,
  onClick,
}) {
  const toneClasses = {
    default: 'text-[#171717]',
    accent: 'text-[#E66B35]',
    danger: 'text-[#D94343]',
    muted: 'text-[#555555]',
  };

  const Wrapper = onClick ? 'button' : 'div';

  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`flex min-w-0 flex-col justify-between py-4 text-left sm:px-5 sm:py-5 first:sm:pl-0 last:sm:pr-0 lg:px-6 ${
        onClick ? 'cursor-pointer transition-opacity hover:opacity-75' : ''
      }`}
    >
      <div className="truncate text-[11px] font-medium text-[#777777] sm:text-[12px]">
        {label}
      </div>
      {loading ? (
        <div className="skeleton mt-2 h-8 w-20 sm:h-9 sm:w-24" />
      ) : (
        <div className="mt-1.5 flex items-baseline gap-1">
          <span
            className={`font-sans text-[28px] font-normal leading-none tracking-[-0.03em] tabular-nums sm:text-[32px] lg:text-[36px] ${
              toneClasses[tone] || toneClasses.default
            }`}
          >
            {value}
          </span>
          {unit && (
            <span className="font-mono text-[11px] text-[#777777] sm:text-[12px]">{unit}</span>
          )}
        </div>
      )}
      {detail && !loading && (
        <div className="mt-1.5 truncate text-[11px] text-[#777777] sm:text-[12px]" title={detail}>
          {detail}
        </div>
      )}
    </Wrapper>
  );
}
