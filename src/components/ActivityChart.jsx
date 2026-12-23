import React from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  const entry = payload[0].payload;
  return (
    <div className="rounded-md border border-[#283652] bg-[#0c1220] px-3 py-2 shadow-xl">
      <div className="font-mono text-xs font-semibold text-slate-100">{label}</div>
      <div className="mt-1 space-y-0.5 font-mono text-[11px] tabular-nums">
        <div className="text-amber-300">Total: {entry.count.toLocaleString()}</div>
        <div className="text-red-400">Significant (M 4.5+): {entry.significant}</div>
        <div className="text-slate-400">Peak Mag: M {entry.maxMag.toFixed(1)}</div>
      </div>
    </div>
  );
}

export default function ActivityChart({
  data = [],
  title = 'Seismic Activity Over Time',
  subtitle = 'Recorded earthquake frequency across the selected window',
  height = 260,
  loading = false,
}) {
  return (
    <div className="rounded-lg border border-[#1b263b] bg-[#0c1220] p-4">
      <div className="mb-4">
        <h3 className="text-xs font-semibold tracking-wide text-slate-200 uppercase">
          {title}
        </h3>
        {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
      </div>

      {loading && data.length === 0 ? (
        <div className="skeleton w-full rounded" style={{ height }} />
      ) : data.length === 0 ? (
        <div
          className="flex items-center justify-center text-xs text-slate-500"
          style={{ height }}
        >
          No activity timeline data available for this range.
        </div>
      ) : (
        <div style={{ width: '100%', height }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="seismicActivityFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#162036" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                axisLine={{ stroke: '#1f2c44' }}
                tickLine={false}
                minTickGap={22}
              />
              <YAxis
                tick={{ fill: '#64748b', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="count"
                stroke="#f59e0b"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#seismicActivityFill)"
                activeDot={{ r: 4, fill: '#fbbf24', stroke: '#0c1220', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
