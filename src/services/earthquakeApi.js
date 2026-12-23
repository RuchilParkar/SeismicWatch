export const TIME_RANGES = [
  {
    id: 'hour',
    label: 'Past Hour',
    shortLabel: '1H',
    endpoint: 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_hour.geojson',
    bucketMode: 'minute',
  },
  {
    id: 'day',
    label: 'Past 24 Hours',
    shortLabel: '24H',
    endpoint: 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson',
    bucketMode: 'hour',
  },
  {
    id: 'week',
    label: 'Past 7 Days',
    shortLabel: '7D',
    endpoint: 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_week.geojson',
    bucketMode: 'day',
  },
  {
    id: 'month',
    label: 'Past 30 Days',
    shortLabel: '30D',
    endpoint: 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_month.geojson',
    bucketMode: 'day',
  },
];

export const DEFAULT_TIME_RANGE = 'day';
export const AUTO_REFRESH_INTERVAL_MS = 60000;

export function getTimeRangeConfig(rangeId) {
  return TIME_RANGES.find((r) => r.id === rangeId) || TIME_RANGES[1];
}

/**
 * Normalize a single USGS GeoJSON feature into a clean event object.
 * Never fabricates missing values; uses null where USGS omits a field.
 */
function normalizeFeature(feature) {
  const props = feature?.properties || {};
  const coords = Array.isArray(feature?.geometry?.coordinates)
    ? feature.geometry.coordinates
    : [null, null, null];

  const longitude = typeof coords[0] === 'number' && Number.isFinite(coords[0]) ? coords[0] : null;
  const latitude = typeof coords[1] === 'number' && Number.isFinite(coords[1]) ? coords[1] : null;
  const depth = typeof coords[2] === 'number' && Number.isFinite(coords[2]) ? coords[2] : null;
  const magnitude = typeof props.mag === 'number' && Number.isFinite(props.mag) ? props.mag : null;
  const time = typeof props.time === 'number' && Number.isFinite(props.time) ? props.time : null;
  const updated = typeof props.updated === 'number' && Number.isFinite(props.updated) ? props.updated : null;

  return {
    id: feature?.id || `${latitude}-${longitude}-${time}`,
    magnitude,
    magType: props.magType || null,
    place: props.place || 'Unknown location',
    title: props.title || props.place || null,
    time,
    updated,
    latitude,
    longitude,
    depth,
    url: props.url || null,
    detail: props.detail || null,
    status: props.status || null,
    tsunami: typeof props.tsunami === 'number' ? props.tsunami === 1 : false,
    alert: props.alert || null,
    felt: typeof props.felt === 'number' ? props.felt : null,
    cdi: typeof props.cdi === 'number' ? props.cdi : null,
    mmi: typeof props.mmi === 'number' ? props.mmi : null,
    sig: typeof props.sig === 'number' ? props.sig : null,
    net: props.net || null,
    type: props.type || null,
    rms: typeof props.rms === 'number' ? props.rms : null,
    gap: typeof props.gap === 'number' ? props.gap : null,
    nst: typeof props.nst === 'number' ? props.nst : null,
  };
}

/**
 * Fetch live earthquake feed from USGS Earthquake API.
 * Supports AbortSignal for request cancellation and overlapping-request prevention.
 */
export async function fetchEarthquakes(rangeId = DEFAULT_TIME_RANGE, signal) {
  const config = getTimeRangeConfig(rangeId);
  const startTime = performance.now();

  const response = await fetch(config.endpoint, {
    method: 'GET',
    signal,
    headers: {
      Accept: 'application/geo+json, application/json',
    },
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`USGS API returned HTTP ${response.status} (${response.statusText || 'Request failed'})`);
  }

  const data = await response.json();
  const latencyMs = Math.round(performance.now() - startTime);

  if (!data || !Array.isArray(data.features)) {
    throw new Error('Unexpected response format received from USGS Earthquake API.');
  }

  const events = data.features
    .map(normalizeFeature)
    .filter((ev) => ev.latitude !== null && ev.longitude !== null)
    .sort((a, b) => (b.time || 0) - (a.time || 0));

  return {
    events,
    metadata: {
      title: data.metadata?.title || config.label,
      generated: typeof data.metadata?.generated === 'number' ? data.metadata.generated : null,
      count: typeof data.metadata?.count === 'number' ? data.metadata.count : events.length,
      url: data.metadata?.url || config.endpoint,
      apiVersion: data.metadata?.api || null,
      latencyMs,
    },
    range: config,
  };
}
