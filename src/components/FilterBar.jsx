import React from 'react';
import { Download, Search, X } from 'lucide-react';
import { TIME_RANGES } from '../services/earthquakeApi';

const MAG_FILTERS = [
  { value: 'all', label: 'All magnitudes' },
  { value: '2', label: 'M 2.0+' },
  { value: '4', label: 'M 4.0+' },
  { value: '4.5', label: 'M 4.5+ significant' },
  { value: '5', label: 'M 5.0+' },
  { value: '6', label: 'M 6.0+' },
];

export default function FilterBar({
  timeRange,
  onTimeRangeChange,
  searchQuery,
  onSearchChange,
  minMag,
  onMinMagChange,
  filteredCount,
  totalCount,
  onExportCsv,
  showSearch = true,
  showExport = true,
}) {
  return (
    <div className="flex flex-col gap-3 border-b border-[#E5E5E0] pb-4 lg:flex-row lg:items-center lg:justify-between">
      {/* Timeframe selector — touch-friendly typographic tabs */}
      <div
        className="flex flex-wrap items-center gap-x-4 gap-y-1 sm:gap-x-5"
        role="group"
        aria-label="Monitoring period"
      >
        {TIME_RANGES.map((range) => {
          const active = timeRange === range.id;
          return (
            <button
              key={range.id}
              type="button"
              onClick={() => onTimeRangeChange(range.id)}
              aria-pressed={active}
              className={`min-h-[36px] border-b-2 pb-1 text-[12px] transition-colors sm:min-h-0 sm:pb-1.5 ${
                active
                  ? 'border-[#171717] font-medium text-[#171717]'
                  : 'border-transparent text-[#777777] hover:text-[#171717]'
              }`}
            >
              <span className="hidden sm:inline">{range.label}</span>
              <span className="sm:hidden">{range.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Right controls — full-width responsive stacking on narrow screens */}
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2.5">
        {showSearch && (
          <div className="relative w-full sm:w-56">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#92928C]"
              strokeWidth={1.6}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search location or ID"
              aria-label="Search earthquakes by location"
              className="h-10 w-full border border-[#E5E5E0] bg-[#FFFFFF] pl-8 pr-8 text-[13px] text-[#171717] placeholder-[#92928C] transition-colors focus:border-[#171717] focus:outline-none sm:h-8 sm:text-[12px]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#92928C] hover:text-[#171717]"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}

        <div className="flex items-center gap-2">
          <select
            value={minMag}
            onChange={(e) => onMinMagChange(e.target.value)}
            aria-label="Filter by minimum magnitude"
            className="h-10 min-w-0 flex-1 border border-[#E5E5E0] bg-[#FFFFFF] px-2.5 text-[13px] text-[#171717] focus:border-[#171717] focus:outline-none sm:h-8 sm:flex-none sm:text-[12px]"
          >
            {MAG_FILTERS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          {typeof filteredCount === 'number' && typeof totalCount === 'number' && (
            <span className="hidden font-mono text-[11px] text-[#777777] tabular-nums md:inline-block">
              {filteredCount === totalCount
                ? `${totalCount.toLocaleString()} events`
                : `${filteredCount.toLocaleString()} / ${totalCount.toLocaleString()}`}
            </span>
          )}

          {showExport && (
            <button
              type="button"
              onClick={onExportCsv}
              disabled={filteredCount === 0}
              className="flex h-10 shrink-0 items-center gap-1.5 border border-[#E5E5E0] bg-[#FFFFFF] px-3 text-[12px] font-medium text-[#171717] transition-colors hover:border-[#171717] disabled:cursor-not-allowed disabled:opacity-40 sm:h-8"
              title="Export filtered records to CSV"
            >
              <Download className="h-3.5 w-3.5 sm:h-3 sm:w-3" strokeWidth={1.6} />
              <span>CSV</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
