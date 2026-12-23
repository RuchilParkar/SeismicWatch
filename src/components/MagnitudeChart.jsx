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
    <div className="border border-[#171717] bg-[#FFFFFF] px-3 py-2">
      <div className="font-mono text-[11px] font-medium text-[#171717]">{label}</div>
      {item.description && (
        <div className="text-[11px] text-[#777777]">{item.description}</div>
      )}
      <div className="mt-0.5 font-mono text-[11px] text-[#E66B35] tabular-nums">
        {payload[0].value.toLocaleString()} events
      </div>
    </div>
  );
}

export default function MagnitudeChart({
  data = [],
  title = 'Magnitude distribution',
  subtitle,
  height = 240,
  loading = false,
}) {
  return (
    <div className="border border-[#E5E5E0] bg-[#FFFFFF]">
      <div className="flex items-baseline justify-between gap-2 border-b border-[#E5E5E0] px-5 py-3.5">
        <h3 className="text-[13px] font-medium text-[#171717]">{title}</h3>
        {subtitle && <span className="text-[11px] text-[#777777]">{subtitle}</span>}
      </div>

      <div className="p-3 sm:p-4">
        {loading && data.every((d) => d.count === 0) ? (
          <div className="skeleton w-full" style={{ height }} />
        ) : data.every((d) => d.count === 0) ? (
          <div
            className="flex items-center justify-center font-mono text-[11px] text-[#777777]"
            style={{ height }}
          >
            No data available for selected period
          </div>
        ) : (
          <div style={{ width: '100%', height }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 10, right: 6, left: -24, bottom: 0 }}>
                <CartesianGrid stroke="#EFEFEA" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#777777', fontSize: 10, fontFamily: 'JetBrains Mono, monospace' }}
                  axisLine={{ stroke: '#E5E5E0' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#777777', fontSize: 10, fontFamily: 'JetBrains Mono, monospace' }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(23,23,23,0.03)' }} />
                <Bar dataKey="count" radius={[1, 1, 0, 0]} maxBarSize={44}>
                  {data.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
