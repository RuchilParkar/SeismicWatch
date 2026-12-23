import React, { useMemo } from 'react';
import { ExternalLink, Layers, MapPin, TrendingUp } from 'lucide-react';
import FilterBar from '../components/FilterBar';
import MagnitudeChart from '../components/MagnitudeChart';
import ActivityChart from '../components/ActivityChart';
import {
  buildActivityTimeline,
  buildDepthDistribution,
  buildMagnitudeDistribution,
  computeStatistics,
  formatDateTime,
  formatDepth,
  formatMagnitude,
  getMagnitudeStyle,
  getTopStrongestEvents,
} from '../utils/earthquakeHelpers';

export default function Analytics({
  events,
  filteredEvents,
  loading,
  timeRange,
  onTimeRangeChange,
  searchQuery,
  onSearchChange,
  minMag,
  onMinMagChange,
  onSelectEvent,
  onNavigateToMap,
  onExportCsv,
  useUTC,
}) {
  const stats = useMemo(() => computeStatistics(filteredEvents), [filteredEvents]);
  const magDist = useMemo(() => buildMagnitudeDistribution(filteredEvents), [filteredEvents]);
  const depthDist = useMemo(() => buildDepthDistribution(filteredEvents), [filteredEvents]);
  const timeline = useMemo(
    () => buildActivityTimeline(filteredEvents, timeRange, useUTC),
    [filteredEvents, timeRange, useUTC]
  );
  const top10 = useMemo(() => getTopStrongestEvents(filteredEvents, 10), [filteredEvents]);

  return (
    <div className="space-y-4">
      <FilterBar
        timeRange={timeRange}
        onTimeRangeChange={onTimeRangeChange}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        minMag={minMag}
        onMinMagChange={onMinMagChange}
        filteredCount={filteredEvents.length}
        totalCount={events.length}
        onExportCsv={onExportCsv}
      />

      {/* Quick analytical summary strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-lg border border-[#1b263b] bg-[#0c1220] px-4 py-3">
          <div className="text-[11px] font-medium text-slate-500">Analyzed Sample</div>
          <div className="mt-1 font-mono text-xl font-semibold text-slate-100 tabular-nums">
            {stats.total.toLocaleString()}
          </div>
        </div>
        <div className="rounded-lg border border-[#1b263b] bg-[#0c1220] px-4 py-3">
          <div className="text-[11px] font-medium text-slate-500">Peak Magnitude</div>
          <div className="mt-1 font-mono text-xl font-semibold text-red-400 tabular-nums">
            {stats.strongest !== null ? `M ${formatMagnitude(stats.strongest)}` : '—'}
          </div>
        </div>
        <div className="rounded-lg border border-[#1b263b] bg-[#0c1220] px-4 py-3">
          <div className="text-[11px] font-medium text-slate-500">Mean Magnitude</div>
          <div className="mt-1 font-mono text-xl font-semibold text-yellow-300 tabular-nums">
            {stats.average !== null ? stats.average.toFixed(2) : '—'}
          </div>
        </div>
        <div className="rounded-lg border border-[#1b263b] bg-[#0c1220] px-4 py-3">
          <div className="text-[11px] font-medium text-slate-500">Shallow Events (&lt; 70 km)</div>
          <div className="mt-1 font-mono text-xl font-semibold text-orange-400 tabular-nums">
            {stats.total > 0 ? `${Math.round((stats.shallowCount / stats.total) * 100)}%` : '—'}
          </div>
        </div>
      </div>

      {/* Primary timeline chart */}
      <ActivityChart
        data={timeline}
        title="Earthquake Activity Over Time"
        subtitle={
          timeRange === 'hour'
            ? '10-minute intervals across the past hour'
            : timeRange === 'day'
            ? 'Hourly event count across the past 24 hours'
            : 'Daily event frequency across the selected period'
        }
        height={290}
        loading={loading}
      />

      {/* Distribution charts side by side */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <MagnitudeChart
          data={magDist}
          title="Earthquakes by Magnitude Range"
          subtitle="Distribution across the USGS magnitude severity scale"
          height={260}
          loading={loading}
        />
        <MagnitudeChart
          data={depthDist}
          title="Depth Distribution"
          subtitle="Focal depth profile from shallow crust to deep subduction zones"
          height={260}
          loading={loading}
        />
      </div>

      {/* Top 10 strongest earthquakes */}
      <div className="overflow-hidden rounded-lg border border-[#1b263b] bg-[#0c1220]">
        <div className="flex items-center justify-between border-b border-[#1b263b] px-4 py-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-red-400" />
            <h3 className="text-xs font-semibold tracking-wide text-slate-200 uppercase">
              Top 10 Strongest Earthquakes
            </h3>
          </div>
          <span className="text-[11px] text-slate-500">
            Click an event to inspect it on the live map
          </span>
        </div>

        {loading && top10.length === 0 ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="skeleton h-10 w-full rounded" />
            ))}
          </div>
        ) : top10.length === 0 ? (
          <div className="px-4 py-10 text-center text-xs text-slate-500">
            No earthquakes match the current filter criteria.
          </div>
        ) : (
          <div className="divide-y divide-[#151f33]">
            {top10.map((ev, index) => {
              const style = getMagnitudeStyle(ev.magnitude);
              const maxBarMag = Math.max(top10[0]?.magnitude || 1, 1);
              const barPct = Math.max(((ev.magnitude || 0) / maxBarMag) * 100, 12);
              return (
                <div
                  key={ev.id}
                  onClick={() => {
                    onSelectEvent(ev);
                    onNavigateToMap?.();
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectEvent(ev);
                      onNavigateToMap?.();
                    }
                  }}
                  className="flex cursor-pointer flex-col gap-2 px-4 py-3 transition-colors hover:bg-[#10182b] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <span className="w-5 shrink-0 font-mono text-xs text-slate-500 tabular-nums">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span
                      className={`inline-flex min-w-14 shrink-0 items-center justify-center rounded border px-2 py-0.5 font-mono text-xs font-bold tabular-nums ${style.bgClass} ${style.textClass} ${style.borderClass}`}
                    >
                      M {formatMagnitude(ev.magnitude)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-medium text-slate-100">
                        {ev.place}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-slate-500">
                        <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                          <Layers className="h-3 w-3" />
                          {formatDepth(ev.depth)}
                        </span>
                        <span className="font-mono tabular-nums">
                          {formatDateTime(ev.time, useUTC)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 pl-8 sm:pl-0">
                    <div className="hidden h-1.5 w-24 overflow-hidden rounded-full bg-[#151f33] md:block">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${barPct}%`, backgroundColor: style.color }}
                      />
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-amber-300">
                      <MapPin className="h-3 w-3" />
                      Locate
                    </span>
                    {ev.url && (
                      <a
                        href={ev.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="rounded border border-[#1f2c44] bg-[#090e19] p-1 text-slate-400 hover:border-amber-500/40 hover:text-amber-300"
                        aria-label={`USGS report for ${ev.place}`}
                      >
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
