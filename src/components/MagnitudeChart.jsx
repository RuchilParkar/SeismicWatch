import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-md border border-[#283652] bg-[#0c1220] px-3 py-2 shadow-xl">
      <div className="text-xs font-semibold text-slate-100">{label}</div>
      {item.description && (
        <div className="text-[11px] text-slate-400">{item.description}</div>
      )}
      <div className="mt-1 font-mono text-xs text-amber-300 tabular-nums">
        {payload[0].value.toLocaleString()} earthquakes
      </div>
    </div>
  );
}

export default function MagnitudeChart({
  data = [],
  title = 'Magnitude Distribution',
  subtitle = 'Event count grouped by Richter magnitude scale',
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

      {loading && data.every((d) => d.count === 0) ? (
        <div className="skeleton w-full rounded" style={{ height }} />
      ) : data.every((d) => d.count === 0) ? (
        <div
          className="flex items-center justify-center text-xs text-slate-500"
          style={{ height }}
        >
          No earthquake data available for this range.
        </div>
      ) : (
        <div style={{ width: '100%', height }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <CartesianGrid stroke="#162036" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                axisLine={{ stroke: '#1f2c44' }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: '#64748b', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
              <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={48}>
                {data.map((entry, idx) => (
                  <Cell key={`cell-${idx}`} fill={entry.color} fillOpacity={0.85} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
