import React, { useEffect, useState } from 'react';
import { Bell, Menu, Radio, RefreshCw } from 'lucide-react';
import { formatDate, formatTime } from '../utils/earthquakeHelpers';

const PAGE_TITLES = {
  overview: { title: 'Global Overview', subtitle: 'Real-time USGS seismic telemetry' },
  map: { title: 'Live Earthquake Map', subtitle: 'Interactive global epicenter view' },
  history: { title: 'Earthquake History', subtitle: 'Searchable event log and exports' },
  analytics: { title: 'Seismic Analytics', subtitle: 'Magnitude, depth and temporal distributions' },
  settings: { title: 'System Settings', subtitle: 'Refresh intervals, display units and alerts' },
};

export default function Navbar({
  activePage,
  onOpenMobileMenu,
  onManualRefresh,
  isRefreshing,
  lastUpdated,
  nextRefreshSec,
  autoRefreshEnabled,
  apiStatus,
  useUTC,
  unreadAlerts,
  onOpenAlerts,
}) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const meta = PAGE_TITLES[activePage] || PAGE_TITLES.overview;

  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-[#1b263b] bg-[#090e19]/95 px-4 backdrop-blur-sm lg:px-6">
      {/* Left: mobile menu + page title */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="rounded-md border border-[#1b263b] bg-[#0c1220] p-2 text-slate-300 hover:bg-[#162036] hover:text-white lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-4.5 w-4.5" />
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-sm font-semibold text-slate-100 sm:text-base">
            {meta.title}
          </h1>
          <p className="hidden truncate text-xs text-slate-500 sm:block">{meta.subtitle}</p>
        </div>
      </div>

      {/* Right: status, clock, refresh controls */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Global monitoring status */}
        <div
          className="hidden items-center gap-2 rounded-md border border-[#1b263b] bg-[#0c1220] px-2.5 py-1.5 md:flex"
          title="Global seismic monitoring status"
        >
          <Radio
            className={`h-3.5 w-3.5 ${
              apiStatus === 'error' ? 'text-red-400' : 'text-emerald-400'
            }`}
          />
          <span className="text-[11px] font-medium tracking-wide text-slate-300 uppercase">
            {apiStatus === 'error' ? 'Degraded' : 'Monitoring'}
          </span>
        </div>

        {/* Live date & time */}
        <div className="hidden flex-col items-end border-r border-[#1b263b] pr-3 xl:flex">
          <span className="font-mono text-xs font-medium text-slate-200 tabular-nums">
            {formatTime(now, useUTC)}
          </span>
          <span className="text-[11px] text-slate-500">{formatDate(now, useUTC)}</span>
        </div>

        {/* Data refresh indicator */}
        <div className="hidden flex-col items-end sm:flex">
          <span className="text-[11px] text-slate-400">
            {isRefreshing
              ? 'Updating…'
              : lastUpdated
              ? `Updated ${formatTime(lastUpdated, useUTC)}`
              : 'Awaiting data'}
          </span>
          <span className="font-mono text-[10px] text-slate-500 tabular-nums">
            {autoRefreshEnabled
              ? `Auto sync in ${nextRefreshSec}s`
              : 'Auto sync paused'}
          </span>
        </div>

        {/* Alerts bell */}
        <button
          type="button"
          onClick={onOpenAlerts}
          className="relative flex h-9 w-9 items-center justify-center rounded-md border border-[#1b263b] bg-[#0c1220] text-slate-300 transition-colors hover:border-[#283652] hover:bg-[#162036] hover:text-white"
          aria-label="Significant event alerts"
          title="Significant event alerts (M 4.5+)"
        >
          <Bell className="h-4 w-4" />
          {unreadAlerts > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 font-mono text-[10px] font-semibold text-white tabular-nums">
              {unreadAlerts > 9 ? '9+' : unreadAlerts}
            </span>
          )}
        </button>

        {/* Manual refresh button */}
        <button
          type="button"
          onClick={onManualRefresh}
          disabled={isRefreshing}
          className="flex h-9 items-center gap-2 rounded-md border border-[#283652] bg-[#11192c] px-3 text-xs font-medium text-slate-200 transition-colors hover:bg-[#19253f] hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
          aria-label="Refresh earthquake data now"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin text-amber-400' : ''}`} />
          <span className="hidden sm:inline">{isRefreshing ? 'Syncing' : 'Refresh'}</span>
        </button>
      </div>
    </header>
  );
}
