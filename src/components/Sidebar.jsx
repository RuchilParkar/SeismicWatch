import React from 'react';
import {
  Activity,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Clock,
  Globe,
  LayoutDashboard,
  Settings,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'map', label: 'Live Earthquake Map', icon: Globe },
  { id: 'history', label: 'Earthquake History', icon: Clock },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({
  activePage,
  onNavigate,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  apiStatus,
  latencyMs,
}) {
  const statusConfig = {
    connected: {
      dot: 'bg-emerald-500',
      label: 'USGS API Online',
      sub: latencyMs ? `${latencyMs} ms response` : 'Live feed active',
      text: 'text-emerald-400',
    },
    loading: {
      dot: 'bg-amber-500',
      label: 'Syncing Feed',
      sub: 'Requesting GeoJSON…',
      text: 'text-amber-400',
    },
    error: {
      dot: 'bg-red-500',
      label: 'Feed Disconnected',
      sub: 'Retry available',
      text: 'text-red-400',
    },
  };

  const status = statusConfig[apiStatus] || statusConfig.connected;

  const renderContent = (isMobile = false) => (
    <div className="flex h-full flex-col bg-[#090e19] border-r border-[#1b263b]">
      {/* Brand header */}
      <div
        className={`flex h-16 shrink-0 items-center border-b border-[#1b263b] ${
          collapsed && !isMobile ? 'justify-center px-2' : 'justify-between px-4'
        }`}
      >
        <button
          type="button"
          onClick={() => {
            onNavigate('overview');
            if (isMobile) onCloseMobile();
          }}
          className="flex items-center gap-2.5 text-left focus:outline-none"
          aria-label="SEISMIC WATCH Home"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-red-500/35 bg-red-500/10 text-red-400">
            <Activity className="h-4.5 w-4.5" strokeWidth={2.2} />
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0 leading-tight">
              <div className="truncate text-sm font-semibold tracking-wider text-slate-100">
                SEISMIC WATCH
              </div>
              <div className="text-[10px] font-medium tracking-widest text-slate-500 uppercase">
                Seismic Monitor
              </div>
            </div>
          )}
        </button>

        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-md p-1.5 text-slate-400 hover:bg-[#162036] hover:text-slate-100"
            aria-label="Close navigation menu"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        ) : (
          !collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-[#162036] hover:text-slate-200"
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )
        )}
      </div>

      {/* Expand button when collapsed */}
      {collapsed && !isMobile && (
        <div className="flex justify-center border-b border-[#1b263b] py-2">
          <button
            type="button"
            onClick={onToggleCollapse}
            className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-[#162036] hover:text-slate-200"
            aria-label="Expand sidebar"
            title="Expand sidebar"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Navigation links */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-2.5 py-4" aria-label="Main navigation">
        {(!collapsed || isMobile) && (
          <div className="mb-2 px-2.5 text-[10px] font-semibold tracking-widest text-slate-500 uppercase">
            Monitoring
          </div>
        )}
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onNavigate(item.id);
                if (isMobile) onCloseMobile();
              }}
              title={collapsed && !isMobile ? item.label : undefined}
              aria-current={isActive ? 'page' : undefined}
              className={`group flex w-full items-center gap-3 rounded-md border px-2.5 py-2.5 text-sm font-medium transition-colors ${
                collapsed && !isMobile ? 'justify-center px-0' : ''
              } ${
                isActive
                  ? 'border-[#2b3c5c] bg-[#131d31] text-slate-100'
                  : 'border-transparent text-slate-400 hover:bg-[#0f1729] hover:text-slate-200'
              }`}
            >
              <Icon
                className={`h-4.5 w-4.5 shrink-0 ${
                  isActive ? 'text-amber-400' : 'text-slate-500 group-hover:text-slate-300'
                }`}
              />
              {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {/* API Connection Status */}
      <div className="shrink-0 border-t border-[#1b263b] p-3">
        {collapsed && !isMobile ? (
          <div
            className="flex justify-center py-1"
            title={`${status.label} — ${status.sub}`}
            aria-label={`${status.label} — ${status.sub}`}
          >
            <span className="relative flex h-2.5 w-2.5">
              {apiStatus === 'connected' && (
                <span
                  className={`seismic-pulse absolute inline-flex h-full w-full rounded-full ${status.dot} opacity-75`}
                />
              )}
              <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${status.dot}`} />
            </span>
          </div>
        ) : (
          <div className="rounded-md border border-[#1b263b] bg-[#0c1220] px-3 py-2.5">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2 shrink-0">
                {apiStatus === 'connected' && (
                  <span
                    className={`seismic-pulse absolute inline-flex h-full w-full rounded-full ${status.dot} opacity-75`}
                  />
                )}
                <span className={`relative inline-flex h-2 w-2 rounded-full ${status.dot}`} />
              </span>
              <span className={`text-xs font-medium ${status.text}`}>{status.label}</span>
            </div>
            <div className="mt-1 pl-4 font-mono text-[11px] text-slate-500 tabular-nums">
              {status.sub}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`hidden shrink-0 transition-[width] duration-200 ease-in-out lg:block ${
          collapsed ? 'w-[68px]' : 'w-60'
        }`}
      >
        {renderContent(false)}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[1200] flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-64 max-w-[82vw]">{renderContent(true)}</aside>
        </div>
      )}
    </>
  );
}
