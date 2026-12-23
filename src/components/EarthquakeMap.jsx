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

const DEFAULT_CENTER = [18, 12];
const DEFAULT_ZOOM = 2;

const OSM_TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors';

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
      duration: 0.85,
      easeLinearity: 0.25,
    });
  }, [selectedEvent, map]);

  useEffect(() => {
    if (resetSignal > 0) {
      map.flyTo(DEFAULT_CENTER, DEFAULT_ZOOM, { duration: 0.65 });
    }
  }, [resetSignal, map]);

  return null;
}

export default function EarthquakeMap({
  events = [],
  selectedEvent,
  onSelectEvent,
  useUTC = false,
  heightClass = 'h-[520px]',
  loading = false,
  maxMarkers = 1500,
}) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const markerRefs = useRef({});

  // Draw stronger earthquakes above smaller ones so major events stay prominent
  const orderedEvents = useMemo(() => {
    const sliced =
      events.length > maxMarkers
        ? [...events]
            .sort((a, b) => (b.magnitude || -1) - (a.magnitude || -1))
            .slice(0, maxMarkers)
        : events;

    return [...sliced].sort((a, b) => (a.magnitude || -1) - (b.magnitude || -1));
  }, [events, maxMarkers]);

  useEffect(() => {
    if (selectedEvent && markerRefs.current[selectedEvent.id]) {
      const marker = markerRefs.current[selectedEvent.id];
      const timer = setTimeout(() => {
        if (marker && typeof marker.openPopup === 'function') {
          marker.openPopup();
        }
      }, 320);
      return () => clearTimeout(timer);
    }
  }, [selectedEvent]);

  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullscreen]);

  const wrapperClass = isFullscreen
    ? 'fixed inset-0 z-[1100] flex flex-col bg-[#F7F7F4] p-4'
    : 'flex flex-col border border-[#E5E5E0] bg-[#FFFFFF]';

  return (
    <div className={wrapperClass}>
      {/* Map top strip */}
      <div className="flex h-10 shrink-0 items-center justify-between gap-3 border-b border-[#E5E5E0] bg-[#FFFFFF] px-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="truncate text-[12px] font-medium text-[#171717]">
            World seismicity map
          </span>
          <span className="hidden font-mono text-[11px] text-[#777777] tabular-nums sm:inline">
            {events.length > maxMarkers
              ? `${orderedEvents.length.toLocaleString()} strongest of ${events.length.toLocaleString()}`
              : `${orderedEvents.length.toLocaleString()} epicenters`}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setResetSignal((n) => n + 1)}
            className="flex h-7 items-center gap-1.5 border border-[#E5E5E0] bg-[#FFFFFF] px-2.5 text-[11px] text-[#555555] transition-colors hover:border-[#171717] hover:text-[#171717]"
            title="Reset global view"
          >
            <RotateCcw className="h-3 w-3" strokeWidth={1.6} />
            <span className="hidden sm:inline">Reset</span>
          </button>
          <button
            type="button"
            onClick={() => setIsFullscreen((prev) => !prev)}
            className="flex h-7 items-center gap-1.5 border border-[#E5E5E0] bg-[#FFFFFF] px-2.5 text-[11px] text-[#555555] transition-colors hover:border-[#171717] hover:text-[#171717]"
            aria-label={isFullscreen ? 'Exit fullscreen map' : 'Fullscreen map'}
            title={isFullscreen ? 'Exit fullscreen (Esc)' : 'Fullscreen map'}
          >
            {isFullscreen ? (
              <Minimize2 className="h-3 w-3" strokeWidth={1.6} />
            ) : (
              <Maximize2 className="h-3 w-3" strokeWidth={1.6} />
            )}
            <span className="hidden sm:inline">{isFullscreen ? 'Exit' : 'Expand'}</span>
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
            attribution={OSM_ATTRIBUTION}
            url={OSM_TILE_URL}
            className="osm-editorial-tiles"
            maxZoom={19}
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
                  color: isSelected ? '#171717' : style.stroke,
                  fillColor: style.color,
                  fillOpacity: isSelected ? 0.92 : ev.magnitude >= 5 ? 0.78 : 0.62,
                  weight: isSelected ? 2.2 : ev.magnitude >= 5 ? 1.2 : 0.85,
                  opacity: isSelected ? 1 : 0.9,
                }}
                eventHandlers={{
                  click: () => onSelectEvent?.(ev),
                }}
              >
                <Popup>
                  <div className="p-3.5 text-[#171717]">
                    <div className="flex items-baseline justify-between gap-3 border-b border-[#E5E5E0] pb-2">
                      <div className="flex items-baseline gap-1.5">
                        <span
                          className="font-mono text-[16px] font-semibold tabular-nums"
                          style={{ color: style.color }}
                        >
                          M {formatMagnitude(ev.magnitude)}
                        </span>
                        <span className="text-[11px] text-[#777777]">{style.description}</span>
                      </div>
                      {ev.tsunami && (
                        <span className="font-mono text-[10px] font-semibold text-[#D94343]">
                          TSUNAMI
                        </span>
                      )}
                    </div>

                    <p className="mt-2.5 text-[13px] font-medium leading-snug text-[#171717]">
                      {ev.place}
                    </p>

                    <dl className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-2 text-[11px]">
                      <div>
                        <dt className="text-[#777777]">Depth</dt>
                        <dd className="font-mono text-[#171717] tabular-nums">
                          {formatDepth(ev.depth)} · {getDepthCategory(ev.depth)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[#777777]">Status</dt>
                        <dd className="capitalize text-[#171717]">{ev.status || 'Unknown'}</dd>
                      </div>
                      <div className="col-span-2">
                        <dt className="text-[#777777]">Date &amp; time</dt>
                        <dd className="font-mono text-[#171717] tabular-nums">
                          {formatDateTime(ev.time, useUTC)}
                        </dd>
                      </div>
                      <div className="col-span-2">
                        <dt className="text-[#777777]">Coordinates</dt>
                        <dd className="font-mono text-[#555555] tabular-nums">
                          {formatCoordinates(ev.latitude, ev.longitude)}
                        </dd>
                      </div>
                    </dl>

                    {ev.url && (
                      <a
                        href={ev.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 flex w-full items-center justify-center gap-1.5 border border-[#171717] bg-[#171717] px-2.5 py-1.5 text-[11px] font-medium text-[#FFFFFF] transition-colors hover:bg-[#2F2F2F]"
                      >
                        USGS event report
                        <ExternalLink className="h-3 w-3" strokeWidth={1.6} />
                      </a>
                    )}
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}
        </MapContainer>

        {loading && events.length === 0 && (
          <div className="pointer-events-none absolute inset-0 z-[500] flex items-center justify-center bg-[#F7F7F4]/80">
            <div className="border border-[#E5E5E0] bg-[#FFFFFF] px-4 py-2 font-mono text-[11px] text-[#555555]">
              Loading live USGS seismic data…
            </div>
          </div>
        )}
      </div>

      {/* Editorial magnitude legend strip below map */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E5E0] bg-[#FFFFFF] px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <span className="text-[11px] font-medium text-[#777777]">Magnitude scale</span>
          {MAGNITUDE_SCALE.map((item) => (
            <div key={item.key} className="flex items-center gap-1.5">
              <span
                className="inline-block h-2.5 w-2.5 rounded-full border"
                style={{
                  backgroundColor: item.color,
                  borderColor: item.stroke,
                }}
              />
              <span className="font-mono text-[11px] text-[#171717] tabular-nums">
                {item.label}
              </span>
              <span className="hidden text-[11px] text-[#777777] sm:inline">
                {item.description}
              </span>
            </div>
          ))}
        </div>

        <span className="font-mono text-[10px] text-[#92928C]">
          Marker area proportional to magnitude
        </span>
      </div>
    </div>
  );
}
