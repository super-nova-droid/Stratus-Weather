import { useMemo, useState } from 'react';
import { ArrowUpDown } from 'lucide-react';
import type {
  CityWeatherBundle,
  CompareSortKey,
  SpeedUnit,
  TempUnit,
} from '../types/weather';
import {
  classifyWmoCode,
  convertTemp,
  degreesToCompass,
  formatCityLocalTime,
  formatSpeed,
  formatTemp,
  sortCityWeatherBundles,
} from '../utils/weatherLogic';
import { AnimatedWeatherIcon } from './AnimatedWeatherIcon';

interface CityCompareViewProps {
  bundles: CityWeatherBundle[];
  activeCityId: string;
  onSelectCity: (cityId: string) => void;
  tempUnit: TempUnit;
  speedUnit: SpeedUnit;
  now: Date;
}

const SERIES_COLORS = ['#38BDF8', '#F59E0B', '#34D399', '#A78BFA', '#FB7185', '#2DD4BF'];

export function CityCompareView({
  bundles,
  activeCityId,
  onSelectCity,
  tempUnit,
  speedUnit,
  now,
}: CityCompareViewProps) {
  const [sortKey, setSortKey] = useState<CompareSortKey>('temp');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const sorted = useMemo(
    () => sortCityWeatherBundles(bundles, sortKey, sortDir),
    [bundles, sortKey, sortDir]
  );

  const handleSort = (key: CompareSortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'name' ? 'asc' : 'desc');
    }
  };

  // Synchronized multi-city 18-hour comparison SVG paths
  const chartData = useMemo(() => {
    const width = 920;
    const height = 210;
    const padX = 34;
    const padTop = 20;
    const padBottom = 26;
    const sampleCount = 18;

    const allTemps = bundles.flatMap((b) =>
      b.hourly.slice(0, sampleCount).map((h) => convertTemp(h.temperatureC, tempUnit))
    );
    const minT = allTemps.length > 0 ? Math.min(...allTemps) - 1 : 0;
    const maxT = allTemps.length > 0 ? Math.max(...allTemps) + 1 : 10;
    const span = Math.max(maxT - minT, 2);

    const lines = bundles.slice(0, 6).map((bundle, idx) => {
      const pts = bundle.hourly.slice(0, sampleCount);
      const path = pts
        .map((pt, i) => {
          const x =
            pts.length > 1
              ? padX + (i / (pts.length - 1)) * (width - padX * 2)
              : width / 2;
          const val = convertTemp(pt.temperatureC, tempUnit);
          const y = padTop + (1 - (val - minT) / span) * (height - padTop - padBottom);
          return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
        })
        .join(' ');
      return {
        cityId: bundle.city.id,
        name: bundle.city.name,
        color: SERIES_COLORS[idx % SERIES_COLORS.length],
        path,
      };
    });

    const ticks = [0, 0.5, 1].map((r) => ({
      y: padTop + r * (height - padTop - padBottom),
      label: `${Math.round(maxT - r * span)}°${tempUnit}`,
    }));

    return { width, height, padX, padBottom, lines, ticks };
  }, [bundles, tempUnit]);

  const columns: { key: CompareSortKey; label: string; align: 'left' | 'right' }[] = [
    { key: 'name', label: 'City', align: 'left' },
    { key: 'temp', label: 'Temp', align: 'right' },
    { key: 'wind', label: 'Wind', align: 'right' },
    { key: 'humidity', label: 'Humidity', align: 'right' },
    { key: 'precip', label: 'Precip', align: 'right' },
    { key: 'pressure', label: 'Pressure', align: 'right' },
  ];

  return (
    <div className="space-y-5">
      {/* Multi-City Temperature Comparison Curve */}
      <section
        aria-label="Multi-city temperature comparison chart"
        className="rounded-xl border border-slate-800/90 bg-[#0d1320] p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800/70">
          <div>
            <h1 className="text-base font-semibold text-white">Multi-City Atmospheric Comparison</h1>
            <p className="text-xs text-slate-400 mt-0.5">
              18-hour forward temperature curves across tracked stations
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
            {chartData.lines.map((line) => (
              <button
                key={line.cityId}
                type="button"
                onClick={() => onSelectCity(line.cityId)}
                className="flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors whitespace-nowrap"
              >
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: line.color }}
                />
                <span>{line.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 overflow-hidden">
          <svg
            viewBox={`0 0 ${chartData.width} ${chartData.height}`}
            className="h-[210px] w-full"
            role="img"
            aria-label="Multi-city temperature comparison line graph"
          >
            {chartData.ticks.map((t) => (
              <g key={t.label}>
                <line
                  x1={chartData.padX}
                  y1={t.y}
                  x2={chartData.width - chartData.padX}
                  y2={t.y}
                  stroke="#1e293b"
                  strokeDasharray="3 4"
                />
                <text
                  x={4}
                  y={t.y + 4}
                  className="fill-slate-500 font-mono text-[10px]"
                >
                  {t.label}
                </text>
              </g>
            ))}

            {chartData.lines.map((line) => (
              <path
                key={line.cityId}
                d={line.path}
                fill="none"
                stroke={line.color}
                strokeWidth={line.cityId === activeCityId ? 2.6 : 1.7}
                strokeOpacity={line.cityId === activeCityId ? 1 : 0.72}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}

            {[0, 6, 12, 17].map((hr) => {
              const x = chartData.padX + (hr / 17) * (chartData.width - chartData.padX * 2);
              return (
                <text
                  key={hr}
                  x={x}
                  y={chartData.height - 6}
                  textAnchor="middle"
                  className="fill-slate-500 font-mono text-[10px]"
                >
                  {hr === 0 ? 'Now' : `+${hr}h`}
                </text>
              );
            })}
          </svg>
        </div>
      </section>

      {/* High-Density Sortable Telemetry Matrix */}
      <section
        aria-label="Station comparison table"
        className="overflow-hidden rounded-xl border border-slate-800/90 bg-[#0d1320]"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800/80 bg-[#0b101b] text-xs text-slate-400">
                {columns.map((col) => (
                  <th
                    key={col.key}
                    scope="col"
                    className={`px-4 py-3 font-medium whitespace-nowrap ${
                      col.align === 'right' ? 'text-right' : 'text-left'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSort(col.key)}
                      className={`inline-flex items-center gap-1.5 hover:text-slate-100 transition-colors ${
                        sortKey === col.key ? 'text-sky-300' : 'text-slate-400'
                      }`}
                    >
                      <span>{col.label}</span>
                      <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </th>
                ))}
                <th scope="col" className="px-4 py-3 font-medium text-right whitespace-nowrap">
                  Condition
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-sm">
              {sorted.map((bundle) => {
                const cls = classifyWmoCode(bundle.current.weatherCode, bundle.current.isDay);
                const isSelected = bundle.city.id === activeCityId;
                const precipProb = bundle.hourly[0]?.precipProbability ?? 0;

                return (
                  <tr
                    key={bundle.city.id}
                    className={`transition-colors ${
                      isSelected ? 'bg-sky-500/8' : 'hover:bg-[#11192b]'
                    }`}
                  >
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => onSelectCity(bundle.city.id)}
                        className="text-left group focus-visible:outline-2 focus-visible:outline-sky-400 rounded"
                      >
                        <div className="font-semibold text-slate-100 group-hover:text-sky-300 transition-colors">
                          {bundle.city.name}
                        </div>
                        <div className="text-xs text-slate-500 font-mono tabular-nums">
                          {bundle.city.country} · {formatCityLocalTime(bundle.city.timezone, now)}
                        </div>
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-white whitespace-nowrap">
                      {formatTemp(bundle.current.temperatureC, tempUnit, true)}
                      <div className="text-[11px] font-normal text-slate-500">
                        Feels {formatTemp(bundle.current.feelsLikeC, tempUnit)}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-200 whitespace-nowrap">
                      {formatSpeed(bundle.current.windSpeedKmh, speedUnit)}
                      <div className="text-[11px] text-slate-500">
                        {degreesToCompass(bundle.current.windDirectionDeg)}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-200 whitespace-nowrap">
                      {Math.round(bundle.current.humidity)}%
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-sky-300 whitespace-nowrap">
                      {Math.round(precipProb)}%
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-300 whitespace-nowrap">
                      {bundle.current.pressureHpa} hPa
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-2 text-xs text-slate-300">
                        <span>{cls.shortLabel}</span>
                        <AnimatedWeatherIcon kind={cls.icon} size={24} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
