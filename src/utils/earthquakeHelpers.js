/**
 * Exact magnitude classification and color scale per specification:
 * - Below 2: Green
 * - 2–3.9: Yellow
 * - 4–4.9: Orange
 * - 5–6.9: Red
 * - 7+: Dark red
 */
export const MAGNITUDE_SCALE = [
  {
    key: 'micro',
    label: '< 2.0',
    description: 'Micro / Minor',
    min: -Infinity,
    max: 2,
    color: '#22c55e',
    stroke: '#16a34a',
    textClass: 'text-emerald-400',
    bgClass: 'bg-emerald-500/15',
    borderClass: 'border-emerald-500/30',
  },
  {
    key: 'light',
    label: '2.0 – 3.9',
    description: 'Light',
    min: 2,
    max: 4,
    color: '#eab308',
    stroke: '#ca8a04',
    textClass: 'text-yellow-400',
    bgClass: 'bg-yellow-500/15',
    borderClass: 'border-yellow-500/30',
  },
  {
    key: 'moderate',
    label: '4.0 – 4.9',
    description: 'Moderate',
    min: 4,
    max: 5,
    color: '#f97316',
    stroke: '#ea580c',
    textClass: 'text-orange-400',
    bgClass: 'bg-orange-500/15',
    borderClass: 'border-orange-500/30',
  },
  {
    key: 'strong',
    label: '5.0 – 6.9',
    description: 'Strong / Major',
    min: 5,
    max: 7,
    color: '#ef4444',
    stroke: '#dc2626',
    textClass: 'text-red-400',
    bgClass: 'bg-red-500/15',
    borderClass: 'border-red-500/30',
  },
  {
    key: 'great',
    label: '7.0+',
    description: 'Great',
    min: 7,
    max: Infinity,
    color: '#991b1b',
    stroke: '#ef4444',
    textClass: 'text-red-300',
    bgClass: 'bg-red-900/40',
    borderClass: 'border-red-700/60',
  },
];

export function getMagnitudeStyle(mag) {
  if (mag === null || mag === undefined || !Number.isFinite(mag)) {
    return {
      key: 'unknown',
      label: 'N/A',
      description: 'Unknown',
      color: '#64748b',
      stroke: '#475569',
      textClass: 'text-slate-400',
      bgClass: 'bg-slate-500/15',
      borderClass: 'border-slate-500/30',
    };
  }
  if (mag < 2) return MAGNITUDE_SCALE[0];
  if (mag < 4) return MAGNITUDE_SCALE[1];
  if (mag < 5) return MAGNITUDE_SCALE[2];
  if (mag < 7) return MAGNITUDE_SCALE[3];
  return MAGNITUDE_SCALE[4];
}

export function getMarkerRadius(mag) {
  if (mag === null || !Number.isFinite(mag)) return 4;
  if (mag < 1) return 3.5;
  if (mag < 2) return 4.5;
  if (mag < 3) return 6;
  if (mag < 4) return 8;
  if (mag < 5) return 11;
  if (mag < 6) return 15;
  if (mag < 7) return 20;
  return 26;
}

export function formatMagnitude(mag) {
  if (mag === null || mag === undefined || !Number.isFinite(mag)) return 'N/A';
  return mag.toFixed(1);
}

export function formatDepth(depthKm) {
  if (depthKm === null || depthKm === undefined || !Number.isFinite(depthKm)) return 'N/A';
  return `${depthKm.toFixed(1)} km`;
}

export function getDepthCategory(depthKm) {
  if (depthKm === null || !Number.isFinite(depthKm)) return 'Unknown';
  if (depthKm < 70) return 'Shallow';
  if (depthKm <= 300) return 'Intermediate';
  return 'Deep';
}

export function formatCoordinates(lat, lon) {
  if (lat === null || lon === null || !Number.isFinite(lat) || !Number.isFinite(lon)) {
    return 'N/A';
  }
  const latDir = lat >= 0 ? 'N' : 'S';
  const lonDir = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(3)}° ${latDir}, ${Math.abs(lon).toFixed(3)}° ${lonDir}`;
}

export function formatDate(timestamp, useUTC = false) {
  if (!timestamp) return 'N/A';
  const date = new Date(timestamp);
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    timeZone: useUTC ? 'UTC' : undefined,
  }).format(date);
}

export function formatTime(timestamp, useUTC = false) {
  if (!timestamp) return 'N/A';
  const date = new Date(timestamp);
  const formatted = new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZone: useUTC ? 'UTC' : undefined,
  }).format(date);
  return useUTC ? `${formatted} UTC` : formatted;
}

export function formatDateTime(timestamp, useUTC = false) {
  if (!timestamp) return 'N/A';
  return `${formatDate(timestamp, useUTC)} · ${formatTime(timestamp, useUTC)}`;
}

export function formatRelativeTime(timestamp) {
  if (!timestamp) return 'Unknown';
  const diffSec = Math.floor((Date.now() - timestamp) / 1000);
  if (diffSec < 10) return 'Just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d ago`;
}

export function computeStatistics(events) {
  if (!Array.isArray(events) || events.length === 0) {
    return {
      total: 0,
      strongest: null,
      strongestEvent: null,
      average: null,
      significant: 0,
      tsunamiWarnings: 0,
      shallowCount: 0,
    };
  }

  let validMagCount = 0;
  let magSum = 0;
  let strongest = -Infinity;
  let strongestEvent = null;
  let significant = 0;
  let tsunamiWarnings = 0;
  let shallowCount = 0;

  for (const ev of events) {
    if (ev.magnitude !== null && Number.isFinite(ev.magnitude)) {
      validMagCount += 1;
      magSum += ev.magnitude;
      if (ev.magnitude > strongest) {
        strongest = ev.magnitude;
        strongestEvent = ev;
      }
      if (ev.magnitude >= 4.5) {
        significant += 1;
      }
    }
    if (ev.tsunami) tsunamiWarnings += 1;
    if (ev.depth !== null && ev.depth < 70) shallowCount += 1;
  }

  return {
    total: events.length,
    strongest: strongest === -Infinity ? null : strongest,
    strongestEvent,
    average: validMagCount > 0 ? magSum / validMagCount : null,
    significant,
    tsunamiWarnings,
    shallowCount,
  };
}

export function buildMagnitudeDistribution(events) {
  const buckets = MAGNITUDE_SCALE.map((b) => ({
    name: b.label,
    description: b.description,
    count: 0,
    color: b.color,
    key: b.key,
  }));

  for (const ev of events) {
    if (ev.magnitude === null || !Number.isFinite(ev.magnitude)) continue;
    const style = getMagnitudeStyle(ev.magnitude);
    const target = buckets.find((b) => b.key === style.key);
    if (target) target.count += 1;
  }

  return buckets;
}

export function buildDepthDistribution(events) {
  const buckets = [
    { name: '0–10 km', min: -Infinity, max: 10, count: 0, color: '#ef4444' },
    { name: '10–35 km', min: 10, max: 35, count: 0, color: '#f97316' },
    { name: '35–70 km', min: 35, max: 70, count: 0, color: '#eab308' },
    { name: '70–150 km', min: 70, max: 150, count: 0, color: '#38bdf8' },
    { name: '150–300 km', min: 150, max: 300, count: 0, color: '#6366f1' },
    { name: '300+ km', min: 300, max: Infinity, count: 0, color: '#8b5cf6' },
  ];

  for (const ev of events) {
    if (ev.depth === null || !Number.isFinite(ev.depth)) continue;
    for (const b of buckets) {
      if (ev.depth >= b.min && ev.depth < b.max) {
        b.count += 1;
        break;
      }
    }
  }

  return buckets;
}

export function buildActivityTimeline(events, rangeId = 'day', useUTC = false) {
  if (!events || events.length === 0) return [];

  const buckets = new Map();

  for (const ev of events) {
    if (!ev.time) continue;
    const d = new Date(ev.time);
    let key;
    let label;

    if (rangeId === 'hour') {
      // 10-minute buckets
      const minuteBucket = Math.floor((useUTC ? d.getUTCMinutes() : d.getMinutes()) / 10) * 10;
      const dt = new Date(d);
      if (useUTC) {
        dt.setUTCMinutes(minuteBucket, 0, 0);
        key = dt.getTime();
        label = `${String(dt.getUTCHours()).padStart(2, '0')}:${String(minuteBucket).padStart(2, '0')}`;
      } else {
        dt.setMinutes(minuteBucket, 0, 0);
        key = dt.getTime();
        label = `${String(dt.getHours()).padStart(2, '0')}:${String(minuteBucket).padStart(2, '0')}`;
      }
    } else if (rangeId === 'day') {
      // Hourly buckets
      const dt = new Date(d);
      if (useUTC) {
        dt.setUTCMinutes(0, 0, 0);
        key = dt.getTime();
        label = `${String(dt.getUTCHours()).padStart(2, '0')}:00`;
      } else {
        dt.setMinutes(0, 0, 0);
        key = dt.getTime();
        label = `${String(dt.getHours()).padStart(2, '0')}:00`;
      }
    } else {
      // Daily buckets for week & month
      const dt = new Date(d);
      if (useUTC) {
        dt.setUTCHours(0, 0, 0, 0);
        key = dt.getTime();
      } else {
        dt.setHours(0, 0, 0, 0);
        key = dt.getTime();
      }
      label = new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        timeZone: useUTC ? 'UTC' : undefined,
      }).format(dt);
    }

    if (!buckets.has(key)) {
      buckets.set(key, { key, label, count: 0, significant: 0, maxMag: 0 });
    }
    const entry = buckets.get(key);
    entry.count += 1;
    if (ev.magnitude !== null && ev.magnitude >= 4.5) entry.significant += 1;
    if (ev.magnitude !== null && ev.magnitude > entry.maxMag) {
      entry.maxMag = Number(ev.magnitude.toFixed(1));
    }
  }

  return Array.from(buckets.values()).sort((a, b) => a.key - b.key);
}

export function getTopStrongestEvents(events, limit = 10) {
  return [...events]
    .filter((ev) => ev.magnitude !== null && Number.isFinite(ev.magnitude))
    .sort((a, b) => b.magnitude - a.magnitude || (b.time || 0) - (a.time || 0))
    .slice(0, limit);
}

export function filterEvents(events, { search = '', minMag = 'all' } = {}) {
  const query = search.trim().toLowerCase();
  const minMagNum = minMag === 'all' ? -Infinity : Number(minMag);

  return events.filter((ev) => {
    if (minMag !== 'all') {
      if (ev.magnitude === null || ev.magnitude < minMagNum) return false;
    }
    if (query) {
      const placeMatch = (ev.place || '').toLowerCase().includes(query);
      const idMatch = (ev.id || '').toLowerCase().includes(query);
      if (!placeMatch && !idMatch) return false;
    }
    return true;
  });
}

function escapeCsvValue(value) {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportEarthquakesToCsv(events, rangeLabel = 'earthquakes') {
  if (!Array.isArray(events) || events.length === 0) return;

  const headers = [
    'ID',
    'Magnitude',
    'MagType',
    'Location',
    'Depth (km)',
    'Latitude',
    'Longitude',
    'Time (ISO UTC)',
    'Status',
    'Tsunami Alert',
    'Alert Level',
    'Felt Reports',
    'Significance',
    'USGS URL',
  ];

  const rows = events.map((ev) => [
    ev.id,
    ev.magnitude !== null ? ev.magnitude.toFixed(2) : '',
    ev.magType || '',
    ev.place,
    ev.depth !== null ? ev.depth.toFixed(2) : '',
    ev.latitude !== null ? ev.latitude.toFixed(4) : '',
    ev.longitude !== null ? ev.longitude.toFixed(4) : '',
    ev.time ? new Date(ev.time).toISOString() : '',
    ev.status || '',
    ev.tsunami ? 'Yes' : 'No',
    ev.alert || '',
    ev.felt ?? '',
    ev.sig ?? '',
    ev.url || '',
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map(escapeCsvValue).join(','))
    .join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeRange = rangeLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const dateStamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.setAttribute('download', `seismic-watch-${safeRange}-${dateStamp}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
