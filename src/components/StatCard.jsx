import React from 'react';

export default function StatCard({
  label,
  value,
  unit,
  subtitle,
  icon: Icon,
  accent = 'neutral',
  loading = false,
  onClick,
}) {
  const accentStyles = {
    neutral: {
      iconBg: 'bg-slate-500/10 border-slate-500/20 text-slate-300',
      valueColor: 'text-slate-100',
    },
    red: {
      iconBg: 'bg-red-500/10 border-red-500/25 text-red-400',
      valueColor: 'text-red-400',
    },
    orange: {
      iconBg: 'bg-orange-500/10 border-orange-500/25 text-orange-400',
      valueColor: 'text-orange-400',
    },
    yellow: {
      iconBg: 'bg-yellow-500/10 border-yellow-500/25 text-yellow-400',
      valueColor: 'text-yellow-300',
    },
    green: {
      iconBg: 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400',
      valueColor: 'text-emerald-400',
    },
  };

  const style = accentStyles[accent] || accentStyles.neutral;
  const Wrapper = onClick ? 'button' : 'div';

  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`flex w-full flex-col justify-between rounded-lg border border-[#1b263b] bg-[#0c1220] p-4 text-left transition-colors ${
        onClick ? 'cursor-pointer hover:border-[#283652] hover:bg-[#10182b]' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-medium text-slate-400">{label}</span>
        {Icon && (
          <div
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border ${style.iconBg}`}
          >
            <Icon className="h-3.5 w-3.5" />
          </div>
        )}
      </div>

      {loading ? (
        <div className="mt-3 space-y-2">
          <div className="skeleton h-7 w-24 rounded" />
          <div className="skeleton h-3.5 w-36 rounded" />
        </div>
      ) : (
        <div className="mt-2.5">
          <div className="flex items-baseline gap-1.5">
            <span className={`font-mono text-2xl font-semibold tracking-tight tabular-nums ${style.valueColor}`}>
              {value}
            </span>
            {unit && <span className="font-mono text-xs text-slate-500">{unit}</span>}
          </div>
          {subtitle && (
            <p className="mt-1 truncate text-xs text-slate-500" title={subtitle}>
              {subtitle}
            </p>
          )}
        </div>
      )}
    </Wrapper>
  );
}
