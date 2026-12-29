export type TempUnit = 'C' | 'F';
export type SpeedUnit = 'kmh' | 'mph';
export type DashboardTab = 'overview' | 'radar' | 'compare';
export type RadarLayerType = 'precipitation' | 'wind' | 'thermal' | 'clouds';

export type WeatherIconKind =
  | 'clear-day'
  | 'clear-night'
  | 'partly-cloudy-day'
  | 'partly-cloudy-night'
  | 'cloudy'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'storm'
  | 'snow'
  | 'wind';

export type AmbientTone = 'clear-day' | 'clear-night' | 'cloudy' | 'rain' | 'storm' | 'snow' | 'fog';

export interface CityLocation {
  id: string;
  name: string;
  region: string;
  country: string;
  lat: number;
  lon: number;
  timezone: string;
}

export interface CurrentWeather {
  temperatureC: number;
  feelsLikeC: number;
  humidity: number; // %
  dewPointC: number;
  windSpeedKmh: number;
  windGustsKmh: number;
  windDirectionDeg: number;
  pressureHpa: number;
  visibilityKm: number;
  uvIndex: number;
  cloudCover: number; // %
  precipitationMm: number;
  weatherCode: number;
  isDay: boolean;
  observedAt: string; // ISO string
}

export interface HourlyForecastPoint {
  timeIso: string;
  hourLabel: string;
  temperatureC: number;
  feelsLikeC: number;
  precipProbability: number; // 0-100
  precipitationMm: number;
  windSpeedKmh: number;
  humidity: number;
  weatherCode: number;
  isDay: boolean;
}

export interface DailyForecastPoint {
  dateIso: string;
  dayLabel: string;
  minTempC: number;
  maxTempC: number;
  precipProbability: number;
  precipitationSumMm: number;
  windSpeedMaxKmh: number;
  uvIndexMax: number;
  weatherCode: number;
  sunriseIso: string;
  sunsetIso: string;
}

export interface CityWeatherBundle {
  city: CityLocation;
  current: CurrentWeather;
  hourly: HourlyForecastPoint[];
  daily: DailyForecastPoint[];
  source: 'live' | 'fallback';
  fetchedAt: number;
}

export interface RadarFrame {
  time: number; // unix seconds
  path: string | null; // RainViewer tile path or null for synthetic forecast frame
  isForecast: boolean;
}

export interface RadarTimeline {
  host: string;
  frames: RadarFrame[];
  hasLiveTiles: boolean;
}

export interface WeatherClassification {
  label: string;
  shortLabel: string;
  icon: WeatherIconKind;
  tone: AmbientTone;
  precipitationLevel: 'none' | 'light' | 'moderate' | 'heavy';
}

export type CompareSortKey = 'name' | 'temp' | 'wind' | 'humidity' | 'precip' | 'pressure';
