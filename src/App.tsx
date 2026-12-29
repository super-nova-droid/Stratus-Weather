import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, RefreshCw } from 'lucide-react';
import type {
  AmbientTone,
  CityLocation,
  CityWeatherBundle,
  DashboardTab,
  RadarTimeline,
  SpeedUnit,
  TempUnit,
} from './types/weather';
import {
  DEFAULT_CITIES,
  buildFallbackRadarTimeline,
  buildFallbackWeather,
  fetchCityWeather,
  fetchRadarTimeline,
} from './services/weatherApi';
import {
  addCityToList,
  classifyWmoCode,
  removeCityFromList,
} from './utils/weatherLogic';
import { CitySidebar } from './components/CitySidebar';
import { CurrentWeatherHero } from './components/CurrentWeatherHero';
import { RadarMap, type RadarControlsState } from './components/RadarMap';
import { HourlyForecastChart } from './components/HourlyForecastChart';
import { WeeklyForecastList } from './components/WeeklyForecastList';
import { CityCompareView } from './components/CityCompareView';
import { AddCityModal } from './components/AddCityModal';

const STORAGE_KEYS = {
  cities: 'stratus.cities.v1',
  activeCity: 'stratus.activeCity.v1',
  tempUnit: 'stratus.tempUnit.v1',
  speedUnit: 'stratus.speedUnit.v1',
};

function loadSavedCities(): CityLocation[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.cities);
    if (!raw) return DEFAULT_CITIES;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0 && parsed[0]?.id && parsed[0]?.name) {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_CITIES;
}

function loadSavedUnit<T extends string>(key: string, valid: readonly T[], fallback: T): T {
  try {
    const val = window.localStorage.getItem(key) as T | null;
    if (val && valid.includes(val)) return val;
  } catch {
    // ignore storage errors
  }
  return fallback;
}

const AMBIENT_WASH: Record<AmbientTone, string> = {
  'clear-day': 'radial-gradient(ellipse 75% 45% at 50% -10%, rgba(245, 158, 11, 0.09), transparent 70%)',
  'clear-night': 'radial-gradient(ellipse 75% 45% at 50% -10%, rgba(56, 189, 248, 0.11), transparent 70%)',
  cloudy: 'radial-gradient(ellipse 75% 45% at 50% -10%, rgba(148, 163, 184, 0.09), transparent 70%)',
  rain: 'radial-gradient(ellipse 75% 45% at 50% -10%, rgba(14, 165, 233, 0.12), transparent 70%)',
  storm: 'radial-gradient(ellipse 75% 45% at 50% -10%, rgba(99, 102, 241, 0.14), transparent 70%)',
  snow: 'radial-gradient(ellipse 75% 45% at 50% -10%, rgba(186, 230, 253, 0.11), transparent 70%)',
  fog: 'radial-gradient(ellipse 75% 45% at 50% -10%, rgba(100, 116, 139, 0.11), transparent 70%)',
};

export default function App() {
  const [cities, setCities] = useState<CityLocation[]>(loadSavedCities);
  const [activeCityId, setActiveCityId] = useState<string>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEYS.activeCity);
      const initial = loadSavedCities();
      if (saved && initial.some((c) => c.id === saved)) return saved;
      return initial[0].id;
    } catch {
      return DEFAULT_CITIES[0].id;
    }
  });
  const [tempUnit, setTempUnit] = useState<TempUnit>(() =>
    loadSavedUnit(STORAGE_KEYS.tempUnit, ['C', 'F'] as const, 'C')
  );
  const [speedUnit, setSpeedUnit] = useState<SpeedUnit>(() =>
    loadSavedUnit(STORAGE_KEYS.speedUnit, ['kmh', 'mph'] as const, 'kmh')
  );
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [isAddCityOpen, setIsAddCityOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [now, setNow] = useState<Date>(() => new Date());

  // Seed immediately with deterministic fallback profiles for zero-latency paint, then hydrate live
  const [weatherById, setWeatherById] = useState<Record<string, CityWeatherBundle>>(() => {
    const initial: Record<string, CityWeatherBundle> = {};
    loadSavedCities().forEach((c) => {
      initial[c.id] = buildFallbackWeather(c);
    });
    return initial;
  });

  const [radarTimeline, setRadarTimeline] = useState<RadarTimeline>(buildFallbackRadarTimeline);
  const [radarControls, setRadarControls] = useState<RadarControlsState>({
    layer: 'precipitation',
    frameIndex: 8,
    isPlaying: false,
    playbackSpeed: 1,
    opacity: 0.8,
  });

  // Persist user preferences and city list
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.cities, JSON.stringify(cities));
    } catch {
      // ignore
    }
  }, [cities]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.activeCity, activeCityId);
    } catch {
      // ignore
    }
  }, [activeCityId]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.tempUnit, tempUnit);
      window.localStorage.setItem(STORAGE_KEYS.speedUnit, speedUnit);
    } catch {
      // ignore
    }
  }, [tempUnit, speedUnit]);

  // Keep local city clocks ticking cleanly every 30 seconds
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  const refreshAllWeather = useCallback(async (targetCities: CityLocation[]) => {
    setIsRefreshing(true);
    try {
      const [bundles, timeline] = await Promise.all([
        Promise.all(targetCities.map((city) => fetchCityWeather(city))),
        fetchRadarTimeline(),
      ]);
      setWeatherById((prev) => {
        const next = { ...prev };
        bundles.forEach((b) => {
          next[b.city.id] = b;
        });
        return next;
      });
      setRadarTimeline(timeline);
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  // Fetch live data on mount
  useEffect(() => {
    void refreshAllWeather(cities);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddCity = useCallback(async (city: CityLocation) => {
    setCities((prev) => addCityToList(prev, city));
    setActiveCityId(city.id);
    setWeatherById((prev) => ({
      ...prev,
      [city.id]: prev[city.id] ?? buildFallbackWeather(city),
    }));
    const liveBundle = await fetchCityWeather(city);
    setWeatherById((prev) => ({
      ...prev,
      [city.id]: liveBundle,
    }));
  }, []);

  const handleRemoveCity = useCallback(
    (cityId: string) => {
      const { cities: nextCities, nextActiveId } = removeCityFromList(
        cities,
        cityId,
        activeCityId
      );
      setCities(nextCities);
      setActiveCityId(nextActiveId);
    },
    [cities, activeCityId]
  );

  const orderedBundles = useMemo(
    () =>
      cities.map((c) => weatherById[c.id] ?? buildFallbackWeather(c)),
    [cities, weatherById]
  );

  const activeBundle = useMemo(
    () => orderedBundles.find((b) => b.city.id === activeCityId) ?? orderedBundles[0],
    [orderedBundles, activeCityId]
  );

  const activeClassification = useMemo(
    () =>
      activeBundle
        ? classifyWmoCode(activeBundle.current.weatherCode, activeBundle.current.isDay)
        : classifyWmoCode(0, true),
    [activeBundle]
  );

  const navItems: { id: DashboardTab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'radar', label: 'Radar' },
    { id: 'compare', label: 'Compare' },
  ];

  return (
    <div
      className="min-h-screen flex flex-col bg-[#090d16] text-slate-100"
      style={{ backgroundImage: AMBIENT_WASH[activeClassification.tone] }}
      data-active-city={activeBundle?.city.name ?? ''}
      data-active-tab={activeTab}
    >
      {/* Top Bar Contract: 1-row, 3 zones separated by gap-8 on desktop */}
      <header className="sticky top-0 z-50 h-14 border-b border-slate-800/80 bg-[#090d16]/92 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[1600px] items-center justify-between gap-3 sm:gap-8 px-4 sm:px-6">
          {/* Zone 1: Single-line brand wordmark */}
          <a
            href="#overview"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('overview');
            }}
            className="text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            Stratus
          </a>

          {/* Zone 2: Concise single-line navigation links */}
          <nav aria-label="Primary views" className="flex items-center gap-4 sm:gap-8">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative py-4 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-sky-400 ${
                    active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-0.5 bg-sky-400"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setIsAddCityOpen(true)}
              aria-label="Add City"
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-3 sm:px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="sm:hidden">Add</span>
              <span className="hidden sm:inline">Add City</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col lg:flex-row">
        <CitySidebar
          cities={cities}
          weatherById={weatherById}
          activeCityId={activeCityId}
          onSelectCity={(id) => {
            setActiveCityId(id);
          }}
          onRemoveCity={handleRemoveCity}
          tempUnit={tempUnit}
          now={now}
        />

        <main className="flex-1 min-w-0 px-4 py-5 sm:px-6 lg:px-7">
          {/* Workspace Unit & Sync Toolbar */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-400 flex items-center gap-2">
              <span>Atmospheric Observatory</span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span className="text-slate-300 font-medium">
                {activeBundle?.city.name}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              {/* Temperature Unit Switcher */}
              <div
                role="group"
                aria-label="Temperature unit"
                className="flex items-center rounded-lg border border-slate-800 bg-[#0d1320] p-0.5"
              >
                {(['C', 'F'] as const).map((unit) => (
                  <button
                    key={unit}
                    type="button"
                    aria-pressed={tempUnit === unit}
                    onClick={() => setTempUnit(unit)}
                    className={`rounded-md px-2.5 py-1 font-mono text-xs font-medium whitespace-nowrap transition-colors ${
                      tempUnit === unit
                        ? 'bg-slate-800 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    °{unit}
                  </button>
                ))}
              </div>

              {/* Wind Speed Unit Switcher */}
              <div
                role="group"
                aria-label="Wind speed unit"
                className="flex items-center rounded-lg border border-slate-800 bg-[#0d1320] p-0.5"
              >
                {(['kmh', 'mph'] as const).map((unit) => (
                  <button
                    key={unit}
                    type="button"
                    aria-pressed={speedUnit === unit}
                    onClick={() => setSpeedUnit(unit)}
                    className={`rounded-md px-2.5 py-1 font-mono text-xs font-medium whitespace-nowrap transition-colors ${
                      speedUnit === unit
                        ? 'bg-slate-800 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {unit === 'kmh' ? 'km/h' : 'mph'}
                  </button>
                ))}
              </div>

              {/* Manual Refresh */}
              <button
                type="button"
                onClick={() => void refreshAllWeather(cities)}
                disabled={isRefreshing}
                aria-label="Refresh weather data"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#0d1320] px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-700 hover:text-white transition-colors whitespace-nowrap disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span className="hidden sm:inline">Refresh</span>
              </button>
            </div>
          </div>

          {/* Active Workspace Tab */}
          {activeTab === 'overview' && activeBundle && (
            <div className="space-y-5">
              {/* Row 1: Focal Hero + Interactive Radar Split */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                <div className="lg:col-span-5">
                  <CurrentWeatherHero
                    bundle={activeBundle}
                    tempUnit={tempUnit}
                    speedUnit={speedUnit}
                    now={now}
                  />
                </div>
                <div className="lg:col-span-7">
                  <RadarMap
                    citiesWeather={orderedBundles}
                    activeCityId={activeCityId}
                    onSelectCity={setActiveCityId}
                    radarTimeline={radarTimeline}
                    controls={radarControls}
                    onChangeControls={setRadarControls}
                    tempUnit={tempUnit}
                    speedUnit={speedUnit}
                    onToggleExpand={() => setActiveTab('radar')}
                  />
                </div>
              </div>

              {/* Row 2: 24-Hour Trajectory + 7-Day Outlook */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                <div className="lg:col-span-7">
                  <HourlyForecastChart
                    hourly={activeBundle.hourly}
                    tempUnit={tempUnit}
                    speedUnit={speedUnit}
                  />
                </div>
                <div className="lg:col-span-5">
                  <WeeklyForecastList
                    daily={activeBundle.daily}
                    tempUnit={tempUnit}
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'radar' && (
            <div className="flex flex-col h-[calc(100vh-148px)] min-h-[580px]">
              <RadarMap
                citiesWeather={orderedBundles}
                activeCityId={activeCityId}
                onSelectCity={setActiveCityId}
                radarTimeline={radarTimeline}
                controls={radarControls}
                onChangeControls={setRadarControls}
                tempUnit={tempUnit}
                speedUnit={speedUnit}
                expanded
                onToggleExpand={() => setActiveTab('overview')}
              />
            </div>
          )}

          {activeTab === 'compare' && (
            <CityCompareView
              bundles={orderedBundles}
              activeCityId={activeCityId}
              onSelectCity={(id) => {
                setActiveCityId(id);
                setActiveTab('overview');
              }}
              tempUnit={tempUnit}
              speedUnit={speedUnit}
              now={now}
            />
          )}
        </main>
      </div>

      <AddCityModal
        open={isAddCityOpen}
        onClose={() => setIsAddCityOpen(false)}
        onAddCity={(city) => void handleAddCity(city)}
        existingCityIds={cities.map((c) => c.id)}
      />
    </div>
  );
}
