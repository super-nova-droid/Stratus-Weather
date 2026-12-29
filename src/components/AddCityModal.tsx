import { useEffect, useRef, useState } from 'react';
import { MapPin, Plus, Search, X } from 'lucide-react';
import type { CityLocation } from '../types/weather';
import { CURATED_CITY_DIRECTORY, searchCities } from '../services/weatherApi';
import { formatCoordinates } from '../utils/weatherLogic';

interface AddCityModalProps {
  open: boolean;
  onClose: () => void;
  onAddCity: (city: CityLocation) => void;
  existingCityIds: string[];
}

export function AddCityModal({
  open,
  onClose,
  onAddCity,
  existingCityIds,
}: AddCityModalProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<CityLocation[]>(CURATED_CITY_DIRECTORY.slice(0, 10));
  const [isSearching, setIsSearching] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setResults(CURATED_CITY_DIRECTORY.slice(0, 10));
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    const timer = window.setTimeout(async () => {
      setIsSearching(true);
      const found = await searchCities(query);
      if (active) {
        setResults(found);
        setIsSearching(false);
      }
    }, 220);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [query, open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-start justify-center bg-black/70 px-4 pt-20 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-city-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-xl border border-slate-700/90 bg-[#0d1320] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <h2 id="add-city-title" className="text-base font-semibold text-white">
            Add Weather Station
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close add city modal"
            className="flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-4 border-b border-slate-800/80">
          <label htmlFor="city-search-input" className="sr-only">
            Search for a city
          </label>
          <div className="relative flex items-center">
            <Search
              className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              id="city-search-input"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search any city worldwide (e.g. Paris, Sydney, Zurich)"
              className="w-full rounded-lg border border-slate-700/80 bg-[#090d16] py-2.5 pl-10 pr-4 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="max-h-80 overflow-y-auto divide-y divide-slate-800/70">
          {isSearching ? (
            <div className="px-5 py-8 text-center text-xs text-slate-400">
              Searching global weather stations...
            </div>
          ) : results.length === 0 ? (
            <div className="px-5 py-8 text-center text-sm text-slate-400">
              No matching cities found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            results.map((city) => {
              const alreadyAdded = existingCityIds.includes(city.id);
              return (
                <div
                  key={city.id}
                  className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-[#11192b] transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-sm font-medium text-slate-100">
                      <MapPin className="h-3.5 w-3.5 text-slate-500 shrink-0" aria-hidden="true" />
                      <span className="truncate">{city.name}</span>
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-400 truncate">
                      <span className="truncate">
                        {city.region ? `${city.region}, ${city.country}` : city.country}
                      </span>
                      <span aria-hidden="true" className="text-slate-600">
                        ·
                      </span>
                      <span className="font-mono tabular-nums text-slate-500 shrink-0">
                        {formatCoordinates(city.lat, city.lon)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={alreadyAdded}
                    onClick={() => {
                      onAddCity(city);
                      onClose();
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      alreadyAdded
                        ? 'bg-slate-800/60 text-slate-500 cursor-default'
                        : 'bg-sky-500/20 text-sky-200 hover:bg-sky-500/30'
                    }`}
                  >
                    {alreadyAdded ? (
                      <span>Tracked</span>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Add</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
