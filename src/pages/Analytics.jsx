import React, { useMemo } from 'react';
import { ExternalLink } from 'lucide-react';
import BackButton from '../components/BackButton';
import FilterBar from '../components/FilterBar';
import StatCard from '../components/StatCard';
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
  onGoBack,
  canGoBack = false,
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
    <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mb-6">
        {onGoBack && (
          <div className="mb-4">
            <BackButton
              onClick={onGoBack}
              label={canGoBack ? 'Back' : 'Back to overview'}
            />
          </div>
        )}
        <p className="text-[11px] font-medium tracking-[0.14em] text-[#E66B35] uppercase">
          Statistical Analysis
        </p>
        <h1 className="mt-2 font-serif text-[26px] font-normal leading-tight tracking-[-0.02em] text-[#171717] sm:text-[32px]">
          Seismic distributions and temporal trends
        </h1>
      </div>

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

      {/* Horizontal summary row */}
      <div className="grid grid-cols-2 divide-y divide-[#E5E5E0] border-b border-[#E5E5E0] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        <StatCard
          label="Analyzed events"
          value={stats.total.toLocaleString()}
          loading={loading && events.length === 0}
        />
        <StatCard
          label="Strongest recorded"
          value={stats.strongest !== null ? formatMagnitude(stats.strongest) : '—'}
          unit={stats.strongest !== null ? 'Mw' : undefined}
          tone={stats.strongest >= 5 ? 'danger' : stats.strongest >= 4 ? 'accent' : 'default'}
          loading={loading && events.length === 0}
        />
        <StatCard
          label="Average magnitude"
          value={stats.average !== null ? stats.average.toFixed(2) : '—'}
          loading={loading && events.length === 0}
        />
        <StatCard
          label="Shallow events"
          value={stats.total > 0 ? `${Math.round((stats.shallowCount / stats.total) * 100)}%` : '—'}
          detail="Focal depth under 70 km"
          loading={loading && events.length === 0}
        />
      </div>

      {/* Primary timeline chart */}
      <div className="mt-8">
        <ActivityChart
          data={timeline}
          title="Earthquake activity over time"
          subtitle={
            timeRange === 'hour'
              ? '10-minute intervals'
              : timeRange === 'day'
              ? 'Hourly count'
              : 'Daily frequency'
          }
          height={280}
          loading={loading}
        />
      </div>

      {/* Magnitude & Depth distributions */}
      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
        <MagnitudeChart
          data={magDist}
          title="Magnitude distribution"
          subtitle="Grouped by Richter scale"
          height={250}
          loading={loading}
        />
        <MagnitudeChart
          data={depthDist}
          title="Depth distribution"
          subtitle="Focal depth in kilometres"
          height={250}
          loading={loading}
        />
      </div>

      {/* Top 10 strongest earthquake events */}
      <div className="mt-8 border border-[#E5E5E0] bg-[#FFFFFF]">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E5E5E0] px-5 py-3.5">
          <h3 className="text-[14px] font-medium text-[#171717]">
            Strongest recorded events
          </h3>
          <span className="text-[12px] text-[#777777]">Top 10 · click to locate on map</span>
        </div>

        {loading && top10.length === 0 ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="skeleton h-9 w-full" />
            ))}
          </div>
        ) : top10.length === 0 ? (
          <div className="px-5 py-12 text-center text-[13px] text-[#777777]">
            No earthquakes match the selected filters.
          </div>
        ) : (
          <div className="divide-y divide-[#EFEFEA]">
            {top10.map((ev, index) => {
              const style = getMagnitudeStyle(ev.magnitude);
              const maxMag = Math.max(top10[0]?.magnitude || 1, 1);
              const barPct = Math.max(((ev.magnitude || 0) / maxMag) * 100, 10);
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
                  className="flex cursor-pointer flex-col gap-2 px-5 py-3 transition-colors hover:bg-[#FAF9F6] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-4">
                    <span className="w-5 shrink-0 font-mono text-[11px] text-[#92928C] tabular-nums">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span
                      className="w-12 shrink-0 font-mono text-[13px] font-semibold tabular-nums"
                      style={{ color: style.stroke }}
                    >
                      M {formatMagnitude(ev.magnitude)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13px] text-[#171717]">{ev.place}</div>
                      <div className="mt-0.5 font-mono text-[11px] text-[#777777] tabular-nums">
                        {formatDepth(ev.depth)} · {formatDateTime(ev.time, useUTC)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 pl-9 sm:pl-0">
                    <div className="hidden h-1 w-24 bg-[#EFEFEA] md:block">
                      <div
                        className="h-full"
                        style={{ width: `${barPct}%`, backgroundColor: style.color }}
                      />
                    </div>
                    <span className="text-[12px] text-[#777777] hover:text-[#171717]">
                      Map
                    </span>
                    {ev.url && (
                      <a
                        href={ev.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="text-[#777777] hover:text-[#E66B35]"
                        aria-label={`USGS report for ${ev.place}`}
                      >
                        <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.6} />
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
