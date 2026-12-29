import type {
  CityLocation,
  CityWeatherBundle,
  DailyForecastPoint,
  HourlyForecastPoint,
  RadarFrame,
  RadarTimeline,
} from '../types/weather';
import { isValidRadarTileSource } from '../utils/weatherLogic';

export const DEFAULT_CITIES: CityLocation[] = [
  {
    id: 'san-francisco-us',
    name: 'San Francisco',
    region: 'California',
    country: 'United States',
    lat: 37.7749,
    lon: -122.4194,
    timezone: 'America/Los_Angeles',
  },
  {
    id: 'tokyo-jp',
    name: 'Tokyo',
    region: 'Kanto',
    country: 'Japan',
    lat: 35.6762,
    lon: 139.6503,
    timezone: 'Asia/Tokyo',
  },
  {
    id: 'london-gb',
    name: 'London',
    region: 'Greater London',
    country: 'United Kingdom',
    lat: 51.5072,
    lon: -0.1276,
    timezone: 'Europe/London',
  },
  {
    id: 'new-york-us',
    name: 'New York',
    region: 'New York',
    country: 'United States',
    lat: 40.7128,
    lon: -74.006,
    timezone: 'America/New_York',
  },
  {
    id: 'reykjavik-is',
    name: 'Reykjavik',
    region: 'Capital Region',
    country: 'Iceland',
    lat: 64.1466,
    lon: -21.9426,
    timezone: 'Atlantic/Reykjavik',
  },
  {
    id: 'singapore-sg',
    name: 'Singapore',
    region: 'Central',
    country: 'Singapore',
    lat: 1.3521,
    lon: 103.8198,
    timezone: 'Asia/Singapore',
  },
];

export const CURATED_CITY_DIRECTORY: CityLocation[] = [
  ...DEFAULT_CITIES,
  {
    id: 'paris-fr',
    name: 'Paris',
    region: 'Ile-de-France',
    country: 'France',
    lat: 48.8566,
    lon: 2.3522,
    timezone: 'Europe/Paris',
  },
  {
    id: 'sydney-au',
    name: 'Sydney',
    region: 'New South Wales',
    country: 'Australia',
    lat: -33.8688,
    lon: 151.2093,
    timezone: 'Australia/Sydney',
  },
  {
    id: 'zurich-ch',
    name: 'Zurich',
    region: 'Zurich',
    country: 'Switzerland',
    lat: 47.3769,
    lon: 8.5417,
    timezone: 'Europe/Zurich',
  },
  {
    id: 'seoul-kr',
    name: 'Seoul',
    region: 'Seoul',
    country: 'South Korea',
    lat: 37.5665,
    lon: 126.978,
    timezone: 'Asia/Seoul',
  },
  {
    id: 'mumbai-in',
    name: 'Mumbai',
    region: 'Maharashtra',
    country: 'India',
    lat: 19.076,
    lon: 72.8777,
    timezone: 'Asia/Kolkata',
  },
  {
    id: 'toronto-ca',
    name: 'Toronto',
    region: 'Ontario',
    country: 'Canada',
    lat: 43.6532,
    lon: -79.3832,
    timezone: 'America/Toronto',
  },
  {
    id: 'cairo-eg',
    name: 'Cairo',
    region: 'Cairo',
    country: 'Egypt',
    lat: 30.0444,
    lon: 31.2357,
    timezone: 'Africa/Cairo',
  },
  {
    id: 'sao-paulo-br',
    name: 'Sao Paulo',
    region: 'Sao Paulo',
    country: 'Brazil',
    lat: -23.5505,
    lon: -46.6333,
    timezone: 'America/Sao_Paulo',
  },
  {
    id: 'anchorage-us',
    name: 'Anchorage',
    region: 'Alaska',
    country: 'United States',
    lat: 61.2181,
    lon: -149.9003,
    timezone: 'America/Anchorage',
  },
  {
    id: 'dubai-ae',
    name: 'Dubai',
    region: 'Dubai',
    country: 'United Arab Emirates',
    lat: 25.2048,
    lon: 55.2708,
    timezone: 'Asia/Dubai',
  },
  {
    id: 'berlin-de',
    name: 'Berlin',
    region: 'Berlin',
    country: 'Germany',
    lat: 52.52,
    lon: 13.405,
    timezone: 'Europe/Berlin',
  },
  {
    id: 'vancouver-ca',
    name: 'Vancouver',
    region: 'British Columbia',
    country: 'Canada',
    lat: 49.2827,
    lon: -123.1207,
    timezone: 'America/Vancouver',
  },
];

interface SeedProfile {
  tempC: number;
  humidity: number;
  windKmh: number;
  windDeg: number;
  pressure: number;
  code: number;
  precipMm: number;
  cloud: number;
  uv: number;
  visibility: number;
  isDay: boolean;
}

const CITY_PROFILES: Record<string, SeedProfile> = {
  'san-francisco-us': {
    tempC: 14.8,
    humidity: 76,
    windKmh: 24,
    windDeg: 285,
    pressure: 1018,
    code: 2,
    precipMm: 0.2,
    cloud: 48,
    uv: 4.2,
    visibility: 14.5,
    isDay: true,
  },
  'tokyo-jp': {
    tempC: 11.4,
    humidity: 58,
    windKmh: 16,
    windDeg: 35,
    pressure: 1023,
    code: 0,
    precipMm: 0,
    cloud: 12,
    uv: 2.8,
    visibility: 18.0,
    isDay: true,
  },
  'london-gb': {
    tempC: 8.6,
    humidity: 86,
    windKmh: 29,
    windDeg: 230,
    pressure: 1003,
    code: 63,
    precipMm: 3.4,
    cloud: 92,
    uv: 1.1,
    visibility: 7.4,
    isDay: false,
  },
  'new-york-us': {
    tempC: 4.2,
    humidity: 64,
    windKmh: 21,
    windDeg: 315,
    pressure: 1015,
    code: 3,
    precipMm: 0.4,
    cloud: 78,
    uv: 1.8,
    visibility: 12.0,
    isDay: false,
  },
  'reykjavik-is': {
    tempC: -1.8,
    humidity: 82,
    windKmh: 38,
    windDeg: 18,
    pressure: 994,
    code: 73,
    precipMm: 2.1,
    cloud: 88,
    uv: 0.4,
    visibility: 5.2,
    isDay: false,
  },
  'singapore-sg': {
    tempC: 29.4,
    humidity: 84,
    windKmh: 14,
    windDeg: 160,
    pressure: 1008,
    code: 95,
    precipMm: 6.8,
    cloud: 84,
    uv: 7.4,
    visibility: 9.2,
    isDay: true,
  },
};

function deriveProfileForCity(city: CityLocation): SeedProfile {
  const existing = CITY_PROFILES[city.id];
  if (existing) return existing;

  const latAbs = Math.abs(city.lat);
  const seed = Math.abs(Math.sin(city.lat * 12.9898 + city.lon * 78.233) * 43758.5453) % 1;
  const baseTemp = Math.max(-6, Math.min(34, 30 - latAbs * 0.46 + (seed - 0.5) * 6));
  const codes = [0, 2, 3, 51, 61, 71, 95];
  const code = latAbs > 58 && baseTemp < 2 ? 73 : codes[Math.floor(seed * codes.length)];

  return {
    tempC: Number(baseTemp.toFixed(1)),
    humidity: Math.round(52 + seed * 36),
    windKmh: Math.round(10 + seed * 24),
    windDeg: Math.round(seed * 355),
    pressure: Math.round(1002 + seed * 24),
    code,
    precipMm: code >= 51 ? Number((0.6 + seed * 4.5).toFixed(1)) : 0,
    cloud: code === 0 ? 14 : Math.round(45 + seed * 50),
    uv: Number(Math.max(0.5, (1 - latAbs / 90) * 8 * seed).toFixed(1)),
    visibility: code >= 61 ? 8.2 : 16.0,
    isDay: true,
  };
}

export function buildFallbackWeather(city: CityLocation): CityWeatherBundle {
  const profile = deriveProfileForCity(city);
  const now = new Date();
  const baseHour = now.getHours();

  const hourly: HourlyForecastPoint[] = Array.from({ length: 24 }, (_, idx) => {
    const dt = new Date(now.getTime() + idx * 3600 * 1000);
    const hourNum = (baseHour + idx) % 24;
    const diurnal = Math.sin(((hourNum - 9) / 24) * Math.PI * 2) * 3.4;
    const temp = Number((profile.tempC + diurnal).toFixed(1));
    const precipProb =
      profile.code >= 51
        ? Math.min(95, Math.max(20, Math.round(52 + Math.sin(idx * 0.5) * 28)))
        : Math.max(0, Math.round(12 + Math.sin(idx * 0.45) * 12));
    const precipMm = precipProb > 45 ? Number(((precipProb / 100) * 2.4).toFixed(1)) : 0;

    return {
      timeIso: dt.toISOString(),
      hourLabel: `${String(hourNum).padStart(2, '0')}:00`,
      temperatureC: temp,
      feelsLikeC: Number((temp - profile.windKmh * 0.06).toFixed(1)),
      precipProbability: precipProb,
      precipitationMm: precipMm,
      windSpeedKmh: Math.max(4, Math.round(profile.windKmh + Math.sin(idx * 0.6) * 5)),
      humidity: Math.min(98, Math.max(30, Math.round(profile.humidity + Math.cos(idx * 0.4) * 8))),
      weatherCode: idx % 5 === 0 && profile.code >= 51 ? 3 : profile.code,
      isDay: hourNum >= 6 && hourNum <= 19,
    };
  });

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const daily: DailyForecastPoint[] = Array.from({ length: 7 }, (_, idx) => {
    const dt = new Date(now.getTime() + idx * 86400 * 1000);
    const wave = Math.sin(idx * 0.9) * 2.6;
    const minT = Number((profile.tempC - 4.1 + wave).toFixed(1));
    const maxT = Number((profile.tempC + 4.4 + wave).toFixed(1));
    const dayCodes = [profile.code, 2, 3, 61, 0, 2, profile.code];
    const code = idx === 0 ? profile.code : dayCodes[idx % dayCodes.length];
    const precipProb = code >= 51 ? Math.round(55 + (idx % 3) * 14) : Math.round(8 + (idx % 3) * 8);

    return {
      dateIso: dt.toISOString().slice(0, 10),
      dayLabel: idx === 0 ? 'Today' : dayNames[dt.getDay()],
      minTempC: minT,
      maxTempC: maxT,
      precipProbability: Math.min(95, precipProb),
      precipitationSumMm: precipProb > 40 ? Number(((precipProb / 100) * 8.5).toFixed(1)) : 0,
      windSpeedMaxKmh: Math.round(profile.windKmh + 6 + (idx % 4) * 3),
      uvIndexMax: Number(Math.max(1, profile.uv + (idx % 3) * 0.6).toFixed(1)),
      weatherCode: code,
      sunriseIso: `${dt.toISOString().slice(0, 10)}T06:42`,
      sunsetIso: `${dt.toISOString().slice(0, 10)}T18:14`,
    };
  });

  const dewPoint = Number((profile.tempC - (100 - profile.humidity) / 5).toFixed(1));

  return {
    city,
    current: {
      temperatureC: profile.tempC,
      feelsLikeC: Number((profile.tempC - profile.windKmh * 0.05).toFixed(1)),
      humidity: profile.humidity,
      dewPointC: dewPoint,
      windSpeedKmh: profile.windKmh,
      windGustsKmh: Math.round(profile.windKmh * 1.45),
      windDirectionDeg: profile.windDeg,
      pressureHpa: profile.pressure,
      visibilityKm: profile.visibility,
      uvIndex: profile.uv,
      cloudCover: profile.cloud,
      precipitationMm: profile.precipMm,
      weatherCode: profile.code,
      isDay: profile.isDay,
      observedAt: now.toISOString(),
    },
    hourly,
    daily,
    source: 'fallback',
    fetchedAt: Date.now(),
  };
}

export async function fetchCityWeather(city: CityLocation): Promise<CityWeatherBundle> {
  const params = new URLSearchParams({
    latitude: String(city.lat),
    longitude: String(city.lon),
    timezone: 'auto',
    forecast_days: '7',
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'is_day',
      'precipitation',
      'weather_code',
      'cloud_cover',
      'pressure_msl',
      'wind_speed_10m',
      'wind_direction_10m',
      'wind_gusts_10m',
    ].join(','),
    hourly: [
      'temperature_2m',
      'apparent_temperature',
      'relative_humidity_2m',
      'dew_point_2m',
      'precipitation_probability',
      'precipitation',
      'weather_code',
      'visibility',
      'wind_speed_10m',
      'uv_index',
      'is_day',
    ].join(','),
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'sunrise',
      'sunset',
      'uv_index_max',
      'precipitation_sum',
      'precipitation_probability_max',
      'wind_speed_10m_max',
    ].join(','),
  });

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6500);

  try {
    const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`, {
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`Open-Meteo HTTP ${res.status}`);
    }
    const data = await res.json();
    const currentTimeStr: string = data.current?.time ?? '';
    const hourlyTimes: string[] = data.hourly?.time ?? [];
    let startIndex = hourlyTimes.findIndex((t) => t >= currentTimeStr);
    if (startIndex < 0) startIndex = 0;

    const hourly: HourlyForecastPoint[] = [];
    for (let i = startIndex; i < Math.min(startIndex + 24, hourlyTimes.length); i++) {
      const iso = hourlyTimes[i];
      hourly.push({
        timeIso: iso,
        hourLabel: iso.slice(11, 16),
        temperatureC: Number(data.hourly.temperature_2m?.[i] ?? 0),
        feelsLikeC: Number(data.hourly.apparent_temperature?.[i] ?? 0),
        precipProbability: Number(data.hourly.precipitation_probability?.[i] ?? 0),
        precipitationMm: Number(data.hourly.precipitation?.[i] ?? 0),
        windSpeedKmh: Number(data.hourly.wind_speed_10m?.[i] ?? 0),
        humidity: Number(data.hourly.relative_humidity_2m?.[i] ?? 0),
        weatherCode: Number(data.hourly.weather_code?.[i] ?? 0),
        isDay: Boolean(data.hourly.is_day?.[i] ?? 1),
      });
    }

    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const dailyTimes: string[] = data.daily?.time ?? [];
    const daily: DailyForecastPoint[] = dailyTimes.slice(0, 7).map((dateStr, idx) => {
      const parsed = new Date(`${dateStr}T12:00:00Z`);
      return {
        dateIso: dateStr,
        dayLabel: idx === 0 ? 'Today' : dayNames[parsed.getUTCDay()],
        minTempC: Number(data.daily.temperature_2m_min?.[idx] ?? 0),
        maxTempC: Number(data.daily.temperature_2m_max?.[idx] ?? 0),
        precipProbability: Number(data.daily.precipitation_probability_max?.[idx] ?? 0),
        precipitationSumMm: Number(data.daily.precipitation_sum?.[idx] ?? 0),
        windSpeedMaxKmh: Number(data.daily.wind_speed_10m_max?.[idx] ?? 0),
        uvIndexMax: Number(data.daily.uv_index_max?.[idx] ?? 0),
        weatherCode: Number(data.daily.weather_code?.[idx] ?? 0),
        sunriseIso: String(data.daily.sunrise?.[idx] ?? ''),
        sunsetIso: String(data.daily.sunset?.[idx] ?? ''),
      };
    });

    const visMeters = Number(data.hourly?.visibility?.[startIndex] ?? 14000);
    const uvVal = Number(data.hourly?.uv_index?.[startIndex] ?? daily[0]?.uvIndexMax ?? 0);
    const dewPt = Number(
      data.hourly?.dew_point_2m?.[startIndex] ??
        (Number(data.current.temperature_2m) - (100 - Number(data.current.relative_humidity_2m)) / 5)
    );

    const updatedCity: CityLocation = {
      ...city,
      timezone: data.timezone || city.timezone,
    };

    return {
      city: updatedCity,
      current: {
        temperatureC: Number(data.current.temperature_2m),
        feelsLikeC: Number(data.current.apparent_temperature),
        humidity: Number(data.current.relative_humidity_2m),
        dewPointC: Number(dewPt.toFixed(1)),
        windSpeedKmh: Number(data.current.wind_speed_10m),
        windGustsKmh: Number(data.current.wind_gusts_10m ?? data.current.wind_speed_10m),
        windDirectionDeg: Number(data.current.wind_direction_10m),
        pressureHpa: Math.round(Number(data.current.pressure_msl)),
        visibilityKm: Number((visMeters / 1000).toFixed(1)),
        uvIndex: Number(uvVal.toFixed(1)),
        cloudCover: Number(data.current.cloud_cover),
        precipitationMm: Number(data.current.precipitation),
        weatherCode: Number(data.current.weather_code),
        isDay: Boolean(data.current.is_day),
        observedAt: currentTimeStr || new Date().toISOString(),
      },
      hourly,
      daily,
      source: 'live',
      fetchedAt: Date.now(),
    };
  } catch {
    return buildFallbackWeather(city);
  } finally {
    clearTimeout(timeout);
  }
}

export async function searchCities(query: string): Promise<CityLocation[]> {
  const trimmed = query.trim();
  if (!trimmed) return CURATED_CITY_DIRECTORY.slice(0, 10);

  const localMatches = CURATED_CITY_DIRECTORY.filter(
    (c) =>
      c.name.toLowerCase().includes(trimmed.toLowerCase()) ||
      c.country.toLowerCase().includes(trimmed.toLowerCase()) ||
      c.region.toLowerCase().includes(trimmed.toLowerCase())
  );

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4500);

  try {
    const res = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmed)}&count=8&language=en&format=json`,
      { signal: controller.signal }
    );
    if (!res.ok) throw new Error(`Geocoding HTTP ${res.status}`);
    const data = await res.json();
    const results: CityLocation[] = (data.results ?? []).map(
      (r: {
        id: number;
        name: string;
        admin1?: string;
        country?: string;
        country_code?: string;
        latitude: number;
        longitude: number;
        timezone?: string;
      }) => ({
        id: `${r.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${(r.country_code ?? 'xx').toLowerCase()}-${r.id}`,
        name: r.name,
        region: r.admin1 ?? '',
        country: r.country ?? '',
        lat: r.latitude,
        lon: r.longitude,
        timezone: r.timezone ?? 'UTC',
      })
    );
    return results.length > 0 ? results : localMatches;
  } catch {
    return localMatches;
  } finally {
    clearTimeout(timeout);
  }
}

export function buildFallbackRadarTimeline(): RadarTimeline {
  const nowSec = Math.floor(Date.now() / 1000);
  const rounded = nowSec - (nowSec % 600);
  const frames: RadarFrame[] = Array.from({ length: 12 }, (_, idx) => {
    const offsetSteps = idx - 8; // -80m .. +30m
    return {
      time: rounded + offsetSteps * 600,
      path: null,
      isForecast: offsetSteps > 0,
    };
  });
  return {
    host: '',
    frames,
    hasLiveTiles: false,
  };
}

export async function fetchRadarTimeline(): Promise<RadarTimeline> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch('https://api.rainviewer.com/public/weather-maps.json', {
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`RainViewer HTTP ${res.status}`);
    const data = await res.json();
    const host =
      typeof data.host === 'string' ? data.host : 'https://tilecache.rainviewer.com';
    const past: RadarFrame[] = (data.radar?.past ?? [])
      .slice(-9)
      .filter(
        (f: { time: unknown; path: unknown }) =>
          typeof f.time === 'number' &&
          typeof f.path === 'string' &&
          isValidRadarTileSource(host, f.path)
      )
      .map((f: { time: number; path: string }) => ({
        time: f.time,
        path: f.path,
        isForecast: false,
      }));
    const nowcast: RadarFrame[] = (data.radar?.nowcast ?? [])
      .slice(0, 3)
      .filter(
        (f: { time: unknown; path: unknown }) =>
          typeof f.time === 'number' &&
          typeof f.path === 'string' &&
          isValidRadarTileSource(host, f.path)
      )
      .map((f: { time: number; path: string }) => ({
        time: f.time,
        path: f.path,
        isForecast: true,
      }));
    const frames = [...past, ...nowcast];
    if (frames.length === 0) return buildFallbackRadarTimeline();
    return {
      host,
      frames,
      hasLiveTiles: true,
    };
  } catch {
    return buildFallbackRadarTimeline();
  } finally {
    clearTimeout(timeout);
  }
}
