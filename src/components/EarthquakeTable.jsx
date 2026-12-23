import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ExternalLink,
  MapPin,
  Waves,
} from 'lucide-react';
import {
  formatCoordinates,
  formatDate,
  formatDepth,
  formatMagnitude,
  formatTime,
  getMagnitudeStyle,
} from '../utils/earthquakeHelpers';

const PAGE_SIZE = 20;

export default function EarthquakeTable({
  events = [],
  selectedEventId,
  onSelectEvent,
  useUTC = false,
  loading = false,
  title = 'Recent Earthquake Activity',
}) {
  const [sortField, setSortField] = useState('time'); // 'time' | 'magnitude' | 'depth'
  const [sortDir, setSortDir] = useState('desc');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  };

  const sortedEvents = useMemo(() => {
    const dir = sortDir === 'asc' ? 1 : -1;
    return [...events].sort((a, b) => {
      const av = a[sortField] ?? -Infinity;
      const bv = b[sortField] ?? -Infinity;
      return (av - bv) * dir;
    });
  }, [events, sortField, sortDir]);

  const displayedEvents = sortedEvents.slice(0, visibleCount);
  const hasMore = sortedEvents.length > visibleCount;

  const renderSortIcon = (field) => {
    if (sortField !== field) {
      return <ArrowUpDown className="h-3 w-3 text-slate-600" />;
    }
    return sortDir === 'desc' ? (
      <ArrowDown className="h-3 w-3 text-amber-400" />
    ) : (
      <ArrowUp className="h-3 w-3 text-amber-400" />
    );
  };

  return (
    <div className="overflow-hidden rounded-lg border border-[#1b263b] bg-[#0c1220]">
      {/* Table Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1b263b] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <h2 className="text-xs font-semibold tracking-wide text-slate-200 uppercase">
            {title}
          </h2>
          <span className="rounded border border-[#1b263b] bg-[#070b14] px-2 py-0.5 font-mono text-[11px] text-slate-400 tabular-nums">
            {events.length.toLocaleString()}
          </span>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-slate-500">
          <span>Click any row to locate on map &amp; view details</span>
        </div>
      </div>

      {/* Loading skeleton */}
      {loading && events.length === 0 ? (
        <div className="divide-y divide-[#151f33] p-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 py-3">
              <div className="skeleton h-6 w-14 rounded" />
              <div className="skeleton h-4 flex-1 rounded" />
              <div className="skeleton hidden h-4 w-20 rounded sm:block" />
              <div className="skeleton hidden h-4 w-24 rounded md:block" />
              <div className="skeleton hidden h-4 w-32 rounded lg:block" />
            </div>
          ))}
        </div>
      ) : sortedEvents.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
          <MapPin className="h-6 w-6 text-slate-600" />
          <p className="mt-2 text-sm font-medium text-slate-300">No matching earthquakes found</p>
          <p className="mt-1 text-xs text-slate-500">
            Try adjusting your time range, magnitude threshold, or search query.
          </p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#1b263b] bg-[#090e19] text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                  <th className="py-2.5 pl-4 pr-3">
                    <button
                      type="button"
                      onClick={() => handleSort('magnitude')}
                      className="inline-flex items-center gap-1 hover:text-slate-100"
                    >
                      Mag {renderSortIcon('magnitude')}
                    </button>
                  </th>
                  <th className="px-3 py-2.5">Location</th>
                  <th className="px-3 py-2.5">
                    <button
                      type="button"
                      onClick={() => handleSort('depth')}
                      className="inline-flex items-center gap-1 hover:text-slate-100"
                    >
                      Depth {renderSortIcon('depth')}
                    </button>
                  </th>
                  <th className="px-3 py-2.5">
                    <button
                      type="button"
                      onClick={() => handleSort('time')}
                      className="inline-flex items-center gap-1 hover:text-slate-100"
                    >
                      Date {renderSortIcon('time')}
                    </button>
                  </th>
                  <th className="px-3 py-2.5">Time</th>
                  <th className="px-3 py-2.5">Coordinates</th>
                  <th className="py-2.5 pl-3 pr-4 text-right">USGS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#151f33]">
                {displayedEvents.map((ev) => {
                  const style = getMagnitudeStyle(ev.magnitude);
                  const isSelected = selectedEventId === ev.id;
                  return (
                    <tr
                      key={ev.id}
                      onClick={() => onSelectEvent?.(ev)}
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectEvent?.(ev);
                        }
                      }}
                      className={`cursor-pointer transition-colors focus:outline-none focus-visible:bg-[#162036] ${
                        isSelected
                          ? 'bg-[#162238] text-white'
                          : 'hover:bg-[#10182b] text-slate-300'
                      }`}
                    >
                      <td className="whitespace-nowrap py-2.5 pl-4 pr-3">
                        <span
                          className={`inline-flex min-w-12 items-center justify-center rounded border px-2 py-0.5 font-mono text-xs font-semibold tabular-nums ${style.bgClass} ${style.textClass} ${style.borderClass}`}
                        >
                          {formatMagnitude(ev.magnitude)}
                        </span>
                      </td>
                      <td className="max-w-[280px] px-3 py-2.5">
                        <div className="flex items-center gap-2">
                          <span className="truncate font-medium text-slate-100" title={ev.place}>
                            {ev.place}
                          </span>
                          {ev.tsunami && (
                            <span
                              className="inline-flex shrink-0 items-center gap-0.5 rounded border border-red-500/40 bg-red-500/15 px-1.5 py-0.5 text-[10px] font-medium text-red-300"
                              title="Tsunami alert flagged"
                            >
                              <Waves className="h-2.5 w-2.5" />
                              Tsunami
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 font-mono text-slate-300 tabular-nums">
                        {formatDepth(ev.depth)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-slate-300 tabular-nums">
                        {formatDate(ev.time, useUTC)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 font-mono text-slate-400 tabular-nums">
                        {formatTime(ev.time, useUTC)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 font-mono text-[11px] text-slate-400 tabular-nums">
                        {formatCoordinates(ev.latitude, ev.longitude)}
                      </td>
                      <td className="whitespace-nowrap py-2.5 pl-3 pr-4 text-right">
                        {ev.url ? (
                          <a
                            href={ev.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 rounded border border-[#1f2c44] bg-[#090e19] px-2 py-1 text-[11px] font-medium text-slate-300 transition-colors hover:border-amber-500/40 hover:text-amber-300"
                            aria-label={`Open USGS event page for ${ev.place}`}
                          >
                            Details
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : (
                          <span className="text-slate-600">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {hasMore && (
            <div className="flex items-center justify-between border-t border-[#1b263b] bg-[#090e19] px-4 py-2.5">
              <span className="text-[11px] text-slate-500 tabular-nums">
                Showing {displayedEvents.length.toLocaleString()} of{' '}
                {sortedEvents.length.toLocaleString()} events
              </span>
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE * 2)}
                className="rounded border border-[#283652] bg-[#11192c] px-3 py-1 text-xs font-medium text-slate-200 transition-colors hover:bg-[#19253f] hover:text-white"
              >
                Load more events
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
