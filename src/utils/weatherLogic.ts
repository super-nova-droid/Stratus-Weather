import type {
  CityLocation,
  CityWeatherBundle,
  CompareSortKey,
  SpeedUnit,
  TempUnit,
  WeatherClassification,
} from '../types/weather';

export function convertTemp(tempC: number, unit: TempUnit): number {
  if (unit === 'F') {
    return (tempC * 9) / 5 + 32;
  }
  return tempC;
}

export function formatTemp(tempC: number, unit: TempUnit, includeUnit = false): string {
  const rounded = Math.round(convertTemp(tempC, unit));
  const display = Object.is(rounded, -0) ? 0 : rounded;
  return includeUnit ? `${display}°${unit}` : `${display}°`;
}

export function convertSpeed(kmh: number, unit: SpeedUnit): number {
  if (unit === 'mph') {
    return kmh * 0.621371;
  }
  return kmh;
}

export function formatSpeed(kmh: number, unit: SpeedUnit): string {
  const val = Math.round(convertSpeed(kmh, unit));
  return `${val} ${unit === 'mph' ? 'mph' : 'km/h'}`;
}

export function formatVisibility(km: number, unit: SpeedUnit): string {
  if (unit === 'mph') {
    const miles = km * 0.621371;
    return `${miles.toFixed(miles >= 10 ? 0 : 1)} mi`;
  }
  return `${km.toFixed(km >= 10 ? 0 : 1)} km`;
}

export function degreesToCompass(deg: number): string {
  const normalized = ((deg % 360) + 360) % 360;
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const index = Math.round(normalized / 45) % 8;
  return directions[index];
}

export function classifyUvIndex(uv: number): { label: string; colorClass: string } {
  if (uv < 3) return { label: 'Low', colorClass: 'text-emerald-400' };
  if (uv < 6) return { label: 'Moderate', colorClass: 'text-amber-400' };
  if (uv < 8) return { label: 'High', colorClass: 'text-orange-400' };
  if (uv < 11) return { label: 'Very High', colorClass: 'text-rose-400' };
  return { label: 'Extreme', colorClass: 'text-fuchsia-400' };
}

export function classifyPressure(hpa: number): string {
  if (hpa < 1005) return 'Low system';
  if (hpa > 1022) return 'High ridge';
  return 'Steady';
}

export function classifyWmoCode(code: number, isDay = true): WeatherClassification {
  if (code === 0) {
    return {
      label: isDay ? 'Clear Sky' : 'Clear Night',
      shortLabel: 'Clear',
      icon: isDay ? 'clear-day' : 'clear-night',
      tone: isDay ? 'clear-day' : 'clear-night',
      precipitationLevel: 'none',
    };
  }
  if (code === 1 || code === 2) {
    return {
      label: code === 1 ? 'Mostly Clear' : 'Partly Cloudy',
      shortLabel: 'Partly Cloudy',
      icon: isDay ? 'partly-cloudy-day' : 'partly-cloudy-night',
      tone: isDay ? 'clear-day' : 'clear-night',
      precipitationLevel: 'none',
    };
  }
  if (code === 3) {
    return {
      label: 'Overcast',
      shortLabel: 'Overcast',
      icon: 'cloudy',
      tone: 'cloudy',
      precipitationLevel: 'none',
    };
  }
  if (code === 45 || code === 48) {
    return {
      label: code === 48 ? 'Rime Fog' : 'Atmospheric Fog',
      shortLabel: 'Fog',
      icon: 'fog',
      tone: 'fog',
      precipitationLevel: 'none',
    };
  }
  if ([51, 53, 55, 56, 57].includes(code)) {
    return {
      label: code >= 55 ? 'Dense Drizzle' : 'Light Drizzle',
      shortLabel: 'Drizzle',
      icon: 'drizzle',
      tone: 'rain',
      precipitationLevel: 'light',
    };
  }
  if ([61, 63, 80, 81].includes(code)) {
    return {
      label: code === 61 || code === 80 ? 'Light Rain' : 'Moderate Rain',
      shortLabel: 'Rain',
      icon: 'rain',
      tone: 'rain',
      precipitationLevel: 'moderate',
    };
  }
  if ([65, 66, 67, 82].includes(code)) {
    return {
      label: 'Heavy Rain',
      shortLabel: 'Heavy Rain',
      icon: 'rain',
      tone: 'storm',
      precipitationLevel: 'heavy',
    };
  }
  if ([71, 73, 75, 77, 85, 86].includes(code)) {
    return {
      label: code === 75 || code === 86 ? 'Heavy Snow' : 'Snow Showers',
      shortLabel: 'Snow',
      icon: 'snow',
      tone: 'snow',
      precipitationLevel: 'moderate',
    };
  }
  if ([95, 96, 99].includes(code)) {
    return {
      label: code >= 96 ? 'Severe Thunderstorm' : 'Thunderstorm',
      shortLabel: 'Storm',
      icon: 'storm',
      tone: 'storm',
      precipitationLevel: 'heavy',
    };
  }
  return {
    label: 'Variable Clouds',
    shortLabel: 'Cloudy',
    icon: 'cloudy',
    tone: 'cloudy',
    precipitationLevel: 'none',
  };
}

export function computeRangeBar(
  dayMin: number,
  dayMax: number,
  weekMin: number,
  weekMax: number
): { leftPct: number; widthPct: number } {
  const span = Math.max(weekMax - weekMin, 1);
  const clampedMin = Math.max(weekMin, Math.min(dayMin, weekMax));
  const clampedMax = Math.max(clampedMin, Math.min(dayMax, weekMax));
  const leftPct = ((clampedMin - weekMin) / span) * 100;
  const widthPct = Math.max(((clampedMax - clampedMin) / span) * 100, 8);
  return {
    leftPct: Math.min(leftPct, 100 - widthPct),
    widthPct,
  };
}

export function formatCityLocalTime(timezone: string, now: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(now);
  } catch {
    return now.toISOString().slice(11, 16);
  }
}

export function formatTimeShort(isoString: string, timezone?: string): string {
  if (!isoString) return '--:--';
  const match = isoString.match(/T(\d{2}:\d{2})/);
  if (match && !timezone) {
    return match[1];
  }
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return match ? match[1] : '--:--';
  }
  try {
    return new Intl.DateTimeFormat('en-US', {
      ...(timezone ? { timeZone: timezone } : {}),
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(date);
  } catch {
    return match ? match[1] : '--:--';
  }
}

export function formatRadarFrameTime(unixSeconds: number, timezone?: string): string {
  const date = new Date(unixSeconds * 1000);
  try {
    return new Intl.DateTimeFormat('en-US', {
      ...(timezone ? { timeZone: timezone } : {}),
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(date);
  } catch {
    return date.toISOString().slice(11, 16);
  }
}

export function formatCoordinates(lat: number, lon: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lonDir = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(2)}°${latDir}, ${Math.abs(lon).toFixed(2)}°${lonDir}`;
}

export function addCityToList(cities: CityLocation[], city: CityLocation): CityLocation[] {
  const exists = cities.some(
    (c) =>
      c.id === city.id ||
      (c.name.toLowerCase() === city.name.toLowerCase() &&
        c.country.toLowerCase() === city.country.toLowerCase())
  );
  if (exists) return cities;
  return [...cities, city];
}

export function removeCityFromList(
  cities: CityLocation[],
  cityId: string,
  activeCityId: string
): { cities: CityLocation[]; nextActiveId: string } {
  if (cities.length <= 1) {
    return { cities, nextActiveId: activeCityId };
  }
  const filtered = cities.filter((c) => c.id !== cityId);
  const nextActiveId =
    activeCityId === cityId ? filtered[0]?.id ?? activeCityId : activeCityId;
  return { cities: filtered, nextActiveId };
}

export function sortCityWeatherBundles(
  bundles: CityWeatherBundle[],
  sortKey: CompareSortKey,
  direction: 'asc' | 'desc'
): CityWeatherBundle[] {
  const factor = direction === 'asc' ? 1 : -1;
  return [...bundles].sort((a, b) => {
    switch (sortKey) {
      case 'name':
        return a.city.name.localeCompare(b.city.name) * factor;
      case 'temp':
        return (a.current.temperatureC - b.current.temperatureC) * factor;
      case 'wind':
        return (a.current.windSpeedKmh - b.current.windSpeedKmh) * factor;
      case 'humidity':
        return (a.current.humidity - b.current.humidity) * factor;
      case 'precip': {
        const pA = a.hourly[0]?.precipProbability ?? 0;
        const pB = b.hourly[0]?.precipProbability ?? 0;
        return (pA - pB) * factor;
      }
      case 'pressure':
        return (a.current.pressureHpa - b.current.pressureHpa) * factor;
      default:
        return 0;
    }
  });
}

/**
 * Deterministic spatial atmospheric field sampler for interactive radar canvas
 * (Precipitation dBZ, Wind vectors, Thermal field, Cloud density).
 */
export function sampleAtmosphericField(
  lat: number,
  lon: number,
  timeOffsetHours: number,
  baseTempC: number,
  basePrecipMm: number,
  baseCloudPct: number
): { dbz: number; tempC: number; cloudPct: number } {
  const phase = timeOffsetHours * 0.42;
  const wave1 = Math.sin(lat * 0.95 + phase) * Math.cos(lon * 0.85 - phase * 0.7);
  const wave2 = Math.sin((lat + lon) * 1.45 - phase * 1.15) * 0.5;
  const wave3 = Math.cos((lat - lon) * 2.1 + phase * 0.55) * 0.35;
  const raw = (wave1 + wave2 + wave3 + 1.85) / 3.7; // normalized ~0..1

  const precipBoost = Math.min(basePrecipMm * 10, 26) + (baseCloudPct / 100) * 14;
  const dbz = Math.max(0, Math.min(65, raw * 48 + precipBoost - 14));
  const tempC = baseTempC + (wave1 * 3.2 - (lat - Math.round(lat)) * 0.8);
  const cloudPct = Math.max(0, Math.min(100, baseCloudPct * 0.65 + raw * 55));

  return { dbz, tempC, cloudPct };
}

const SAFE_RADAR_PATH_RE = /^\/[a-zA-Z0-9/_-]+$/;

export function isValidRadarTileSource(host: string, path: string): boolean {
  if (!SAFE_RADAR_PATH_RE.test(path) || path.includes('..')) {
    return false;
  }
  try {
    const parsed = new URL(host);
    if (parsed.protocol !== 'https:') return false;
    return (
      parsed.hostname === 'rainviewer.com' || parsed.hostname.endsWith('.rainviewer.com')
    );
  } catch {
    return false;
  }
}

export function validateStoredCities(raw: unknown): CityLocation[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((item): item is CityLocation => {
    if (!item || typeof item !== 'object') return false;
    const c = item as Record<string, unknown>;
    return (
      typeof c.id === 'string' &&
      c.id.length > 0 &&
      c.id.length <= 120 &&
      typeof c.name === 'string' &&
      c.name.trim().length > 0 &&
      c.name.length <= 100 &&
      typeof c.region === 'string' &&
      typeof c.country === 'string' &&
      typeof c.timezone === 'string' &&
      typeof c.lat === 'number' &&
      Number.isFinite(c.lat) &&
      c.lat >= -90 &&
      c.lat <= 90 &&
      typeof c.lon === 'number' &&
      Number.isFinite(c.lon) &&
      c.lon >= -180 &&
      c.lon <= 180
    );
  });
}

