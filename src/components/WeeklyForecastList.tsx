import type { DailyForecastPoint, TempUnit } from '../types/weather';
import { classifyWmoCode, computeRangeBar, formatTemp } from '../utils/weatherLogic';
import { AnimatedWeatherIcon } from './AnimatedWeatherIcon';

interface WeeklyForecastListProps {
  daily: DailyForecastPoint[];
  tempUnit: TempUnit;
}

export function WeeklyForecastList({ daily, tempUnit }: WeeklyForecastListProps) {
  const weekMin = daily.length > 0 ? Math.min(...daily.map((d) => d.minTempC)) : 0;
  const weekMax =
    daily.length > 0 ? Math.max(...daily.map((d) => d.maxTempC), weekMin + 2) : 10;

  return (
    <section
      aria-label="7-day forecast"
      className="flex flex-col rounded-xl border border-slate-800/90 bg-[#0d1320] p-5"
    >
      <div className="flex items-center justify-between pb-4 border-b border-slate-800/70">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">7-Day Outlook</h2>
          <p className="text-xs text-slate-400 mt-0.5">Daily thermal span & precipitation</p>
        </div>
        <span className="font-mono text-xs tabular-nums text-slate-500">
          {formatTemp(weekMin, tempUnit)} — {formatTemp(weekMax, tempUnit)}
        </span>
      </div>

      <ul className="mt-2 divide-y divide-slate-800/60">
        {daily.map((day) => {
          const cls = classifyWmoCode(day.weatherCode, true);
          const bar = computeRangeBar(day.minTempC, day.maxTempC, weekMin, weekMax);

          return (
            <li
              key={day.dateIso}
              className="grid grid-cols-[54px_32px_40px_1fr_34px] items-center gap-2.5 py-2.5 text-sm"
            >
              <span
                className={`font-medium ${
                  day.dayLabel === 'Today' ? 'text-white' : 'text-slate-300'
                }`}
              >
                {day.dayLabel}
              </span>

              <div className="flex justify-center">
                <AnimatedWeatherIcon kind={cls.icon} size={26} />
              </div>

              <span className="font-mono text-xs tabular-nums text-sky-400/90 text-right">
                {day.precipProbability >= 15 ? `${Math.round(day.precipProbability)}%` : ''}
              </span>

              <div className="flex items-center gap-2.5">
                <span className="font-mono text-xs tabular-nums text-slate-400 w-8 text-right shrink-0">
                  {formatTemp(day.minTempC, tempUnit)}
                </span>
                <div className="relative h-1.5 flex-1 rounded-full bg-slate-800/90 overflow-hidden">
                  <div
                    className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-sky-400 via-cyan-300 to-amber-400"
                    style={{
                      left: `${bar.leftPct.toFixed(1)}%`,
                      width: `${bar.widthPct.toFixed(1)}%`,
                    }}
                  />
                </div>
              </div>

              <span className="font-mono text-xs font-semibold tabular-nums text-slate-100 text-right">
                {formatTemp(day.maxTempC, tempUnit)}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
