import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, RefreshCw, X } from 'lucide-react';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Analytics from './pages/Analytics';
import History from './pages/History';
import Settings from './pages/Settings';
import NotFound from './pages/NotFound';
import {
  getPageFromPath,
  getPathFromPage,
  normalizePathname,
} from './utils/routing';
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
  const [pathname, setPathname] = useState(() => normalizePathname(window.location.pathname));
  const [activePage, setActivePage] = useState(() => getPageFromPath(window.location.pathname));
  const [historyIndex, setHistoryIndex] = useState(() =>
    typeof window.history.state?.swIndex === 'number' ? window.history.state.swIndex : 0
  );
  const canGoBack = historyIndex > 0;

  const navigate = useCallback((page, { replace = false } = {}) => {
    const targetPath = getPathFromPage(page);
    const currentPath = normalizePathname(window.location.pathname);

    if (targetPath === currentPath && !replace) {
      return;
    }

    const currentIdx =
      typeof window.history.state?.swIndex === 'number' ? window.history.state.swIndex : 0;
    const nextIdx = replace ? currentIdx : currentIdx + 1;

    if (replace) {
      window.history.replaceState({ swIndex: nextIdx }, '', targetPath);
    } else {
      window.history.pushState({ swIndex: nextIdx }, '', targetPath);
    }

    setHistoryIndex(nextIdx);
    setPathname(targetPath);
    setActivePage(getPageFromPath(targetPath));
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleGoBack = useCallback(() => {
    if (canGoBack) {
      window.history.back();
    } else {
      navigate('overview', { replace: false });
    }
  }, [canGoBack, navigate]);

  // Initialize history state & listen for browser Back/Forward buttons
  useEffect(() => {
    if (typeof window.history.state?.swIndex !== 'number') {
      window.history.replaceState(
        { swIndex: 0 },
        '',
        window.location.pathname + window.location.search + window.location.hash
      );
    }

    const onPopState = (event) => {
      const nextPath = normalizePathname(window.location.pathname);
      setPathname(nextPath);
      setActivePage(getPageFromPath(nextPath));
      setHistoryIndex(typeof event.state?.swIndex === 'number' ? event.state.swIndex : 0);
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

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

  const [alertsDrawerOpen, setAlertsDrawerOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [unreadAlerts, setUnreadAlerts] = useState(0);
  const knownEventIdsRef = useRef(new Set());
  const isInitialLoadRef = useRef(true);

  const inFlightRef = useRef(false);
  const abortControllerRef = useRef(null);
  const loadedRangeRef = useRef(null);
  const loadDataRef = useRef(null);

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
      if (inFlightRef.current && !manual) return;

      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      const controller = new AbortController();
      abortControllerRef.current = controller;
      inFlightRef.current = true;

      setIsRefreshing(true);
      if (loadedRangeRef.current !== range) {
        setLoading(true);
      }
      setApiStatus((prev) => (prev === 'error' ? 'loading' : prev));

      try {
        const result = await fetchEarthquakes(range, controller.signal);
        if (controller.signal.aborted) return;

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
            setToasts((prev) =>
              [
                ...newest.map((ev) => ({
                  id: `${ev.id}-${Date.now()}`,
                  event: ev,
                })),
                ...prev,
              ].slice(0, 4)
            );
          }
        }

        for (const ev of result.events) {
          knownEventIdsRef.current.add(ev.id);
        }
        isInitialLoadRef.current = false;
        loadedRangeRef.current = range;

        setEvents(result.events);
        setMetadata(result.metadata);
        setLastUpdated(Date.now());
        setError(null);
        setApiStatus('connected');
        setCountdownSec(AUTO_REFRESH_INTERVAL_MS / 1000);

        setSelectedEvent((prev) => {
          if (!prev) return null;
          return result.events.find((e) => e.id === prev.id) || prev;
        });
      } catch (err) {
        if (err.name === 'AbortError') return;
        // Clear displayed events if we failed to load the newly requested timeframe
        if (loadedRangeRef.current !== range) {
          setEvents([]);
          setMetadata(null);
          setSelectedEvent(null);
        }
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
    [timeRange, settings.alertThreshold, settings.notificationsEnabled]
  );

  useEffect(() => {
    loadDataRef.current = loadData;
  }, [loadData]);

  useEffect(() => {
    setSelectedEvent(null);
    isInitialLoadRef.current = true;
    knownEventIdsRef.current.clear();
    loadData({ range: timeRange, manual: true });

    return () => {
      if (abortControllerRef.current) abortControllerRef.current.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeRange]);

  useEffect(() => {
    if (!settings.autoRefresh) return undefined;

    const tick = setInterval(() => {
      setCountdownSec((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => clearInterval(tick);
  }, [settings.autoRefresh, timeRange]);

  useEffect(() => {
    if (!settings.autoRefresh || countdownSec !== 0) return;
    setCountdownSec(AUTO_REFRESH_INTERVAL_MS / 1000);
    loadDataRef.current?.({ range: timeRange, manual: false });
  }, [countdownSec, settings.autoRefresh, timeRange]);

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
    <div className="flex min-h-screen flex-col bg-[#F7F7F4] text-[#171717]">
      <Navbar
        activePage={activePage}
        onNavigate={navigate}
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

      <main className="flex-1">
        {error && (
          <div className="mx-auto max-w-[1400px] px-4 pt-6 sm:px-6 lg:px-8">
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 border border-[#D94343]/40 bg-[#FDF3F3] px-4 py-3 text-[12px] text-[#8B1E1E]"
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 text-[#D94343]" />
                <span>
                  <strong className="font-medium">USGS API error:</strong> {error}
                  {events.length > 0 && ' Displaying last successfully loaded feed.'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => loadData({ range: timeRange, manual: true })}
                className="inline-flex items-center gap-1.5 border border-[#D94343] bg-[#FFFFFF] px-2.5 py-1 text-[11px] font-medium text-[#D94343] hover:bg-[#D94343] hover:text-[#FFFFFF]"
              >
                <RefreshCw className="h-3 w-3" />
                Retry
              </button>
            </div>
          </div>
        )}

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
            onGoBack={handleGoBack}
            canGoBack={canGoBack}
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
            onGoBack={handleGoBack}
            canGoBack={canGoBack}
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
            onNavigateToMap={() => navigate('map')}
            onExportCsv={handleExportCsv}
            useUTC={settings.useUTC}
            onGoBack={handleGoBack}
            canGoBack={canGoBack}
          />
        )}

        {activePage === 'settings' && (
          <Settings
            settings={settings}
            onUpdateSettings={updateSettings}
            metadata={metadata}
            onManualRefresh={() => loadData({ range: timeRange, manual: true })}
            onGoBack={handleGoBack}
            canGoBack={canGoBack}
          />
        )}

        {activePage === 'not-found' && (
          <NotFound
            pathname={pathname}
            onGoHome={() => navigate('overview')}
            onGoBack={handleGoBack}
            canGoBack={canGoBack}
          />
        )}
      </main>

      <footer className="mt-10 border-t border-[#E5E5E0] bg-[#FFFFFF]">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-2 px-4 py-4 text-[12px] text-[#777777] sm:px-6 lg:px-8">
          <span>
            Seismic Watch · Real-time data from the{' '}
            <a
              href="https://earthquake.usgs.gov/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#171717] underline underline-offset-2 hover:text-[#E66B35]"
            >
              USGS Earthquake Hazards Program
            </a>
          </span>
          <span>
            Base map ©{' '}
            <a
              href="https://www.openstreetmap.org/copyright"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#171717] underline underline-offset-2 hover:text-[#E66B35]"
            >
              OpenStreetMap
            </a>{' '}
            contributors
          </span>
        </div>
      </footer>

      {/* Significant events drawer */}
      {alertsDrawerOpen && (
        <div
          className="fixed inset-0 z-[1300] flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Significant earthquake alerts"
        >
          <div
            className="fixed inset-0 bg-[#171717]/30"
            onClick={() => setAlertsDrawerOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full w-full max-w-sm flex-col border-l border-[#E5E5E0] bg-[#FFFFFF]">
            <div className="flex h-14 items-center justify-between border-b border-[#E5E5E0] px-5">
              <h2 className="text-[13px] font-medium text-[#171717]">
                Significant events (M {settings.alertThreshold.toFixed(1)}+)
              </h2>
              <button
                type="button"
                onClick={() => setAlertsDrawerOpen(false)}
                className="p-1 text-[#777777] hover:text-[#171717]"
                aria-label="Close alerts"
              >
                <X className="h-4 w-4" strokeWidth={1.6} />
              </button>
            </div>

            <div className="flex-1 divide-y divide-[#EFEFEA] overflow-y-auto">
              {significantEvents.length === 0 ? (
                <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
                  <CheckCircle2 className="h-5 w-5 text-[#5C8D6B]" strokeWidth={1.6} />
                  <p className="mt-2 text-[13px] text-[#171717]">
                    No M {settings.alertThreshold.toFixed(1)}+ events in window
                  </p>
                  <p className="mt-1 text-[12px] text-[#777777]">
                    Monitoring automatically refreshes every 60 seconds.
                  </p>
                </div>
              ) : (
                significantEvents.map((ev) => {
                  const style = getMagnitudeStyle(ev.magnitude);
                  return (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => {
                        handleSelectAndLocate(ev);
                        if (activePage !== 'overview' && activePage !== 'map') {
                          navigate('map');
                        }
                      }}
                      className="flex w-full items-start gap-3 px-5 py-3.5 text-left transition-colors hover:bg-[#FAF9F6]"
                    >
                      <span
                        className="w-11 shrink-0 font-mono text-[12px] font-semibold tabular-nums"
                        style={{ color: style.stroke }}
                      >
                        M {formatMagnitude(ev.magnitude)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[13px] text-[#171717]">{ev.place}</div>
                        <div className="mt-0.5 font-mono text-[11px] text-[#777777] tabular-nums">
                          {formatDateTime(ev.time, settings.useUTC)}
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Toast notifications */}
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
                className="flex items-start gap-2.5 border border-[#171717] bg-[#FFFFFF] p-3.5"
              >
                <span
                  className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: style.color }}
                />
                <div className="min-w-0 flex-1">
                  <div className="font-mono text-[11px] font-semibold text-[#171717]">
                    New M {formatMagnitude(event.magnitude)} earthquake
                  </div>
                  <p className="mt-0.5 truncate text-[12px] text-[#555555]">{event.place}</p>
                  <button
                    type="button"
                    onClick={() => {
                      handleSelectAndLocate(event);
                      navigate('map');
                      dismissToast(id);
                    }}
                    className="mt-1 text-[11px] font-medium text-[#E66B35] hover:underline"
                  >
                    Locate on map
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => dismissToast(id)}
                  className="text-[#777777] hover:text-[#171717]"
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
