import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, ExternalLink } from 'lucide-react';
import {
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
  title = 'Recent earthquake activity',
}) {
  const [sortField, setSortField] = useState('time');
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
      return <ArrowUpDown className="h-3 w-3 text-[#C2C2BA]" strokeWidth={1.6} />;
    }
    return sortDir === 'desc' ? (
      <ArrowDown className="h-3 w-3 text-[#E66B35]" strokeWidth={1.8} />
    ) : (
      <ArrowUp className="h-3 w-3 text-[#E66B35]" strokeWidth={1.8} />
    );
  };

  return (
    <div className="border border-[#E5E5E0] bg-[#FFFFFF]">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E5E5E0] px-4 py-3.5 sm:px-5">
        <div className="flex items-baseline gap-3">
          <h2 className="text-[14px] font-medium text-[#171717]">{title}</h2>
          <span className="font-mono text-[11px] text-[#777777] tabular-nums">
            {events.length.toLocaleString()} records
          </span>
        </div>

        {/* Mobile sort toggle */}
        <div className="flex items-center gap-3 text-[11px] sm:hidden">
          <button
            type="button"
            onClick={() => handleSort('time')}
            className={`inline-flex items-center gap-1 ${
              sortField === 'time' ? 'font-medium text-[#171717]' : 'text-[#777777]'
            }`}
          >
            Time {renderSortIcon('time')}
          </button>
          <button
            type="button"
            onClick={() => handleSort('magnitude')}
            className={`inline-flex items-center gap-1 ${
              sortField === 'magnitude' ? 'font-medium text-[#171717]' : 'text-[#777777]'
            }`}
          >
            Mag {renderSortIcon('magnitude')}
          </button>
        </div>

        <span className="hidden text-[12px] text-[#777777] sm:inline">
          Click any row to inspect &amp; locate on map
        </span>
      </div>

      {loading && events.length === 0 ? (
        <div className="divide-y divide-[#EFEFEA] px-4 py-2 sm:px-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 py-3">
              <div className="skeleton h-4 w-12" />
              <div className="skeleton h-4 flex-1" />
              <div className="skeleton hidden h-4 w-16 sm:block" />
              <div className="skeleton hidden h-4 w-24 md:block" />
            </div>
          ))}
        </div>
      ) : sortedEvents.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="text-[14px] font-medium text-[#171717]">No matching earthquakes</p>
          <p className="mt-1 text-[13px] text-[#777777]">
            Try changing the monitoring period, magnitude threshold, or search query.
          </p>
        </div>
      ) : (
        <>
          {/* Compact mobile event rows (no horizontal scroll needed) */}
          <div className="divide-y divide-[#EFEFEA] sm:hidden">
            {displayedEvents.map((ev) => {
              const style = getMagnitudeStyle(ev.magnitude);
              const isSelected = selectedEventId === ev.id;
              return (
                <div
                  key={ev.id}
                  onClick={() => onSelectEvent?.(ev)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectEvent?.(ev);
                    }
                  }}
                  className={`flex cursor-pointer flex-col gap-1.5 px-4 py-3 transition-colors active:bg-[#F2F1EC] ${
                    isSelected ? 'bg-[#F5F2EC]' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: style.color }}
                      />
                      <span
                        className="shrink-0 font-mono text-[13px] font-semibold tabular-nums"
                        style={{ color: ev.magnitude >= 4 ? style.stroke : '#171717' }}
                      >
                        M {formatMagnitude(ev.magnitude)}
                      </span>
                      {ev.tsunami && (
                        <span className="shrink-0 font-mono text-[10px] font-semibold text-[#D94343]">
                          TSUNAMI
                        </span>
                      )}
                    </div>
                    {ev.url && (
                      <a
                        href={ev.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex shrink-0 items-center gap-1 text-[11px] text-[#777777] hover:text-[#E66B35]"
                        aria-label={`USGS report for ${ev.place}`}
                      >
                        USGS
                        <ExternalLink className="h-3 w-3" strokeWidth={1.6} />
                      </a>
                    )}
                  </div>

                  <p className="text-[13px] leading-snug text-[#171717]">{ev.place}</p>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 font-mono text-[11px] text-[#777777] tabular-nums">
                    <span>{formatDepth(ev.depth)}</span>
                    <span>{formatDate(ev.time, useUTC)}</span>
                    <span>{formatTime(ev.time, useUTC)}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Tablet & Desktop data table */}
          <div className="hidden overflow-x-auto sm:block">
            <table className="w-full min-w-[660px] border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#E5E5E0] bg-[#FAF9F6] text-[11px] font-medium text-[#777777]">
                  <th className="py-2.5 pl-5 pr-4">
                    <button
                      type="button"
                      onClick={() => handleSort('magnitude')}
                      className="inline-flex items-center gap-1 hover:text-[#171717]"
                    >
                      Magnitude {renderSortIcon('magnitude')}
                    </button>
                  </th>
                  <th className="px-4 py-2.5">Location</th>
                  <th className="px-4 py-2.5">
                    <button
                      type="button"
                      onClick={() => handleSort('depth')}
                      className="inline-flex items-center gap-1 hover:text-[#171717]"
                    >
                      Depth {renderSortIcon('depth')}
                    </button>
                  </th>
                  <th className="px-4 py-2.5">
                    <button
                      type="button"
                      onClick={() => handleSort('time')}
                      className="inline-flex items-center gap-1 hover:text-[#171717]"
                    >
                      Date {renderSortIcon('time')}
                    </button>
                  </th>
                  <th className="px-4 py-2.5">Time</th>
                  <th className="py-2.5 pl-4 pr-5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEFEA]">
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
                      className={`cursor-pointer transition-colors focus:outline-none focus-visible:bg-[#F7F7F4] ${
                        isSelected ? 'bg-[#F5F2EC]' : 'hover:bg-[#FAF9F6]'
                      }`}
                    >
                      <td className="whitespace-nowrap py-3 pl-5 pr-4">
                        <span className="inline-flex items-center gap-2 font-mono text-[13px] font-medium tabular-nums">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: style.color }}
                          />
                          <span
                            style={{
                              color: ev.magnitude >= 4 ? style.stroke : '#171717',
                            }}
                          >
                            {formatMagnitude(ev.magnitude)}
                          </span>
                        </span>
                      </td>
                      <td className="max-w-[340px] px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-[#171717]" title={ev.place}>
                            {ev.place}
                          </span>
                          {ev.tsunami && (
                            <span className="shrink-0 font-mono text-[10px] font-semibold text-[#D94343]">
                              TSUNAMI
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-[12px] text-[#555555] tabular-nums">
                        {formatDepth(ev.depth)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-[12px] text-[#555555] tabular-nums">
                        {formatDate(ev.time, useUTC)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-[12px] text-[#777777] tabular-nums">
                        {formatTime(ev.time, useUTC)}
                      </td>
                      <td className="whitespace-nowrap py-3 pl-4 pr-5 text-right">
                        {ev.url ? (
                          <a
                            href={ev.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 text-[12px] text-[#777777] underline-offset-2 transition-colors hover:text-[#E66B35] hover:underline"
                            aria-label={`Open USGS report for ${ev.place}`}
                          >
                            USGS
                            <ExternalLink className="h-3 w-3" strokeWidth={1.6} />
                          </a>
                        ) : (
                          <span className="text-[#92928C]">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {hasMore && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E5E0] bg-[#FAF9F6] px-4 py-3 sm:px-5">
              <span className="font-mono text-[11px] text-[#777777] tabular-nums">
                Showing {displayedEvents.length.toLocaleString()} of{' '}
                {sortedEvents.length.toLocaleString()}
              </span>
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE * 2)}
                className="min-h-[36px] border border-[#CFCFC7] bg-[#FFFFFF] px-3 py-1.5 text-[12px] font-medium text-[#171717] transition-colors hover:border-[#171717]"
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
