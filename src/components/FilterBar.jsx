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
      {/* Timeframe selector — clean typographic tabs */}
      <div className="flex flex-wrap items-center gap-5" role="group" aria-label="Monitoring period">
        {TIME_RANGES.map((range) => {
          const active = timeRange === range.id;
          return (
            <button
              key={range.id}
              type="button"
              onClick={() => onTimeRangeChange(range.id)}
              aria-pressed={active}
              className={`border-b-2 pb-1 text-[12px] transition-colors ${
                active
                  ? 'border-[#171717] font-medium text-[#171717]'
                  : 'border-transparent text-[#777777] hover:text-[#171717]'
              }`}
            >
              {range.label}
            </button>
          );
        })}
      </div>

      {/* Right controls */}
      <div className="flex flex-wrap items-center gap-2.5">
        {showSearch && (
          <div className="relative min-w-[190px] flex-1 sm:w-56 sm:flex-none">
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
              className="h-8 w-full border border-[#E5E5E0] bg-[#FFFFFF] pl-8 pr-7 text-[12px] text-[#171717] placeholder-[#92928C] transition-colors focus:border-[#171717] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[#92928C] hover:text-[#171717]"
                aria-label="Clear search"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        )}

        <select
          value={minMag}
          onChange={(e) => onMinMagChange(e.target.value)}
          aria-label="Filter by minimum magnitude"
          className="h-8 border border-[#E5E5E0] bg-[#FFFFFF] px-2.5 text-[12px] text-[#171717] focus:border-[#171717] focus:outline-none"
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
            className="flex h-8 items-center gap-1.5 border border-[#E5E5E0] bg-[#FFFFFF] px-3 text-[12px] font-medium text-[#171717] transition-colors hover:border-[#171717] disabled:cursor-not-allowed disabled:opacity-40"
            title="Export filtered records to CSV"
          >
            <Download className="h-3 w-3" strokeWidth={1.6} />
            <span>CSV</span>
          </button>
        )}
      </div>
    </div>
  );
}
