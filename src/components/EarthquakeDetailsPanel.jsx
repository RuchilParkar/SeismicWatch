import React, { useEffect } from 'react';
import {
  AlertTriangle,
  Compass,
  ExternalLink,
  Layers,
  MapPin,
  ShieldCheck,
  Waves,
  X,
} from 'lucide-react';
import {
  formatDateTime,
  formatDepth,
  formatMagnitude,
  formatRelativeTime,
  getDepthCategory,
  getMagnitudeStyle,
} from '../utils/earthquakeHelpers';

export default function EarthquakeDetailsPanel({ event, onClose, useUTC = false }) {
  useEffect(() => {
    if (!event) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [event, onClose]);

  if (!event) return null;

  const style = getMagnitudeStyle(event.magnitude);

  return (
    <div
      className="rounded-lg border border-[#283652] bg-[#0c1220] p-4 shadow-xl"
      role="region"
      aria-label="Selected earthquake details"
    >
      <div className="flex items-start justify-between gap-3 border-b border-[#1b263b] pb-3">
        <div className="flex items-center gap-3">
          <div
            className="flex h-12 min-w-16 flex-col items-center justify-center rounded-md border px-2"
            style={{
              borderColor: `${style.color}55`,
              backgroundColor: `${style.color}16`,
            }}
          >
            <span
              className="font-mono text-lg font-bold leading-none tabular-nums"
              style={{ color: style.color }}
            >
              {formatMagnitude(event.magnitude)}
            </span>
            <span className="mt-1 text-[9px] font-semibold tracking-wider text-slate-400 uppercase">
              {event.magType || 'MAG'}
            </span>
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                {style.description} Seismic Event
              </span>
              {event.tsunami && (
                <span className="inline-flex items-center gap-1 rounded border border-red-500/40 bg-red-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-red-300 uppercase">
                  <Waves className="h-3 w-3" />
                  Tsunami Alert
                </span>
              )}
            </div>
            <h3 className="mt-0.5 text-sm font-semibold text-slate-100">{event.place}</h3>
            <p className="mt-0.5 font-mono text-[11px] text-slate-500">
              ID: {event.id} · {formatRelativeTime(event.time)}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="rounded-md border border-[#1b263b] bg-[#070b14] p-1.5 text-slate-400 transition-colors hover:border-[#283652] hover:text-slate-100"
          aria-label="Close earthquake details"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Telemetry grid */}
      <dl className="mt-3.5 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
        <div className="rounded-md border border-[#1b263b] bg-[#070b14] px-3 py-2">
          <dt className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <Compass className="h-3 w-3" /> Latitude
          </dt>
          <dd className="mt-1 font-mono font-medium text-slate-200 tabular-nums">
            {event.latitude !== null ? `${event.latitude.toFixed(4)}°` : 'N/A'}
          </dd>
        </div>

        <div className="rounded-md border border-[#1b263b] bg-[#070b14] px-3 py-2">
          <dt className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <MapPin className="h-3 w-3" /> Longitude
          </dt>
          <dd className="mt-1 font-mono font-medium text-slate-200 tabular-nums">
            {event.longitude !== null ? `${event.longitude.toFixed(4)}°` : 'N/A'}
          </dd>
        </div>

        <div className="rounded-md border border-[#1b263b] bg-[#070b14] px-3 py-2">
          <dt className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <Layers className="h-3 w-3" /> Depth
          </dt>
          <dd className="mt-1 font-mono font-medium text-slate-200 tabular-nums">
            {formatDepth(event.depth)}{' '}
            <span className="text-[10px] font-sans text-slate-500">
              ({getDepthCategory(event.depth)})
            </span>
          </dd>
        </div>

        <div className="rounded-md border border-[#1b263b] bg-[#070b14] px-3 py-2">
          <dt className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <ShieldCheck className="h-3 w-3" /> Status
          </dt>
          <dd className="mt-1 capitalize font-medium text-slate-200">
            {event.status || 'Unknown'}
          </dd>
        </div>

        <div className="col-span-2 rounded-md border border-[#1b263b] bg-[#070b14] px-3 py-2">
          <dt className="text-[11px] text-slate-500">Date &amp; Time</dt>
          <dd className="mt-1 font-mono font-medium text-slate-200 tabular-nums">
            {formatDateTime(event.time, useUTC)}
          </dd>
        </div>

        <div className="rounded-md border border-[#1b263b] bg-[#070b14] px-3 py-2">
          <dt className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <AlertTriangle className="h-3 w-3" /> Tsunami Alert
          </dt>
          <dd
            className={`mt-1 font-medium ${
              event.tsunami ? 'text-red-400' : 'text-emerald-400'
            }`}
          >
            {event.tsunami ? 'Warning Issued' : 'None Flagged'}
          </dd>
        </div>

        <div className="rounded-md border border-[#1b263b] bg-[#070b14] px-3 py-2">
          <dt className="text-[11px] text-slate-500">Significance</dt>
          <dd className="mt-1 font-mono font-medium text-slate-200 tabular-nums">
            {event.sig !== null ? event.sig : 'N/A'}
            {event.felt !== null && (
              <span className="ml-1.5 text-[10px] font-sans text-slate-500">
                · {event.felt} felt
              </span>
            )}
          </dd>
        </div>
      </dl>

      {/* Footer action */}
      {event.url && (
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 pt-1">
          <span className="text-[11px] text-slate-500">
            Data sourced directly from USGS Earthquake Hazards Program
          </span>
          <a
            href={event.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-300 transition-colors hover:bg-amber-500/20"
          >
            Open USGS Event Page
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      )}
    </div>
  );
}
