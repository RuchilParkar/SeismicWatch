import React, { useMemo } from 'react';
import BackButton from '../components/BackButton';
import StatCard from '../components/StatCard';
import FilterBar from '../components/FilterBar';
import EarthquakeMap from '../components/EarthquakeMap';
import EarthquakeTable from '../components/EarthquakeTable';
import EarthquakeDetailsPanel from '../components/EarthquakeDetailsPanel';
import { getTimeRangeConfig } from '../services/earthquakeApi';
import { computeStatistics, formatMagnitude } from '../utils/earthquakeHelpers';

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
  onGoBack,
  canGoBack = false,
}) {
  const stats = useMemo(() => computeStatistics(events), [events]);
  const rangeConfig = getTimeRangeConfig(timeRange);

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Editorial Hero (Overview only) */}
      {!mapOnly && (
        <section className="mb-6 border-b border-[#E5E5E0] pb-6 sm:mb-8 sm:pb-7">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-[11px] font-medium tracking-[0.14em] text-[#E66B35] uppercase">
                Global Seismic Activity
              </p>
              <h1 className="mt-2 font-serif text-[28px] font-normal leading-[1.15] tracking-[-0.02em] text-[#171717] sm:mt-2.5 sm:text-[42px]">
                Understanding Earth&apos;s movement through real-time seismic data.
              </h1>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-x-5 gap-y-1 text-[12px] text-[#777777] lg:flex-col lg:items-end">
              <div>
                Period:{' '}
                <span className="font-medium text-[#171717]">{rangeConfig.label}</span>
              </div>
              <div className="font-mono text-[11px] text-[#777777]">
                Source: USGS Earthquake API
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Map-only compact header with back button */}
      {mapOnly && (
        <div className="mb-5">
          {onGoBack && (
            <div className="mb-4">
              <BackButton
                onClick={onGoBack}
                label={canGoBack ? 'Back' : 'Back to overview'}
              />
            </div>
          )}
          <h1 className="font-serif text-[26px] font-normal tracking-[-0.015em] text-[#171717] sm:text-[32px]">
            Live Seismic Map
          </h1>
          <p className="mt-1 text-[13px] text-[#777777]">
            Real-time global epicenters from the USGS feed · {rangeConfig.label}
          </p>
        </div>
      )}

      {/* Controls */}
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

      {/* Four statistics in a single horizontal row with thin vertical lines */}
      {!mapOnly && (
        <section
          aria-label="Key seismic statistics"
          className="grid grid-cols-1 divide-y divide-[#E5E5E0] border-b border-[#E5E5E0] min-[360px]:grid-cols-2 min-[360px]:divide-x sm:grid-cols-4 sm:divide-y-0"
        >
          <StatCard
            label="Total earthquakes"
            value={stats.total.toLocaleString()}
            detail={`${stats.shallowCount.toLocaleString()} shallow (<70 km)`}
            loading={loading && events.length === 0}
          />
          <StatCard
            label="Strongest magnitude"
            value={stats.strongest !== null ? formatMagnitude(stats.strongest) : '—'}
            unit={stats.strongest !== null ? 'Mw' : undefined}
            detail={stats.strongestEvent?.place || 'No events recorded'}
            tone={
              stats.strongest >= 5
                ? 'danger'
                : stats.strongest >= 4
                ? 'accent'
                : 'default'
            }
            loading={loading && events.length === 0}
            onClick={
              stats.strongestEvent ? () => onSelectEvent(stats.strongestEvent) : undefined
            }
          />
          <StatCard
            label="Average magnitude"
            value={stats.average !== null ? stats.average.toFixed(2) : '—'}
            detail="Mean across valid readings"
            loading={loading && events.length === 0}
          />
          <StatCard
            label="Significant earthquakes"
            value={stats.significant.toLocaleString()}
            detail={
              stats.tsunamiWarnings > 0
                ? `${stats.tsunamiWarnings} tsunami alert${stats.tsunamiWarnings > 1 ? 's' : ''}`
                : 'Magnitude 4.5 or higher'
            }
            tone={stats.significant > 0 ? 'accent' : 'default'}
            loading={loading && events.length === 0}
            onClick={() => onMinMagChange(minMag === '4.5' ? 'all' : '4.5')}
          />
        </section>
      )}

      {/* World Map Centrepiece */}
      <section className="mt-6 sm:mt-7" aria-label="Interactive global earthquake map">
        <EarthquakeMap
          events={filteredEvents}
          selectedEvent={selectedEvent}
          onSelectEvent={onSelectEvent}
          useUTC={useUTC}
          heightClass={
            mapOnly
              ? 'h-[60vh] min-h-[360px] sm:h-[calc(100vh-280px)] sm:min-h-[480px]'
              : 'h-[340px] sm:h-[440px] lg:h-[540px]'
          }
          loading={loading}
          maxMarkers={maxMarkers}
        />
      </section>

      {/* Selected Event Inspector */}
      {selectedEvent && (
        <section className="mt-6">
          <EarthquakeDetailsPanel
            event={selectedEvent}
            onClose={() => onSelectEvent(null)}
            useUTC={useUTC}
          />
        </section>
      )}

      {/* Recent Earthquake Activity Table */}
      {!mapOnly && (
        <section className="mt-8" aria-label="Recent earthquake activity">
          <EarthquakeTable
            events={filteredEvents}
            selectedEventId={selectedEvent?.id}
            onSelectEvent={onSelectEvent}
            useUTC={useUTC}
            loading={loading}
          />
        </section>
      )}
    </div>
  );
}
