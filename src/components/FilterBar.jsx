import React from 'react';
import { Download, Search, X } from 'lucide-react';
import { TIME_RANGES } from '../services/earthquakeApi';

const MAG_FILTERS = [
  { value: 'all', label: 'All Magnitudes' },
  { value: '2', label: 'M 2.0+' },
  { value: '4', label: 'M 4.0+' },
  { value: '4.5', label: 'M 4.5+ (Significant)' },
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
    <div className="flex flex-col gap-3 rounded-lg border border-[#1b263b] bg-[#0c1220] p-3 xl:flex-row xl:items-center xl:justify-between">
      {/* Time range segmented buttons */}
      <div className="flex flex-wrap items-center gap-1 rounded-md border border-[#1b263b] bg-[#070b14] p-1" role="group" aria-label="Time range filter">
        {TIME_RANGES.map((range) => {
          const active = timeRange === range.id;
          return (
            <button
              key={range.id}
              type="button"
              onClick={() => onTimeRangeChange(range.id)}
              aria-pressed={active}
              className={`rounded px-2.5 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? 'bg-[#1a253b] text-slate-100 shadow-sm'
                  : 'text-slate-400 hover:bg-[#101829] hover:text-slate-200'
              }`}
            >
              <span className="hidden sm:inline">{range.label}</span>
              <span className="sm:hidden">{range.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Right controls: search, magnitude filter, export */}
      <div className="flex flex-wrap items-center gap-2">
        {showSearch && (
          <div className="relative min-w-[180px] flex-1 sm:w-56 sm:flex-none">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search location or ID…"
              aria-label="Search earthquakes by location"
              className="h-8.5 w-full rounded-md border border-[#1b263b] bg-[#070b14] pl-8 pr-7 text-xs text-slate-200 placeholder-slate-500 transition-colors focus:border-amber-500/60 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-200"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}

        <select
          value={minMag}
          onChange={(e) => onMinMagChange(e.target.value)}
          aria-label="Filter by minimum magnitude"
          className="h-8.5 rounded-md border border-[#1b263b] bg-[#070b14] px-2.5 text-xs text-slate-200 focus:border-amber-500/60 focus:outline-none"
        >
          {MAG_FILTERS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        {typeof filteredCount === 'number' && typeof totalCount === 'number' && (
          <span className="hidden rounded border border-[#1b263b] bg-[#070b14] px-2 py-1 font-mono text-[11px] text-slate-400 tabular-nums md:inline-block">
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
            className="flex h-8.5 items-center gap-1.5 rounded-md border border-[#283652] bg-[#11192c] px-2.5 text-xs font-medium text-slate-200 transition-colors hover:bg-[#19253f] hover:text-white disabled:cursor-not-allowed disabled:opacity-45"
            title="Export filtered earthquakes to CSV"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">CSV</span>
          </button>
        )}
      </div>
    </div>
  );
}
