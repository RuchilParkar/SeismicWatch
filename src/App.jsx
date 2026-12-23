import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, RefreshCw, X } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Analytics from './pages/Analytics';
import History from './pages/History';
import Settings from './pages/Settings';
import {
  AUTO_REFRESH_INTERVAL_MS,
  DEFAULT_TIME_RANGE,
  fetchEarthquakes,
  getTimeRangeConfig,
} from './services/earthquakeApi';
import {
  exportEarthquakesToCsv,
  filterEvents,
  formatDateTime,
  formatMagnitude,
  getMagnitudeStyle,
} from './utils/earthquakeHelpers';

const SETTINGS_STORAGE_KEY = 'seismic-watch-settings-v1';

const DEFAULT_SETTINGS = {
  autoRefresh: true,
  useUTC: false,
  notificationsEnabled: true,
  alertThreshold: 4.5,
  maxMarkers: 1500,
};

function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export default function App() {
  const [activePage, setActivePage] = useState('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [timeRange, setTimeRange] = useState(DEFAULT_TIME_RANGE);
  const [searchQuery, setSearchQuery] = useState('');
  const [minMag, setMinMag] = useState('all');

  const [events, setEvents] = useState([]);
  const [metadata, setMetadata] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);

  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [apiStatus, setApiStatus] = useState('loading');

  const [settings, setSettings] = useState(loadSettings);
  const [countdownSec, setCountdownSec] = useState(AUTO_REFRESH_INTERVAL_MS / 1000);

  // Notifications state
  const [alertsDrawerOpen, setAlertsDrawerOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [unreadAlerts, setUnreadAlerts] = useState(0);
  const knownEventIdsRef = useRef(new Set());
  const isInitialLoadRef = useRef(true);

  // Overlapping request guards
  const inFlightRef = useRef(false);
  const abortControllerRef = useRef(null);

  const updateSettings = useCallback((patch) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const loadData = useCallback(
    async ({ range = timeRange, manual = false } = {}) => {
      // Prevent overlapping requests for the same cycle unless user switches range
      if (inFlightRef.current && !manual) {
        return;
      }

      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      const controller = new AbortController();
      abortControllerRef.current = controller;
      inFlightRef.current = true;

      setIsRefreshing(true);
      if (events.length === 0) {
        setLoading(true);
      }
      setApiStatus((prev) => (prev === 'error' ? 'loading' : prev));

      try {
        const result = await fetchEarthquakes(range, controller.signal);

        if (controller.signal.aborted) return;

        // Detect newly arrived significant events after initial load
        if (!isInitialLoadRef.current && settings.notificationsEnabled) {
          const newSignificant = result.events.filter(
            (ev) =>
              ev.magnitude !== null &&
              ev.magnitude >= settings.alertThreshold &&
              !knownEventIdsRef.current.has(ev.id)
          );

          if (newSignificant.length > 0) {
            setUnreadAlerts((c) => c + newSignificant.length);
            const newest = newSignificant.slice(0, 3);
            setToasts((prev) => [
              ...newest.map((ev) => ({
                id: `${ev.id}-${Date.now()}`,
                event: ev,
              })),
              ...prev,
            ].slice(0, 4));
          }
        }

        // Record known event IDs
        for (const ev of result.events) {
          knownEventIdsRef.current.add(ev.id);
        }
        isInitialLoadRef.current = false;

        setEvents(result.events);
        setMetadata(result.metadata);
        setLastUpdated(Date.now());
        setError(null);
        setApiStatus('connected');
        setCountdownSec(AUTO_REFRESH_INTERVAL_MS / 1000);

        // Keep selectedEvent synced if it exists in the new payload
        setSelectedEvent((prev) => {
          if (!prev) return null;
          return result.events.find((e) => e.id === prev.id) || prev;
        });
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Unable to connect to the USGS Earthquake API.');
        setApiStatus('error');
      } finally {
        if (abortControllerRef.current === controller) {
          inFlightRef.current = false;
          setIsRefreshing(false);
          setLoading(false);
        }
      }
    },
    [timeRange, events.length, settings.alertThreshold, settings.notificationsEnabled]
  );

  // Fetch when timeRange changes
  useEffect(() => {
    setSelectedEvent(null);
    isInitialLoadRef.current = true;
    knownEventIdsRef.current.clear();
    loadData({ range: timeRange, manual: true });

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeRange]);

  // 60-second auto-refresh countdown loop
  useEffect(() => {
    if (!settings.autoRefresh) return undefined;

    const tick = setInterval(() => {
      setCountdownSec((prev) => {
        if (prev <= 1) {
          loadData({ range: timeRange, manual: false });
          return AUTO_REFRESH_INTERVAL_MS / 1000;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(tick);
  }, [settings.autoRefresh, timeRange, loadData]);

  // Auto-dismiss toasts after 8 seconds
  useEffect(() => {
    if (toasts.length === 0) return undefined;
    const timer = setTimeout(() => {
      setToasts((prev) => prev.slice(0, -1));
    }, 8000);
    return () => clearTimeout(timer);
  }, [toasts]);

  const filteredEvents = useMemo(
    () => filterEvents(events, { search: searchQuery, minMag }),
    [events, searchQuery, minMag]
  );

  const significantEvents = useMemo(
    () =>
      events
        .filter((ev) => ev.magnitude !== null && ev.magnitude >= settings.alertThreshold)
        .slice(0, 20),
    [events, settings.alertThreshold]
  );

  const handleExportCsv = useCallback(() => {
    const rangeCfg = getTimeRangeConfig(timeRange);
    exportEarthquakesToCsv(filteredEvents, rangeCfg.label);
  }, [filteredEvents, timeRange]);

  const handleSelectAndLocate = useCallback((ev) => {
    setSelectedEvent(ev);
    setAlertsDrawerOpen(false);
  }, []);

  const handleOpenAlerts = useCallback(() => {
    setAlertsDrawerOpen(true);
    setUnreadAlerts(0);
  }, []);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#070b14] text-slate-200">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        apiStatus={apiStatus}
        latencyMs={metadata?.latencyMs}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Navbar
          activePage={activePage}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onManualRefresh={() => loadData({ range: timeRange, manual: true })}
          isRefreshing={isRefreshing}
          lastUpdated={lastUpdated}
          nextRefreshSec={countdownSec}
          autoRefreshEnabled={settings.autoRefresh}
          apiStatus={apiStatus}
          useUTC={settings.useUTC}
          unreadAlerts={unreadAlerts}
          onOpenAlerts={handleOpenAlerts}
        />

        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          {/* API Error Banner */}
          {error && (
            <div
              role="alert"
              className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-500/35 bg-red-950/35 px-4 py-3 text-xs text-red-200"
            >
              <div className="flex items-center gap-2.5">
                <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
                <span>
                  <strong className="font-semibold">USGS API Sync Issue:</strong> {error}
                  {events.length > 0 && ' Showing last successfully fetched dataset.'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => loadData({ range: timeRange, manual: true })}
                className="inline-flex items-center gap-1.5 rounded border border-red-500/40 bg-red-500/15 px-2.5 py-1 font-medium text-red-200 hover:bg-red-500/25"
              >
                <RefreshCw className="h-3 w-3" />
                Retry Now
              </button>
            </div>
          )}

          {/* Active Page */}
          {activePage === 'overview' && (
            <Dashboard
              events={events}
              filteredEvents={filteredEvents}
              loading={loading}
              timeRange={timeRange}
              onTimeRangeChange={setTimeRange}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              minMag={minMag}
              onMinMagChange={setMinMag}
              selectedEvent={selectedEvent}
              onSelectEvent={setSelectedEvent}
              onExportCsv={handleExportCsv}
              useUTC={settings.useUTC}
              mapOnly={false}
              maxMarkers={settings.maxMarkers}
            />
          )}

          {activePage === 'map' && (
            <Dashboard
              events={events}
              filteredEvents={filteredEvents}
              loading={loading}
              timeRange={timeRange}
              onTimeRangeChange={setTimeRange}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              minMag={minMag}
              onMinMagChange={setMinMag}
              selectedEvent={selectedEvent}
              onSelectEvent={setSelectedEvent}
              onExportCsv={handleExportCsv}
              useUTC={settings.useUTC}
              mapOnly={true}
              maxMarkers={settings.maxMarkers}
            />
          )}

          {activePage === 'history' && (
            <History
              events={events}
              filteredEvents={filteredEvents}
              loading={loading}
              timeRange={timeRange}
              onTimeRangeChange={setTimeRange}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              minMag={minMag}
              onMinMagChange={setMinMag}
              selectedEvent={selectedEvent}
              onSelectEvent={setSelectedEvent}
              onExportCsv={handleExportCsv}
              useUTC={settings.useUTC}
            />
          )}

          {activePage === 'analytics' && (
            <Analytics
              events={events}
              filteredEvents={filteredEvents}
              loading={loading}
              timeRange={timeRange}
              onTimeRangeChange={setTimeRange}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              minMag={minMag}
              onMinMagChange={setMinMag}
              onSelectEvent={setSelectedEvent}
              onNavigateToMap={() => setActivePage('map')}
              onExportCsv={handleExportCsv}
              useUTC={settings.useUTC}
            />
          )}

          {activePage === 'settings' && (
            <Settings
              settings={settings}
              onUpdateSettings={updateSettings}
              metadata={metadata}
              onManualRefresh={() => loadData({ range: timeRange, manual: true })}
            />
          )}

          {/* Footer attribution */}
          <footer className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[#151f33] pt-4 text-[11px] text-slate-500">
            <span>
              SEISMIC WATCH · Live telemetry powered by the{' '}
              <a
                href="https://earthquake.usgs.gov/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-400 underline-offset-2 hover:text-amber-300 hover:underline"
              >
                USGS Earthquake Hazards Program
              </a>
            </span>
            <span>Map tiles © OpenStreetMap contributors</span>
          </footer>
        </main>
      </div>

      {/* Significant Events Slide-Over Drawer */}
      {alertsDrawerOpen && (
        <div
          className="fixed inset-0 z-[1300] flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Significant earthquake alerts"
        >
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setAlertsDrawerOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full w-full max-w-sm flex-col border-l border-[#1b263b] bg-[#090e19] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#1b263b] px-4 py-3.5">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-orange-400" />
                <h2 className="text-xs font-semibold tracking-wide text-slate-100 uppercase">
                  Significant Events (M {settings.alertThreshold.toFixed(1)}+)
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setAlertsDrawerOpen(false)}
                className="rounded p-1 text-slate-400 hover:bg-[#162036] hover:text-white"
                aria-label="Close alerts panel"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3">
              {significantEvents.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <CheckCircle2 className="h-6 w-6 text-emerald-500/80" />
                  <p className="mt-2 text-xs font-medium text-slate-300">
                    No M {settings.alertThreshold.toFixed(1)}+ events in current window
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Monitoring continues automatically every 60 seconds.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {significantEvents.map((ev) => {
                    const style = getMagnitudeStyle(ev.magnitude);
                    return (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => {
                          handleSelectAndLocate(ev);
                          if (activePage !== 'overview' && activePage !== 'map') {
                            setActivePage('map');
                          }
                        }}
                        className="flex w-full items-start gap-3 rounded-md border border-[#1b263b] bg-[#0c1220] p-3 text-left transition-colors hover:border-[#283652] hover:bg-[#11192c]"
                      >
                        <span
                          className={`inline-flex shrink-0 items-center justify-center rounded border px-2 py-0.5 font-mono text-xs font-bold tabular-nums ${style.bgClass} ${style.textClass} ${style.borderClass}`}
                        >
                          {formatMagnitude(ev.magnitude)}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-xs font-medium text-slate-100">
                            {ev.place}
                          </div>
                          <div className="mt-1 font-mono text-[10px] text-slate-500 tabular-nums">
                            {formatDateTime(ev.time, settings.useUTC)}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Toast notifications for newly detected significant events */}
      {toasts.length > 0 && (
        <div
          className="fixed bottom-4 right-4 z-[1400] flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2"
          aria-live="polite"
        >
          {toasts.map(({ id, event }) => {
            const style = getMagnitudeStyle(event.magnitude);
            return (
              <div
                key={id}
                className="flex items-start gap-2.5 rounded-lg border border-[#283652] bg-[#0c1220] p-3 shadow-2xl"
              >
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  style={{ color: style.color }}
                />
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-semibold text-slate-100">
                    New M {formatMagnitude(event.magnitude)} Earthquake
                  </div>
                  <p className="mt-0.5 truncate text-xs text-slate-300">{event.place}</p>
                  <button
                    type="button"
                    onClick={() => {
                      handleSelectAndLocate(event);
                      setActivePage('map');
                      dismissToast(id);
                    }}
                    className="mt-1.5 text-[11px] font-medium text-amber-400 hover:text-amber-300"
                  >
                    Locate on map →
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => dismissToast(id)}
                  className="text-slate-500 hover:text-slate-200"
                  aria-label="Dismiss notification"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
