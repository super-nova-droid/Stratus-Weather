import { useMemo, useState } from 'react';
import type { HourlyForecastPoint, SpeedUnit, TempUnit } from '../types/weather';
import {
  classifyWmoCode,
  convertTemp,
  formatSpeed,
  formatTemp,
} from '../utils/weatherLogic';
import { AnimatedWeatherIcon } from './AnimatedWeatherIcon';

interface HourlyForecastChartProps {
  hourly: HourlyForecastPoint[];
  tempUnit: TempUnit;
  speedUnit: SpeedUnit;
}

export function HourlyForecastChart({
  hourly,
  tempUnit,
  speedUnit,
}: HourlyForecastChartProps) {
  const points = useMemo(() => hourly.slice(0, 24), [hourly]);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  const safeIndex = Math.min(selectedIndex, Math.max(0, points.length - 1));
  const activePoint = points[safeIndex];

  const chartMetrics = useMemo(() => {
    const width = 760;
    const height = 164;
    const padX = 24;
    const padTop = 22;
    const padBottom = 26;

    const temps = points.map((p) => convertTemp(p.temperatureC, tempUnit));
    const rawMin = temps.length > 0 ? Math.min(...temps) : 0;
    const rawMax = temps.length > 0 ? Math.max(...temps) : 10;
    const minT = rawMin - 1;
    const maxT = Math.max(rawMax + 1, minT + 4);
    const span = Math.max(maxT - minT, 2);

    const coords = points.map((p, idx) => {
      const x =
        points.length > 1
          ? padX + (idx / (points.length - 1)) * (width - padX * 2)
          : width / 2;
      const val = convertTemp(p.temperatureC, tempUnit);
      const y = padTop + (1 - (val - minT) / span) * (height - padTop - padBottom);
      const precipH = (p.precipProbability / 100) * 38;
      return { x, y, precipH, point: p, idx };
    });

    const linePath = coords
      .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
      .join(' ');

    const areaPath =
      coords.length > 1
        ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(height - padBottom).toFixed(
            1
          )} L ${coords[0].x.toFixed(1)} ${(height - padBottom).toFixed(1)} Z`
        : '';

    return { width, height, padBottom, coords, linePath, areaPath };
  }, [points, tempUnit]);

  const activeCoord = chartMetrics.coords[safeIndex];

  return (
    <section
      aria-label="24-hour forecast"
      className="flex flex-col rounded-xl border border-slate-800/90 bg-[#0d1320] p-5"
    >
      {/* Header + Live Crosshair Readout */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800/70">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">24-Hour Trajectory</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Temperature curve & precipitation probability
          </p>
        </div>

        {activePoint && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
            <span className="font-mono tabular-nums font-semibold text-white">
              {activePoint.hourLabel}
            </span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span className="font-mono tabular-nums text-sky-300 font-semibold">
              {formatTemp(activePoint.temperatureC, tempUnit, true)}
            </span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span className="font-mono tabular-nums text-slate-300">
              Rain {Math.round(activePoint.precipProbability)}%
            </span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span className="font-mono tabular-nums text-slate-400">
              Wind {formatSpeed(activePoint.windSpeedKmh, speedUnit)}
            </span>
          </div>
        )}
      </div>

      {/* Interactive Dual-Channel SVG Curve */}
      <div className="mt-4 w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${chartMetrics.width} ${chartMetrics.height}`}
          className="h-[168px] w-full select-none"
          role="img"
          aria-label="24-hour temperature and precipitation probability chart"
        >
          <defs>
            <linearGradient id="hourly-temp-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Horizontal baseline grid */}
          {[0.25, 0.55, 0.85].map((ratio) => {
            const y = 18 + ratio * (chartMetrics.height - 44);
            return (
              <line
                key={ratio}
                x1="20"
                y1={y}
                x2={chartMetrics.width - 20}
                y2={y}
                stroke="#1e293b"
                strokeDasharray="3 4"
                strokeWidth="1"
              />
            );
          })}

          {/* Precipitation probability bars */}
          {chartMetrics.coords.map((c) =>
            c.precipH > 1 ? (
              <rect
                key={`precip-${c.idx}`}
                x={c.x - 5}
                y={chartMetrics.height - chartMetrics.padBottom - c.precipH}
                width="10"
                height={c.precipH}
                rx="2"
                fill={c.idx === safeIndex ? 'rgba(56, 189, 248, 0.5)' : 'rgba(56, 189, 248, 0.18)'}
              />
            ) : null
          )}

          {/* Area & Line */}
          {chartMetrics.areaPath && (
            <path d={chartMetrics.areaPath} fill="url(#hourly-temp-fill)" />
          )}
          {chartMetrics.linePath && (
            <path
              d={chartMetrics.linePath}
              fill="none"
              stroke="#38BDF8"
              strokeWidth="2.2"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          )}

          {/* Active Hairline Crosshair */}
          {activeCoord && (
            <g>
              <line
                x1={activeCoord.x}
                y1="14"
                x2={activeCoord.x}
                y2={chartMetrics.height - chartMetrics.padBottom}
                stroke="#7dd3fc"
                strokeOpacity="0.45"
                strokeWidth="1"
              />
              <circle
                cx={activeCoord.x}
                cy={activeCoord.y}
                r="4.5"
                fill="#090d16"
                stroke="#38BDF8"
                strokeWidth="2.2"
              />
            </g>
          )}

          {/* X-axis tick labels every 3 hours */}
          {chartMetrics.coords
            .filter((_, idx) => idx % 3 === 0)
            .map((c) => (
              <text
                key={`label-${c.idx}`}
                x={c.x}
                y={chartMetrics.height - 7}
                textAnchor="middle"
                className="fill-slate-500 font-mono text-[10px]"
              >
                {c.idx === 0 ? 'Now' : c.point.hourLabel}
              </text>
            ))}

          {/* Interactive Hit Targets */}
          {chartMetrics.coords.map((c) => (
            <rect
              key={`hit-${c.idx}`}
              x={c.x - 16}
              y="0"
              width="32"
              height={chartMetrics.height}
              fill="transparent"
              className="cursor-crosshair"
              onMouseEnter={() => setSelectedIndex(c.idx)}
              onClick={() => setSelectedIndex(c.idx)}
            />
          ))}
        </svg>
      </div>

      {/* Compact Interactive Hourly Strip */}
      <div className="mt-3 grid grid-cols-6 sm:grid-cols-8 gap-1.5 pt-3 border-t border-slate-800/70">
        {points.slice(0, 8).map((pt, idx) => {
          const cls = classifyWmoCode(pt.weatherCode, pt.isDay);
          const isSelected = idx === safeIndex;
          return (
            <button
              key={pt.timeIso}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className={`flex flex-col items-center gap-1 rounded-lg py-2 px-1 text-center transition-colors ${
                isSelected
                  ? 'bg-sky-500/15 text-white'
                  : 'text-slate-300 hover:bg-slate-800/60'
              }`}
            >
              <span className="font-mono text-[11px] tabular-nums text-slate-400">
                {idx === 0 ? 'Now' : pt.hourLabel.slice(0, 2)}
              </span>
              <AnimatedWeatherIcon kind={cls.icon} size={24} />
              <span className="font-mono text-xs font-semibold tabular-nums">
                {formatTemp(pt.temperatureC, tempUnit)}
              </span>
              <span className="font-mono text-[10px] tabular-nums text-sky-400/90 h-3">
                {pt.precipProbability >= 15 ? `${Math.round(pt.precipProbability)}%` : ''}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
