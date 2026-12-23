import React, { useMemo } from 'react';
import BackButton from '../components/BackButton';
import FilterBar from '../components/FilterBar';
import StatCard from '../components/StatCard';
import EarthquakeTable from '../components/EarthquakeTable';
import EarthquakeDetailsPanel from '../components/EarthquakeDetailsPanel';
import { computeStatistics, formatDepth, formatMagnitude } from '../utils/earthquakeHelpers';

export default function History({
  events,
  filteredEvents,
  loading,
  timeRange,
  onTimeRangeChange,
  searchQuery,
  onSearchChange,
  minMag,
  onMinMagChange,
  selectedEvent,
  onSelectEvent,
  onExportCsv,
  useUTC,
  onGoBack,
  canGoBack = false,
}) {
  const stats = useMemo(() => computeStatistics(filteredEvents), [filteredEvents]);
  const avgDepth = useMemo(() => {
    const valid = filteredEvents.filter((ev) => ev.depth !== null && Number.isFinite(ev.depth));
    if (valid.length === 0) return null;
    return valid.reduce((sum, ev) => sum + ev.depth, 0) / valid.length;
  }, [filteredEvents]);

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
          Seismic Archive
        </p>
        <h1 className="mt-2 font-serif text-[26px] font-normal leading-tight tracking-[-0.02em] text-[#171717] sm:text-[32px]">
          Earthquake history and records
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

      <div className="grid grid-cols-2 divide-y divide-[#E5E5E0] border-b border-[#E5E5E0] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        <StatCard
          label="Matching records"
          value={filteredEvents.length.toLocaleString()}
          loading={loading && events.length === 0}
        />
        <StatCard
          label="Strongest magnitude"
          value={stats.strongest !== null ? formatMagnitude(stats.strongest) : '—'}
          unit={stats.strongest !== null ? 'Mw' : undefined}
          tone={stats.strongest >= 5 ? 'danger' : stats.strongest >= 4 ? 'accent' : 'default'}
          loading={loading && events.length === 0}
        />
        <StatCard
          label="Average depth"
          value={avgDepth !== null ? formatDepth(avgDepth) : '—'}
          loading={loading && events.length === 0}
        />
        <StatCard
          label="Significant (M 4.5+)"
          value={stats.significant.toLocaleString()}
          tone={stats.significant > 0 ? 'accent' : 'default'}
          loading={loading && events.length === 0}
        />
      </div>

      {selectedEvent && (
        <div className="mt-6">
          <EarthquakeDetailsPanel
            event={selectedEvent}
            onClose={() => onSelectEvent(null)}
            useUTC={useUTC}
          />
        </div>
      )}

      <div className="mt-8">
        <EarthquakeTable
          events={filteredEvents}
          selectedEventId={selectedEvent?.id}
          onSelectEvent={onSelectEvent}
          useUTC={useUTC}
          loading={loading}
          title="Complete earthquake event log"
        />
      </div>
    </div>
  );
}
