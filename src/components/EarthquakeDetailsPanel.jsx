import React, { useEffect } from 'react';
import { ExternalLink, X } from 'lucide-react';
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
      className="border border-[#171717] bg-[#FFFFFF]"
      role="region"
      aria-label="Selected earthquake details"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5E5E0] px-5 py-4">
        <div className="flex min-w-0 items-baseline gap-4">
          <div className="flex shrink-0 items-baseline gap-1 font-mono tabular-nums">
            <span className="text-[12px] text-[#777777]">M</span>
            <span className="text-[28px] font-medium leading-none" style={{ color: style.color }}>
              {formatMagnitude(event.magnitude)}
            </span>
          </div>
          <div className="min-w-0">
            <h3 className="font-serif text-[20px] font-normal leading-snug text-[#171717]">
              {event.place}
            </h3>
            <p className="mt-0.5 font-mono text-[11px] text-[#777777]">
              {event.id} · {style.description} · {formatRelativeTime(event.time)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {event.url && (
            <a
              href={event.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 items-center gap-1.5 border border-[#171717] bg-[#171717] px-3 text-[12px] font-medium text-[#FFFFFF] transition-colors hover:bg-[#2F2F2F]"
            >
              USGS report
              <ExternalLink className="h-3 w-3" strokeWidth={1.6} />
            </a>
          )}
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center border border-[#E5E5E0] bg-[#FFFFFF] text-[#777777] transition-colors hover:border-[#171717] hover:text-[#171717]"
            aria-label="Close details"
          >
            <X className="h-4 w-4" strokeWidth={1.6} />
          </button>
        </div>
      </div>

      <dl className="grid grid-cols-1 divide-y divide-[#E5E5E0] text-[12px] min-[400px]:grid-cols-2 min-[400px]:divide-x sm:grid-cols-3 lg:grid-cols-6 lg:divide-y-0">
        <div className="px-4 py-3 sm:px-5 sm:py-3.5">
          <dt className="text-[11px] text-[#777777]">Latitude</dt>
          <dd className="mt-1 font-mono text-[#171717] tabular-nums">
            {event.latitude !== null ? `${event.latitude.toFixed(4)}°` : 'N/A'}
          </dd>
        </div>
        <div className="px-4 py-3 sm:px-5 sm:py-3.5">
          <dt className="text-[11px] text-[#777777]">Longitude</dt>
          <dd className="mt-1 font-mono text-[#171717] tabular-nums">
            {event.longitude !== null ? `${event.longitude.toFixed(4)}°` : 'N/A'}
          </dd>
        </div>
        <div className="px-4 py-3 sm:px-5 sm:py-3.5">
          <dt className="text-[11px] text-[#777777]">Depth</dt>
          <dd className="mt-1 font-mono text-[#171717] tabular-nums">
            {formatDepth(event.depth)}{' '}
            <span className="font-sans text-[11px] text-[#777777]">
              ({getDepthCategory(event.depth)})
            </span>
          </dd>
        </div>
        <div className="px-4 py-3 sm:px-5 sm:py-3.5">
          <dt className="text-[11px] text-[#777777]">Date &amp; time</dt>
          <dd className="mt-1 font-mono text-[11px] text-[#171717] tabular-nums">
            {formatDateTime(event.time, useUTC)}
          </dd>
        </div>
        <div className="px-4 py-3 sm:px-5 sm:py-3.5">
          <dt className="text-[11px] text-[#777777]">Tsunami alert</dt>
          <dd className={`mt-1 font-medium ${event.tsunami ? 'text-[#D94343]' : 'text-[#555555]'}`}>
            {event.tsunami ? 'Warning issued' : 'None flagged'}
          </dd>
        </div>
        <div className="px-4 py-3 sm:px-5 sm:py-3.5">
          <dt className="text-[11px] text-[#777777]">Event status</dt>
          <dd className="mt-1 capitalize text-[#171717]">
            {event.status || 'Unknown'}
            {event.felt !== null && (
              <span className="ml-1 font-mono text-[11px] text-[#777777]">
                ({event.felt} felt)
              </span>
            )}
          </dd>
        </div>
      </dl>
    </div>
  );
}
