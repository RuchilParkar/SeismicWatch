import React from 'react';
import { Bell, Clock, Database, ExternalLink, Globe, RefreshCw } from 'lucide-react';
import { TIME_RANGES } from '../services/earthquakeApi';

export default function Settings({
  settings,
  onUpdateSettings,
  metadata,
  onManualRefresh,
}) {
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      {/* Telemetry & Refresh Settings */}
      <section className="rounded-lg border border-[#1b263b] bg-[#0c1220] p-5">
        <div className="flex items-center gap-2 border-b border-[#1b263b] pb-3">
          <RefreshCw className="h-4 w-4 text-amber-400" />
          <h2 className="text-xs font-semibold tracking-wide text-slate-200 uppercase">
            Live Data Synchronization
          </h2>
        </div>

        <div className="mt-4 space-y-4">
          <label className="flex cursor-pointer items-center justify-between gap-4">
            <div>
              <div className="text-sm font-medium text-slate-200">
                Automatic 60-second refresh
              </div>
              <p className="text-xs text-slate-500">
                Poll the selected USGS GeoJSON feed every 60 seconds without overlapping requests.
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.autoRefresh}
              onChange={(e) => onUpdateSettings({ autoRefresh: e.target.checked })}
              className="h-4 w-4 rounded border-[#283652] bg-[#070b14] accent-amber-500"
            />
          </label>

          <div className="border-t border-[#151f33] pt-4">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <div className="text-sm font-medium text-slate-200">
                  Max map markers rendered
                </div>
                <p className="text-xs text-slate-500">
                  Caps simultaneous Leaflet markers on 30-day feeds to keep pan and zoom smooth.
                  Strongest earthquakes are always prioritized.
                </p>
              </div>
              <select
                value={settings.maxMarkers}
                onChange={(e) => onUpdateSettings({ maxMarkers: Number(e.target.value) })}
                className="h-9 rounded-md border border-[#1b263b] bg-[#070b14] px-3 text-xs text-slate-200 focus:border-amber-500/60 focus:outline-none"
              >
                <option value={500}>500 markers</option>
                <option value={1000}>1,000 markers</option>
                <option value={1500}>1,500 markers (default)</option>
                <option value={3000}>3,000 markers</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Time & Display Preferences */}
      <section className="rounded-lg border border-[#1b263b] bg-[#0c1220] p-5">
        <div className="flex items-center gap-2 border-b border-[#1b263b] pb-3">
          <Clock className="h-4 w-4 text-amber-400" />
          <h2 className="text-xs font-semibold tracking-wide text-slate-200 uppercase">
            Time &amp; Format Preferences
          </h2>
        </div>

        <div className="mt-4">
          <label className="flex cursor-pointer items-center justify-between gap-4">
            <div>
              <div className="text-sm font-medium text-slate-200">Display timestamps in UTC</div>
              <p className="text-xs text-slate-500">
                Use Coordinated Universal Time (standard in seismology) instead of local browser
                time.
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.useUTC}
              onChange={(e) => onUpdateSettings({ useUTC: e.target.checked })}
              className="h-4 w-4 rounded border-[#283652] bg-[#070b14] accent-amber-500"
            />
          </label>
        </div>
      </section>

      {/* Significant Event Alerts */}
      <section className="rounded-lg border border-[#1b263b] bg-[#0c1220] p-5">
        <div className="flex items-center gap-2 border-b border-[#1b263b] pb-3">
          <Bell className="h-4 w-4 text-red-400" />
          <h2 className="text-xs font-semibold tracking-wide text-slate-200 uppercase">
            Alert Thresholds
          </h2>
        </div>

        <div className="mt-4 space-y-4">
          <label className="flex cursor-pointer items-center justify-between gap-4">
            <div>
              <div className="text-sm font-medium text-slate-200">
                Enable significant event notifications
              </div>
              <p className="text-xs text-slate-500">
                Show an in-app alert toast when new earthquakes meet or exceed your magnitude
                threshold.
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.notificationsEnabled}
              onChange={(e) => onUpdateSettings({ notificationsEnabled: e.target.checked })}
              className="h-4 w-4 rounded border-[#283652] bg-[#070b14] accent-amber-500"
            />
          </label>

          <div className="flex flex-col justify-between gap-2 border-t border-[#151f33] pt-4 sm:flex-row sm:items-center">
            <div>
              <div className="text-sm font-medium text-slate-200">
                Notification magnitude threshold
              </div>
              <p className="text-xs text-slate-500">
                USGS classifies M 4.5+ earthquakes as globally significant.
              </p>
            </div>
            <select
              value={settings.alertThreshold}
              onChange={(e) => onUpdateSettings({ alertThreshold: Number(e.target.value) })}
              className="h-9 rounded-md border border-[#1b263b] bg-[#070b14] px-3 text-xs text-slate-200 focus:border-amber-500/60 focus:outline-none"
            >
              <option value={4.0}>M 4.0+</option>
              <option value={4.5}>M 4.5+ (default)</option>
              <option value={5.0}>M 5.0+</option>
              <option value={6.0}>M 6.0+</option>
            </select>
          </div>
        </div>
      </section>

      {/* Active USGS Data Endpoints */}
      <section className="rounded-lg border border-[#1b263b] bg-[#0c1220] p-5">
        <div className="flex items-center justify-between gap-2 border-b border-[#1b263b] pb-3">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-emerald-400" />
            <h2 className="text-xs font-semibold tracking-wide text-slate-200 uppercase">
              USGS GeoJSON Feed Endpoints
            </h2>
          </div>
          <button
            type="button"
            onClick={onManualRefresh}
            className="rounded border border-[#283652] bg-[#11192c] px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-[#19253f]"
          >
            Test Sync
          </button>
        </div>

        <div className="mt-3 space-y-2">
          {TIME_RANGES.map((range) => (
            <div
              key={range.id}
              className="flex flex-col justify-between gap-1 rounded-md border border-[#1b263b] bg-[#070b14] px-3 py-2 sm:flex-row sm:items-center"
            >
              <div className="flex items-center gap-2">
                <Globe className="h-3.5 w-3.5 text-slate-500" />
                <span className="text-xs font-medium text-slate-200">{range.label}</span>
              </div>
              <a
                href={range.endpoint}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 truncate font-mono text-[11px] text-slate-400 hover:text-amber-300"
              >
                <span className="truncate">{range.endpoint}</span>
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
            </div>
          ))}
        </div>

        {metadata && (
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
            <span>Feed: {metadata.title}</span>
            {metadata.apiVersion && <span>API v{metadata.apiVersion}</span>}
            {metadata.latencyMs && (
              <span className="font-mono tabular-nums">Latency: {metadata.latencyMs} ms</span>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
