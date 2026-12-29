import { Navigation } from 'lucide-react';
import type { CityWeatherBundle, SpeedUnit, TempUnit } from '../types/weather';
import {
  classifyPressure,
  classifyUvIndex,
  classifyWmoCode,
  degreesToCompass,
  formatCityLocalTime,
  formatSpeed,
  formatTemp,
  formatTimeShort,
  formatVisibility,
} from '../utils/weatherLogic';
import { AnimatedWeatherIcon } from './AnimatedWeatherIcon';

interface CurrentWeatherHeroProps {
  bundle: CityWeatherBundle;
  tempUnit: TempUnit;
  speedUnit: SpeedUnit;
  now: Date;
}

export function CurrentWeatherHero({
  bundle,
  tempUnit,
  speedUnit,
  now,
}: CurrentWeatherHeroProps) {
  const { city, current, daily } = bundle;
  const classification = classifyWmoCode(current.weatherCode, current.isDay);
  const uv = classifyUvIndex(current.uvIndex);
  const pressureNote = classifyPressure(current.pressureHpa);
  const localTime = formatCityLocalTime(city.timezone, now);
  const today = daily[0];

  return (
    <section
      aria-label={`Current weather in ${city.name}`}
      className="flex flex-col justify-between rounded-xl border border-slate-800/90 bg-[#0d1320] p-6 lg:h-full"
    >
      {/* Top Location Header */}
      <div>
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white [text-wrap:balance]">
              {city.name}
            </h1>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400">
              <span>
                {city.region ? `${city.region}, ${city.country}` : city.country}
              </span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span className="font-mono tabular-nums text-slate-300">
                Local {localTime}
              </span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span>{bundle.source === 'live' ? 'Live feed' : 'Station model'}</span>
            </p>
          </div>
          <AnimatedWeatherIcon
            kind={classification.icon}
            size={68}
            label={classification.label}
          />
        </div>

        {/* Primary Temperature & Condition */}
        <div className="mt-6 flex items-end justify-between gap-4 border-b border-slate-800/80 pb-6">
          <div>
            <div
              data-testid="hero-temperature"
              className="font-mono text-6xl font-semibold tracking-tight tabular-nums text-white leading-none"
            >
              {formatTemp(current.temperatureC, tempUnit)}
            </div>
            <div className="mt-2.5 text-base font-medium text-slate-200">
              {classification.label}
            </div>
          </div>

          <div className="text-right text-xs text-slate-400 space-y-1">
            <div>
              Feels like{' '}
              <span className="font-mono tabular-nums font-medium text-slate-200">
                {formatTemp(current.feelsLikeC, tempUnit, true)}
              </span>
            </div>
            {today && (
              <div className="font-mono tabular-nums text-slate-300">
                H {formatTemp(today.maxTempC, tempUnit)} · L {formatTemp(today.minTempC, tempUnit)}
              </div>
            )}
            <div>
              Cloud cover{' '}
              <span className="font-mono tabular-nums text-slate-200">
                {Math.round(current.cloudCover)}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 6-Metric Hairline Atmospheric Telemetry Strip */}
      <dl className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-x-5 gap-y-4">
        <div>
          <dt className="text-xs text-slate-400">Wind</dt>
          <dd className="mt-1 flex items-center gap-1.5 font-mono text-base font-semibold tabular-nums text-slate-100">
            <Navigation
              className="h-3.5 w-3.5 text-sky-400 shrink-0 transition-transform duration-300"
              style={{ transform: `rotate(${current.windDirectionDeg + 180}deg)` }}
              aria-hidden="true"
            />
            <span>{formatSpeed(current.windSpeedKmh, speedUnit)}</span>
          </dd>
          <dd className="mt-0.5 text-xs text-slate-500 font-mono tabular-nums whitespace-nowrap">
            {degreesToCompass(current.windDirectionDeg)} · Gust{' '}
            {formatSpeed(current.windGustsKmh, speedUnit)}
          </dd>
        </div>

        <div>
          <dt className="text-xs text-slate-400">Humidity</dt>
          <dd className="mt-1 font-mono text-base font-semibold tabular-nums text-slate-100">
            {Math.round(current.humidity)}%
          </dd>
          <dd className="mt-0.5 text-xs text-slate-500 font-mono tabular-nums">
            Dew pt {formatTemp(current.dewPointC, tempUnit, true)}
          </dd>
        </div>

        <div>
          <dt className="text-xs text-slate-400">Pressure</dt>
          <dd className="mt-1 font-mono text-base font-semibold tabular-nums text-slate-100">
            {current.pressureHpa} <span className="text-xs font-normal text-slate-400">hPa</span>
          </dd>
          <dd className="mt-0.5 text-xs text-slate-500">{pressureNote}</dd>
        </div>

        <div>
          <dt className="text-xs text-slate-400">UV Index</dt>
          <dd className="mt-1 flex items-baseline gap-2 font-mono text-base font-semibold tabular-nums text-slate-100">
            <span>{current.uvIndex.toFixed(1)}</span>
            <span className={`font-sans text-xs font-medium ${uv.colorClass}`}>{uv.label}</span>
          </dd>
          <dd className="mt-0.5 text-xs text-slate-500 font-mono tabular-nums">
            Peak {today ? today.uvIndexMax.toFixed(1) : current.uvIndex.toFixed(1)}
          </dd>
        </div>

        <div>
          <dt className="text-xs text-slate-400">Visibility</dt>
          <dd className="mt-1 font-mono text-base font-semibold tabular-nums text-slate-100">
            {formatVisibility(current.visibilityKm, speedUnit)}
          </dd>
          <dd className="mt-0.5 text-xs text-slate-500">
            {current.visibilityKm >= 10 ? 'Clear horizon' : 'Reduced range'}
          </dd>
        </div>

        <div>
          <dt className="text-xs text-slate-400">Daylight</dt>
          <dd className="mt-1 font-mono text-base font-semibold tabular-nums text-slate-100">
            {today ? formatTimeShort(today.sunriseIso) : '06:30'}
          </dd>
          <dd className="mt-0.5 text-xs text-slate-500 font-mono tabular-nums">
            Sunset {today ? formatTimeShort(today.sunsetIso) : '18:15'}
          </dd>
        </div>
      </dl>
    </section>
  );
}
