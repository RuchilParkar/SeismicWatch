import React from 'react';
import FilterBar from '../components/FilterBar';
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
}) {
  const stats = computeStatistics(filteredEvents);
  const avgDepth =
    filteredEvents.length > 0
      ? filteredEvents.reduce((acc, ev) => acc + (ev.depth || 0), 0) /
        filteredEvents.filter((ev) => ev.depth !== null).length
      : null;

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

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-lg border border-[#1b263b] bg-[#0c1220] px-4 py-3">
          <div className="text-[11px] font-medium text-slate-500">Matching Records</div>
          <div className="mt-1 font-mono text-lg font-semibold text-slate-100 tabular-nums">
            {filteredEvents.length.toLocaleString()}
          </div>
        </div>
        <div className="rounded-lg border border-[#1b263b] bg-[#0c1220] px-4 py-3">
          <div className="text-[11px] font-medium text-slate-500">Highest Recorded</div>
          <div className="mt-1 font-mono text-lg font-semibold text-red-400 tabular-nums">
            {stats.strongest !== null ? `M ${formatMagnitude(stats.strongest)}` : '—'}
          </div>
        </div>
        <div className="rounded-lg border border-[#1b263b] bg-[#0c1220] px-4 py-3">
          <div className="text-[11px] font-medium text-slate-500">Average Depth</div>
          <div className="mt-1 font-mono text-lg font-semibold text-slate-200 tabular-nums">
            {avgDepth !== null && Number.isFinite(avgDepth) ? formatDepth(avgDepth) : '—'}
          </div>
        </div>
        <div className="rounded-lg border border-[#1b263b] bg-[#0c1220] px-4 py-3">
          <div className="text-[11px] font-medium text-slate-500">Significant (M 4.5+)</div>
          <div className="mt-1 font-mono text-lg font-semibold text-orange-400 tabular-nums">
            {stats.significant.toLocaleString()}
          </div>
        </div>
      </div>

      {selectedEvent && (
        <EarthquakeDetailsPanel
          event={selectedEvent}
          onClose={() => onSelectEvent(null)}
          useUTC={useUTC}
        />
      )}

      <EarthquakeTable
        events={filteredEvents}
        selectedEventId={selectedEvent?.id}
        onSelectEvent={onSelectEvent}
        useUTC={useUTC}
        loading={loading}
        title="Complete Earthquake Event Log"
      />
    </div>
  );
}
