import { X } from 'lucide-react';
import type { CityLocation, CityWeatherBundle, TempUnit } from '../types/weather';
import { classifyWmoCode, formatCityLocalTime, formatTemp } from '../utils/weatherLogic';
import { AnimatedWeatherIcon } from './AnimatedWeatherIcon';

interface CitySidebarProps {
  cities: CityLocation[];
  weatherById: Record<string, CityWeatherBundle>;
  activeCityId: string;
  onSelectCity: (cityId: string) => void;
  onRemoveCity: (cityId: string) => void;
  tempUnit: TempUnit;
  now: Date;
}

export function CitySidebar({
  cities,
  weatherById,
  activeCityId,
  onSelectCity,
  onRemoveCity,
  tempUnit,
  now,
}: CitySidebarProps) {
  return (
    <aside
      aria-label="Tracked cities"
      className="w-full lg:w-[272px] lg:shrink-0 border-b lg:border-b-0 lg:border-r border-slate-800/80 bg-[#0b101b]/70"
    >
      {/* Mobile Horizontal Quick-Switch Strip */}
      <div className="flex lg:hidden items-center gap-2 overflow-x-auto px-4 py-3">
        {cities.map((city) => {
          const bundle = weatherById[city.id];
          const isActive = city.id === activeCityId;
          const classification = bundle
            ? classifyWmoCode(bundle.current.weatherCode, bundle.current.isDay)
            : null;
          return (
            <button
              key={city.id}
              type="button"
              onClick={() => onSelectCity(city.id)}
              aria-current={isActive ? 'location' : undefined}
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-left whitespace-nowrap shrink-0 transition-colors ${
                isActive
                  ? 'border-sky-500/70 bg-sky-500/12 text-slate-50'
                  : 'border-slate-800 bg-[#0d1320] text-slate-300 hover:border-slate-700'
              }`}
            >
              {classification && <AnimatedWeatherIcon kind={classification.icon} size={22} />}
              <span className="text-xs font-medium">{city.name}</span>
              <span className="font-mono text-xs tabular-nums text-slate-300">
                {bundle ? formatTemp(bundle.current.temperatureC, tempUnit) : '--'}
              </span>
            </button>
          );
        })}
      </div>

      {/* Desktop Vertical Rail */}
      <div className="hidden lg:flex lg:flex-col h-full">
        <div className="flex items-center justify-between px-4 pt-4 pb-3 border-b border-slate-800/70">
          <h2 className="text-xs font-semibold text-slate-400">Tracked Cities</h2>
          <span className="font-mono text-xs tabular-nums text-slate-500">
            {cities.length} {cities.length === 1 ? 'station' : 'stations'}
          </span>
        </div>

        <ul className="flex-1 overflow-y-auto divide-y divide-slate-800/60" data-testid="city-list">
          {cities.map((city) => {
            const bundle = weatherById[city.id];
            const isActive = city.id === activeCityId;
            const classification = bundle
              ? classifyWmoCode(bundle.current.weatherCode, bundle.current.isDay)
              : null;
            const localTime = formatCityLocalTime(bundle?.city.timezone ?? city.timezone, now);

            return (
              <li key={city.id} className="group relative">
                <button
                  type="button"
                  onClick={() => onSelectCity(city.id)}
                  aria-current={isActive ? 'location' : undefined}
                  className={`flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-sky-400 ${
                    isActive
                      ? 'bg-[#121a2b] text-slate-50'
                      : 'text-slate-300 hover:bg-[#0f1625]'
                  }`}
                >
                  <div className="min-w-0 flex-1 pr-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`truncate text-sm font-semibold ${
                          isActive ? 'text-white' : 'text-slate-200'
                        }`}
                      >
                        {city.name}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-400 truncate">
                      <span className="font-mono tabular-nums">{localTime}</span>
                      <span aria-hidden="true" className="text-slate-600">
                        ·
                      </span>
                      <span className="truncate">
                        {classification ? classification.shortLabel : 'Loading'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    {classification ? (
                      <AnimatedWeatherIcon kind={classification.icon} size={30} />
                    ) : (
                      <div className="h-7 w-7 rounded-full bg-slate-800/70 animate-pulse" />
                    )}
                    <div className="text-right min-w-[40px]">
                      <div className="font-mono text-lg font-semibold tabular-nums text-slate-100 leading-none">
                        {bundle ? formatTemp(bundle.current.temperatureC, tempUnit) : '--'}
                      </div>
                      {bundle?.daily[0] && (
                        <div className="mt-1 font-mono text-[11px] tabular-nums text-slate-500">
                          {formatTemp(bundle.daily[0].minTempC, tempUnit)}/
                          {formatTemp(bundle.daily[0].maxTempC, tempUnit)}
                        </div>
                      )}
                    </div>
                  </div>
                </button>

                {cities.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveCity(city.id);
                    }}
                    aria-label={`Remove ${city.name}`}
                    className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-md text-slate-500 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:bg-slate-800 hover:text-slate-200 transition-opacity"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
}
