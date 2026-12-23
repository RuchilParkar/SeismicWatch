import React from 'react';
import {
  Activity,
  AlertTriangle,
  Gauge,
  TrendingUp,
} from 'lucide-react';
import StatCard from '../components/StatCard';
import FilterBar from '../components/FilterBar';
import EarthquakeMap from '../components/EarthquakeMap';
import EarthquakeTable from '../components/EarthquakeTable';
import EarthquakeDetailsPanel from '../components/EarthquakeDetailsPanel';
import {
  computeStatistics,
  formatMagnitude,
} from '../utils/earthquakeHelpers';

export default function Dashboard({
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
  mapOnly = false,
  maxMarkers = 1500,
}) {
  const stats = computeStatistics(events);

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

      {!mapOnly && (
        <section
          aria-label="Key seismic statistics"
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
        >
          <StatCard
            label="Total Earthquakes"
            value={stats.total.toLocaleString()}
            subtitle={`${stats.shallowCount.toLocaleString()} shallow (< 70 km depth)`}
            icon={Activity}
            accent="neutral"
            loading={loading && events.length === 0}
          />
          <StatCard
            label="Strongest Magnitude"
            value={stats.strongest !== null ? formatMagnitude(stats.strongest) : '—'}
            unit={stats.strongest !== null ? 'Mw' : undefined}
            subtitle={stats.strongestEvent?.place || 'No events recorded'}
            icon={TrendingUp}
            accent={
              stats.strongest >= 5
                ? 'red'
                : stats.strongest >= 4
                ? 'orange'
                : stats.strongest >= 2
                ? 'yellow'
                : 'green'
            }
            loading={loading && events.length === 0}
            onClick={
              stats.strongestEvent ? () => onSelectEvent(stats.strongestEvent) : undefined
            }
          />
          <StatCard
            label="Average Magnitude"
            value={stats.average !== null ? stats.average.toFixed(2) : '—'}
            unit={stats.average !== null ? 'avg' : undefined}
            subtitle="Mean across valid readings"
            icon={Gauge}
            accent="yellow"
            loading={loading && events.length === 0}
          />
          <StatCard
            label="Significant (M 4.5+)"
            value={stats.significant.toLocaleString()}
            subtitle={
              stats.tsunamiWarnings > 0
                ? `${stats.tsunamiWarnings} tsunami alert${stats.tsunamiWarnings > 1 ? 's' : ''} active`
                : 'No tsunami alerts flagged'
            }
            icon={AlertTriangle}
            accent={stats.significant > 0 ? 'orange' : 'green'}
            loading={loading && events.length === 0}
            onClick={() => onMinMagChange(minMag === '4.5' ? 'all' : '4.5')}
          />
        </section>
      )}

      {/* Selected Event Details Panel */}
      {selectedEvent && (
        <EarthquakeDetailsPanel
          event={selectedEvent}
          onClose={() => onSelectEvent(null)}
          useUTC={useUTC}
        />
      )}

      {/* Interactive Global Earthquake Map */}
      <EarthquakeMap
        events={filteredEvents}
        selectedEvent={selectedEvent}
        onSelectEvent={onSelectEvent}
        useUTC={useUTC}
        heightClass={mapOnly ? 'h-[calc(100vh-220px)] min-h-[460px]' : 'h-[430px] lg:h-[470px]'}
        loading={loading}
        maxMarkers={maxMarkers}
      />

      {/* Activity Table (shown on Overview) */}
      {!mapOnly && (
        <EarthquakeTable
          events={filteredEvents}
          selectedEventId={selectedEvent?.id}
          onSelectEvent={onSelectEvent}
          useUTC={useUTC}
          loading={loading}
        />
      )}
    </div>
  );
}
