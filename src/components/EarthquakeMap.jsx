import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CircleMarker,
  MapContainer,
  Popup,
  TileLayer,
  useMap,
  ZoomControl,
} from 'react-leaflet';
import { ExternalLink, Maximize2, Minimize2, RotateCcw } from 'lucide-react';
import {
  formatCoordinates,
  formatDateTime,
  formatDepth,
  formatMagnitude,
  getDepthCategory,
  getMagnitudeStyle,
  getMarkerRadius,
  MAGNITUDE_SCALE,
} from '../utils/earthquakeHelpers';

const DEFAULT_CENTER = [20, 10];
const DEFAULT_ZOOM = 2;

/**
 * Helper component to smoothly fly/pan to a selected event and invalidate size
 * when toggling fullscreen or sidebar collapse.
 */
function MapController({ selectedEvent, isFullscreen, resetSignal }) {
  const map = useMap();

  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 180);
    return () => clearTimeout(timer);
  }, [isFullscreen, map]);

  useEffect(() => {
    if (!selectedEvent || selectedEvent.latitude === null || selectedEvent.longitude === null) {
      return;
    }
    const targetZoom = Math.max(map.getZoom(), 5);
    map.flyTo([selectedEvent.latitude, selectedEvent.longitude], targetZoom, {
      duration: 0.9,
      easeLinearity: 0.25,
    });
  }, [selectedEvent, map]);

  useEffect(() => {
    if (resetSignal > 0) {
      map.flyTo(DEFAULT_CENTER, DEFAULT_ZOOM, { duration: 0.7 });
    }
  }, [resetSignal, map]);

  return null;
}

export default function EarthquakeMap({
  events = [],
  selectedEvent,
  onSelectEvent,
  useUTC = false,
  heightClass = 'h-[460px]',
  loading = false,
  maxMarkers = 1500,
}) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const markerRefs = useRef({});

  // Render strongest events on top so large/significant quakes are never buried
  const orderedEvents = useMemo(() => {
    const sliced =
      events.length > maxMarkers
        ? [...events]
            .sort((a, b) => (b.magnitude || -1) - (a.magnitude || -1))
            .slice(0, maxMarkers)
        : events;

    return [...sliced].sort((a, b) => (a.magnitude || -1) - (b.magnitude || -1));
  }, [events, maxMarkers]);

  // Open popup programmatically when an event is selected from the table or list
  useEffect(() => {
    if (selectedEvent && markerRefs.current[selectedEvent.id]) {
      const marker = markerRefs.current[selectedEvent.id];
      const timer = setTimeout(() => {
        if (marker && typeof marker.openPopup === 'function') {
          marker.openPopup();
        }
      }, 350);
      return () => clearTimeout(timer);
    }
  }, [selectedEvent]);

  // Handle Escape key to exit fullscreen
  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullscreen]);

  const wrapperClass = isFullscreen
    ? 'fixed inset-0 z-[1100] flex flex-col bg-[#070b14] p-3'
    : `relative flex flex-col overflow-hidden rounded-lg border border-[#1b263b] bg-[#0c1220]`;

  return (
    <div className={wrapperClass}>
      {/* Map toolbar */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#1b263b] bg-[#0c1220] px-3.5 py-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <h2 className="truncate text-xs font-semibold tracking-wide text-slate-200 uppercase">
            Global Seismic Epicenters
          </h2>
          <span className="rounded border border-[#1b263b] bg-[#070b14] px-2 py-0.5 font-mono text-[11px] text-slate-400 tabular-nums">
            {events.length > maxMarkers
              ? `${orderedEvents.length.toLocaleString()} strongest of ${events.length.toLocaleString()}`
              : `${orderedEvents.length.toLocaleString()} plotted`}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setResetSignal((n) => n + 1)}
            className="flex h-7 items-center gap-1.5 rounded border border-[#1b263b] bg-[#070b14] px-2 text-[11px] font-medium text-slate-300 transition-colors hover:border-[#283652] hover:text-white"
            title="Reset map view to global"
          >
            <RotateCcw className="h-3 w-3" />
            <span className="hidden sm:inline">Reset</span>
          </button>
          <button
            type="button"
            onClick={() => setIsFullscreen((prev) => !prev)}
            className="flex h-7 items-center gap-1.5 rounded border border-[#1b263b] bg-[#070b14] px-2 text-[11px] font-medium text-slate-300 transition-colors hover:border-[#283652] hover:text-white"
            aria-label={isFullscreen ? 'Exit fullscreen map' : 'Expand map fullscreen'}
            title={isFullscreen ? 'Exit fullscreen (Esc)' : 'Fullscreen map'}
          >
            {isFullscreen ? (
              <Minimize2 className="h-3 w-3" />
            ) : (
              <Maximize2 className="h-3 w-3" />
            )}
            <span className="hidden sm:inline">{isFullscreen ? 'Exit' : 'Fullscreen'}</span>
          </button>
        </div>
      </div>

      {/* Map canvas */}
      <div className={`relative w-full ${isFullscreen ? 'flex-1' : heightClass}`}>
        <MapContainer
          center={DEFAULT_CENTER}
          zoom={DEFAULT_ZOOM}
          minZoom={2}
          maxZoom={18}
          zoomControl={false}
          worldCopyJump={true}
          scrollWheelZoom={true}
          className="h-full w-full"
        >
          <ZoomControl position="topright" />
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            className="osm-dark-tiles"
          />

          <MapController
            selectedEvent={selectedEvent}
            isFullscreen={isFullscreen}
            resetSignal={resetSignal}
          />

          {orderedEvents.map((ev) => {
            const style = getMagnitudeStyle(ev.magnitude);
            const isSelected = selectedEvent?.id === ev.id;
            const radius = getMarkerRadius(ev.magnitude);

            return (
              <CircleMarker
                key={ev.id}
                ref={(ref) => {
                  if (ref) {
                    markerRefs.current[ev.id] = ref;
                  } else {
                    delete markerRefs.current[ev.id];
                  }
                }}
                center={[ev.latitude, ev.longitude]}
                radius={isSelected ? radius + 4 : radius}
                pathOptions={{
                  color: isSelected ? '#f8fafc' : style.stroke,
                  fillColor: style.color,
                  fillOpacity: isSelected ? 0.92 : ev.magnitude >= 5 ? 0.78 : 0.62,
                  weight: isSelected ? 2.5 : ev.magnitude >= 5 ? 1.5 : 1,
                }}
                eventHandlers={{
                  click: () => onSelectEvent?.(ev),
                }}
              >
                <Popup>
                  <div className="p-3.5 text-slate-200">
                    <div className="flex items-start justify-between gap-3 border-b border-[#1b263b] pb-2.5">
                      <div className="flex items-center gap-2">
                        <span
                          className="inline-flex h-7 min-w-11 items-center justify-center rounded border px-1.5 font-mono text-sm font-bold tabular-nums"
                          style={{
                            color: style.color,
                            borderColor: `${style.color}55`,
                            backgroundColor: `${style.color}18`,
                          }}
                        >
                          M {formatMagnitude(ev.magnitude)}
                        </span>
                        <span className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                          {style.description}
                        </span>
                      </div>
                      {ev.tsunami && (
                        <span className="rounded border border-red-500/40 bg-red-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-red-300 uppercase">
                          Tsunami
                        </span>
                      )}
                    </div>

                    <p className="mt-2.5 text-xs font-medium leading-snug text-slate-100">
                      {ev.place}
                    </p>

                    <dl className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px]">
                      <div>
                        <dt className="text-slate-500">Depth</dt>
                        <dd className="font-mono text-slate-200 tabular-nums">
                          {formatDepth(ev.depth)} ({getDepthCategory(ev.depth)})
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">Status</dt>
                        <dd className="capitalize text-slate-200">{ev.status || 'Unknown'}</dd>
                      </div>
                      <div className="col-span-2">
                        <dt className="text-slate-500">Date & Time</dt>
                        <dd className="font-mono text-slate-200 tabular-nums">
                          {formatDateTime(ev.time, useUTC)}
                        </dd>
                      </div>
                      <div className="col-span-2">
                        <dt className="text-slate-500">Coordinates</dt>
                        <dd className="font-mono text-slate-300 tabular-nums">
                          {formatCoordinates(ev.latitude, ev.longitude)}
                        </dd>
                      </div>
                    </dl>

                    {ev.url && (
                      <a
                        href={ev.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 flex w-full items-center justify-center gap-1.5 rounded border border-[#283652] bg-[#131d31] px-2.5 py-1.5 text-[11px] font-medium text-amber-300 transition-colors hover:bg-[#1b2944] hover:text-amber-200"
                      >
                        USGS Event Report
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}
        </MapContainer>

        {/* Loading overlay */}
        {loading && events.length === 0 && (
          <div className="pointer-events-none absolute inset-0 z-[500] flex items-center justify-center bg-[#070b14]/70 backdrop-blur-[1px]">
            <div className="rounded-md border border-[#1b263b] bg-[#0c1220] px-4 py-2.5 text-xs font-medium text-slate-300">
              Loading live USGS epicenters…
            </div>
          </div>
        )}

        {/* Magnitude legend overlay */}
        <div className="pointer-events-auto absolute bottom-3 left-3 z-[450] rounded-md border border-[#1f2c44] bg-[#090e19]/92 px-3 py-2 shadow-lg backdrop-blur-sm">
          <div className="mb-1.5 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
            Magnitude Scale
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            {MAGNITUDE_SCALE.map((item) => (
              <div key={item.key} className="flex items-center gap-1.5">
                <span
                  className="inline-block h-2.5 w-2.5 rounded-full border"
                  style={{
                    backgroundColor: item.color,
                    borderColor: item.stroke,
                  }}
                />
                <span className="font-mono text-[10px] text-slate-300 tabular-nums">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
