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
    <div className="border border-[#171717] bg-[#FFFFFF] px-3 py-2">
      <div className="font-mono text-[11px] font-medium text-[#171717]">{label}</div>
      <div className="mt-1 space-y-0.5 font-mono text-[11px] tabular-nums">
        <div className="text-[#171717]">Total: {entry.count.toLocaleString()}</div>
        <div className="text-[#D94343]">M 4.5+: {entry.significant}</div>
        <div className="text-[#777777]">Peak: M {entry.maxMag.toFixed(1)}</div>
      </div>
    </div>
  );
}

export default function ActivityChart({
  data = [],
  title = 'Earthquake activity over time',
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
        {loading && data.length === 0 ? (
          <div className="skeleton w-full" style={{ height }} />
        ) : data.length === 0 ? (
          <div
            className="flex items-center justify-center font-mono text-[11px] text-[#777777]"
            style={{ height }}
          >
            No timeline data available for selected period
          </div>
        ) : (
          <div style={{ width: '100%', height }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 10, right: 6, left: -24, bottom: 0 }}>
                <CartesianGrid stroke="#EFEFEA" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#777777', fontSize: 10, fontFamily: 'JetBrains Mono, monospace' }}
                  axisLine={{ stroke: '#E5E5E0' }}
                  tickLine={false}
                  minTickGap={24}
                />
                <YAxis
                  tick={{ fill: '#777777', fontSize: 10, fontFamily: 'JetBrains Mono, monospace' }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="count"
                  stroke="#E66B35"
                  strokeWidth={1.75}
                  fill="#E66B35"
                  fillOpacity={0.08}
                  activeDot={{ r: 3.5, fill: '#E66B35', stroke: '#FFFFFF', strokeWidth: 1.5 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
