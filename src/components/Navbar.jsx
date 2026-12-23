import React, { useEffect, useState } from 'react';
import { Bell, Menu, RefreshCw, Settings, X } from 'lucide-react';
import { formatTime } from '../utils/earthquakeHelpers';

const NAV_LINKS = [
  { id: 'overview', label: 'Overview' },
  { id: 'map', label: 'Live Map' },
  { id: 'history', label: 'History' },
  { id: 'analytics', label: 'Analytics' },
];

export default function Navbar({
  activePage,
  onNavigate,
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (id) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  return (
    <header className="sticky top-0 z-[1000] border-b border-[#E5E5E0] bg-[#FFFFFF]/95 backdrop-blur-xs">
      <div className="mx-auto flex h-14 max-w-[1400px] items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:px-8">
        {/* Left: Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('overview')}
          className="min-w-0 shrink-0 truncate text-left text-[12px] font-semibold tracking-[0.1em] text-[#171717] uppercase focus:outline-none sm:text-[13px] sm:tracking-[0.12em]"
        >
          Seismic Watch
        </button>

        {/* Centre: Horizontal desktop navigation links */}
        <nav
          className="hidden items-center gap-7 md:flex"
          aria-label="Primary navigation"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activePage === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => handleNav(link.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-4 text-[13px] transition-colors ${
                  isActive
                    ? 'font-medium text-[#171717]'
                    : 'font-normal text-[#777777] hover:text-[#171717]'
                }`}
              >
                {link.label}
                {isActive && (
                  <span
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#E66B35]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Live status, refresh, alerts, settings, mobile menu */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          <div className="hidden items-center gap-2 lg:flex">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                apiStatus === 'error' ? 'bg-[#D94343]' : 'bg-[#5C8D6B]'
              }`}
            />
            <span className="font-mono text-[11px] text-[#777777] tabular-nums">
              {apiStatus === 'error'
                ? 'Offline'
                : isRefreshing
                ? 'Updating'
                : lastUpdated
                ? `Updated ${formatTime(lastUpdated, useUTC)}`
                : 'Connecting'}
              {autoRefreshEnabled && apiStatus !== 'error' && !isRefreshing && (
                <span className="ml-1 text-[#999993]">· {nextRefreshSec}s</span>
              )}
            </span>
          </div>

          <button
            type="button"
            onClick={onManualRefresh}
            disabled={isRefreshing}
            className="flex h-9 min-w-[36px] items-center justify-center gap-1.5 border border-[#E5E5E0] bg-[#FFFFFF] px-2 text-[12px] font-medium text-[#171717] transition-colors hover:border-[#CFCFC7] hover:bg-[#F7F7F4] disabled:cursor-not-allowed disabled:opacity-50 sm:h-8 sm:px-2.5"
            aria-label="Refresh earthquake data"
            title="Refresh data"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 sm:h-3 sm:w-3 ${isRefreshing ? 'animate-spin text-[#E66B35]' : ''}`}
              strokeWidth={1.7}
            />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <button
            type="button"
            onClick={onOpenAlerts}
            className="relative flex h-9 w-9 items-center justify-center border border-[#E5E5E0] bg-[#FFFFFF] text-[#555555] transition-colors hover:border-[#CFCFC7] hover:bg-[#F7F7F4] hover:text-[#171717] sm:h-8 sm:w-8"
            aria-label="Significant event alerts"
            title="Significant event alerts"
          >
            <Bell className="h-4 w-4 sm:h-3.5 sm:w-3.5" strokeWidth={1.6} />
            {unreadAlerts > 0 && (
              <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[#D94343]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => handleNav('settings')}
            className={`hidden h-8 w-8 items-center justify-center border transition-colors sm:flex ${
              activePage === 'settings'
                ? 'border-[#171717] bg-[#171717] text-[#FFFFFF]'
                : 'border-[#E5E5E0] bg-[#FFFFFF] text-[#555555] hover:border-[#CFCFC7] hover:bg-[#F7F7F4] hover:text-[#171717]'
            }`}
            aria-label="Settings"
            title="Settings"
          >
            <Settings className="h-3.5 w-3.5" strokeWidth={1.6} />
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="flex h-9 w-9 items-center justify-center border border-[#E5E5E0] bg-[#FFFFFF] text-[#171717] md:hidden"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" strokeWidth={1.6} />
            ) : (
              <Menu className="h-4 w-4" strokeWidth={1.6} />
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation menu */}
      {mobileMenuOpen && (
        <>
          <div
            className="fixed inset-0 top-14 z-[998] bg-[#171717]/20 md:hidden"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div
            id="mobile-nav-drawer"
            className="relative z-[999] border-t border-[#E5E5E0] bg-[#FFFFFF] px-4 py-3 shadow-sm md:hidden"
          >
            <nav className="flex flex-col divide-y divide-[#EFEFEA]" aria-label="Mobile navigation">
              {NAV_LINKS.map((link) => {
                const isActive = activePage === link.id;
                return (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => handleNav(link.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex min-h-[44px] items-center justify-between text-left text-[14px] ${
                      isActive ? 'font-medium text-[#E66B35]' : 'text-[#171717]'
                    }`}
                  >
                    <span>{link.label}</span>
                    {isActive && <span className="h-1.5 w-1.5 rounded-full bg-[#E66B35]" />}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => handleNav('settings')}
                aria-current={activePage === 'settings' ? 'page' : undefined}
                className={`flex min-h-[44px] items-center justify-between text-left text-[14px] ${
                  activePage === 'settings' ? 'font-medium text-[#E66B35]' : 'text-[#171717]'
                }`}
              >
                <span>Settings</span>
                {activePage === 'settings' && (
                  <span className="h-1.5 w-1.5 rounded-full bg-[#E66B35]" />
                )}
              </button>
            </nav>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E5E0] pt-3 font-mono text-[11px] text-[#777777] tabular-nums">
              <div className="flex items-center gap-2">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    apiStatus === 'error' ? 'bg-[#D94343]' : 'bg-[#5C8D6B]'
                  }`}
                />
                <span>
                  {apiStatus === 'error'
                    ? 'Feed offline'
                    : isRefreshing
                    ? 'Updating feed…'
                    : lastUpdated
                    ? `Updated ${formatTime(lastUpdated, useUTC)}`
                    : 'Connecting…'}
                </span>
              </div>
              {autoRefreshEnabled && apiStatus !== 'error' && !isRefreshing && (
                <span>Next: {nextRefreshSec}s</span>
              )}
            </div>
          </div>
        </>
      )}
    </header>
  );
}
