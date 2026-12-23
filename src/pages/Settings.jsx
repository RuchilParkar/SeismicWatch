import React from 'react';
import { ExternalLink } from 'lucide-react';
import BackButton from '../components/BackButton';
import { TIME_RANGES } from '../services/earthquakeApi';

export default function Settings({
  settings,
  onUpdateSettings,
  metadata,
  onManualRefresh,
  onGoBack,
  canGoBack = false,
}) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mb-8 border-b border-[#E5E5E0] pb-6">
        {onGoBack && (
          <div className="mb-4">
            <BackButton
              onClick={onGoBack}
              label={canGoBack ? 'Back' : 'Back to overview'}
            />
          </div>
        )}
        <p className="text-[11px] font-medium tracking-[0.14em] text-[#E66B35] uppercase">
          Configuration
        </p>
        <h1 className="mt-2 font-serif text-[26px] font-normal leading-tight tracking-[-0.02em] text-[#171717] sm:text-[32px]">
          Monitoring preferences
        </h1>
      </div>

      <div className="space-y-6">
        <section className="border border-[#E5E5E0] bg-[#FFFFFF]">
          <div className="border-b border-[#E5E5E0] px-5 py-3">
            <h2 className="text-[13px] font-medium text-[#171717]">Data synchronization</h2>
          </div>

          <div className="divide-y divide-[#EFEFEA]">
            <label className="flex cursor-pointer items-center justify-between gap-4 px-5 py-4">
              <div>
                <div className="text-[13px] font-medium text-[#171717]">
                  Automatic 60-second refresh
                </div>
                <p className="text-[12px] text-[#777777]">
                  Continuously updates the active USGS feed without overlapping requests.
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.autoRefresh}
                onChange={(e) => onUpdateSettings({ autoRefresh: e.target.checked })}
                className="h-4 w-4 accent-[#E66B35]"
              />
            </label>

            <div className="flex flex-col justify-between gap-2 px-5 py-4 sm:flex-row sm:items-center">
              <div>
                <div className="text-[13px] font-medium text-[#171717]">
                  Maximum map markers
                </div>
                <p className="text-[12px] text-[#777777]">
                  Strongest earthquakes are prioritized on 30-day feeds to keep scrolling smooth.
                </p>
              </div>
              <select
                value={settings.maxMarkers}
                onChange={(e) => onUpdateSettings({ maxMarkers: Number(e.target.value) })}
                className="h-8 border border-[#E5E5E0] bg-[#FFFFFF] px-2.5 text-[12px] text-[#171717] focus:border-[#171717] focus:outline-none"
              >
                <option value={500}>500 markers</option>
                <option value={1000}>1,000 markers</option>
                <option value={1500}>1,500 markers</option>
                <option value={3000}>3,000 markers</option>
              </select>
            </div>
          </div>
        </section>

        <section className="border border-[#E5E5E0] bg-[#FFFFFF]">
          <div className="border-b border-[#E5E5E0] px-5 py-3">
            <h2 className="text-[13px] font-medium text-[#171717]">Display &amp; alerts</h2>
          </div>

          <div className="divide-y divide-[#EFEFEA]">
            <label className="flex cursor-pointer items-center justify-between gap-4 px-5 py-4">
              <div>
                <div className="text-[13px] font-medium text-[#171717]">
                  Display timestamps in UTC
                </div>
                <p className="text-[12px] text-[#777777]">
                  Standard scientific time reference instead of local browser timezone.
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.useUTC}
                onChange={(e) => onUpdateSettings({ useUTC: e.target.checked })}
                className="h-4 w-4 accent-[#E66B35]"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between gap-4 px-5 py-4">
              <div>
                <div className="text-[13px] font-medium text-[#171717]">
                  Significant event notifications
                </div>
                <p className="text-[12px] text-[#777777]">
                  Notify when new earthquakes meet or exceed your selected magnitude threshold.
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.notificationsEnabled}
                onChange={(e) => onUpdateSettings({ notificationsEnabled: e.target.checked })}
                className="h-4 w-4 accent-[#E66B35]"
              />
            </label>

            <div className="flex flex-col justify-between gap-2 px-5 py-4 sm:flex-row sm:items-center">
              <div>
                <div className="text-[13px] font-medium text-[#171717]">Alert threshold</div>
                <p className="text-[12px] text-[#777777]">
                  Minimum magnitude required to trigger a notification.
                </p>
              </div>
              <select
                value={settings.alertThreshold}
                onChange={(e) => onUpdateSettings({ alertThreshold: Number(e.target.value) })}
                className="h-8 border border-[#E5E5E0] bg-[#FFFFFF] px-2.5 text-[12px] text-[#171717] focus:border-[#171717] focus:outline-none"
              >
                <option value={4.0}>M 4.0+</option>
                <option value={4.5}>M 4.5+</option>
                <option value={5.0}>M 5.0+</option>
                <option value={6.0}>M 6.0+</option>
              </select>
            </div>
          </div>
        </section>

        <section className="border border-[#E5E5E0] bg-[#FFFFFF]">
          <div className="flex items-center justify-between border-b border-[#E5E5E0] px-5 py-3">
            <h2 className="text-[13px] font-medium text-[#171717]">USGS GeoJSON feeds</h2>
            <button
              type="button"
              onClick={onManualRefresh}
              className="border border-[#E5E5E0] bg-[#FFFFFF] px-2.5 py-1 text-[11px] font-medium text-[#171717] hover:border-[#171717]"
            >
              Test sync
            </button>
          </div>

          <div className="divide-y divide-[#EFEFEA]">
            {TIME_RANGES.map((range) => (
              <div
                key={range.id}
                className="flex flex-col justify-between gap-1 px-5 py-3 sm:flex-row sm:items-center"
              >
                <span className="text-[12px] font-medium text-[#171717]">{range.label}</span>
                <a
                  href={range.endpoint}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 truncate font-mono text-[11px] text-[#777777] hover:text-[#E66B35]"
                >
                  <span className="truncate">{range.endpoint}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" strokeWidth={1.6} />
                </a>
              </div>
            ))}
          </div>

          {metadata && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[#E5E5E0] bg-[#FAF9F6] px-5 py-2.5 font-mono text-[11px] text-[#777777] tabular-nums">
              <span>{metadata.title}</span>
              {metadata.apiVersion && <span>API v{metadata.apiVersion}</span>}
              {metadata.latencyMs && <span>{metadata.latencyMs} ms</span>}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
