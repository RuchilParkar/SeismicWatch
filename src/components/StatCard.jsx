import React from 'react';

/**
 * Editorial statistics column — sits inside a single horizontal row separated
 * by thin vertical hairline rules. No rounded card wrapper or icon boxes.
 */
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
      className={`flex min-w-0 flex-col justify-between py-5 text-left sm:px-6 first:sm:pl-0 last:sm:pr-0 ${
        onClick ? 'cursor-pointer transition-opacity hover:opacity-75' : ''
      }`}
    >
      <div className="text-[12px] font-medium text-[#777777]">{label}</div>
      {loading ? (
        <div className="skeleton mt-2 h-9 w-24" />
      ) : (
        <div className="mt-1.5 flex items-baseline gap-1.5">
          <span
            className={`font-sans text-[32px] font-normal leading-none tracking-[-0.03em] tabular-nums sm:text-[36px] ${
              toneClasses[tone] || toneClasses.default
            }`}
          >
            {value}
          </span>
          {unit && (
            <span className="font-mono text-[12px] text-[#777777]">{unit}</span>
          )}
        </div>
      )}
      {detail && !loading && (
        <div className="mt-1.5 truncate text-[12px] text-[#777777]" title={detail}>
          {detail}
        </div>
      )}
    </Wrapper>
  );
}
