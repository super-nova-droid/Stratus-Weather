import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  Crosshair,
  Maximize2,
  Minimize2,
  Minus,
  Pause,
  Play,
  Plus,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import type {
  CityWeatherBundle,
  RadarLayerType,
  RadarTimeline,
  SpeedUnit,
  TempUnit,
} from '../types/weather';
import {
  degreesToCompass,
  formatCoordinates,
  formatRadarFrameTime,
  formatSpeed,
  formatTemp,
  sampleAtmosphericField,
} from '../utils/weatherLogic';

export interface RadarControlsState {
  layer: RadarLayerType;
  frameIndex: number;
  isPlaying: boolean;
  playbackSpeed: 1 | 2;
  opacity: number;
}

interface RadarMapProps {
  citiesWeather: CityWeatherBundle[];
  activeCityId: string;
  onSelectCity: (cityId: string) => void;
  radarTimeline: RadarTimeline;
  controls: RadarControlsState;
  onChangeControls: (updater: (prev: RadarControlsState) => RadarControlsState) => void;
  tempUnit: TempUnit;
  speedUnit: SpeedUnit;
  expanded?: boolean;
  onToggleExpand?: () => void;
}

interface ProbeReading {
  lat: number;
  lon: number;
  valueLabel: string;
}

const LAYER_OPTIONS: { id: RadarLayerType; label: string }[] = [
  { id: 'precipitation', label: 'Precipitation' },
  { id: 'wind', label: 'Wind' },
  { id: 'thermal', label: 'Thermal' },
  { id: 'clouds', label: 'Clouds' },
];

function getPrecipitationColor(dbz: number): [number, number, number, number] {
  if (dbz < 16) return [0, 0, 0, 0];
  if (dbz < 26) return [56, 189, 248, 120];
  if (dbz < 36) return [34, 197, 94, 165];
  if (dbz < 46) return [250, 204, 21, 195];
  if (dbz < 54) return [249, 115, 22, 215];
  return [239, 68, 68, 230];
}

function getThermalColor(tempC: number): [number, number, number, number] {
  if (tempC <= -2) return [99, 102, 241, 125];
  if (tempC <= 8) return [56, 189, 248, 115];
  if (tempC <= 18) return [20, 184, 166, 110];
  if (tempC <= 26) return [245, 158, 11, 125];
  return [239, 68, 68, 135];
}

export function RadarMap({
  citiesWeather,
  activeCityId,
  onSelectCity,
  radarTimeline,
  controls,
  onChangeControls,
  tempUnit,
  speedUnit,
  expanded = false,
  onToggleExpand,
}: RadarMapProps) {
  const mapHostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const rainTileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const prevCityIdRef = useRef<string | null>(null);

  const { layer, frameIndex, isPlaying, playbackSpeed, opacity } = controls;
  const [probe, setProbe] = useState<ProbeReading | null>(null);
  const [mapViewportTick, setMapViewportTick] = useState<number>(0);

  const activeBundle = useMemo(
    () => citiesWeather.find((b) => b.city.id === activeCityId) ?? citiesWeather[0],
    [citiesWeather, activeCityId]
  );

  const safeFrameIndex = Math.min(
    Math.max(0, frameIndex),
    Math.max(0, radarTimeline.frames.length - 1)
  );
  const currentFrame = radarTimeline.frames[safeFrameIndex] ?? radarTimeline.frames[0];
  const timeOffsetHours = (safeFrameIndex - Math.max(0, radarTimeline.frames.length - 4)) * 0.22;
  const hasLiveTiles = radarTimeline.hasLiveTiles && Boolean(currentFrame?.path);

  const renderStateRef = useRef({
    layer,
    timeOffsetHours,
    opacity,
    activeBundle,
    tempUnit,
    speedUnit,
    hasLiveTiles,
  });
  renderStateRef.current = {
    layer,
    timeOffsetHours,
    opacity,
    activeBundle,
    tempUnit,
    speedUnit,
    hasLiveTiles,
  };

  // Initialize Leaflet map with watermark-free Esri World Dark Gray Canvas basemap
  useEffect(() => {
    if (!mapHostRef.current || leafletMapRef.current) return;

    const initialLat = activeBundle?.city.lat ?? 37.7749;
    const initialLon = activeBundle?.city.lon ?? -122.4194;

    const map = L.map(mapHostRef.current, {
      center: [initialLat, initialLon],
      zoom: 6,
      minZoom: 2,
      maxZoom: 12,
      zoomControl: false,
      attributionControl: true,
      worldCopyJump: true,
    });

    L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
      {
        attribution: '&copy; Esri, HERE, Garmin, OpenStreetMap',
        maxZoom: 16,
      }
    ).addTo(map);

    L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
      {
        maxZoom: 16,
        opacity: 0.78,
        zIndex: 220,
      }
    ).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    leafletMapRef.current = map;
    prevCityIdRef.current = activeCityId;

    const bumpViewport = () => setMapViewportTick((t) => t + 1);
    map.on('move', bumpViewport);
    map.on('zoom', bumpViewport);
    map.on('resize', bumpViewport);

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
      bumpViewport();
    });
    resizeObserver.observe(mapHostRef.current);

    map.on('click', (evt: L.LeafletMouseEvent) => {
      const { lat, lng } = evt.latlng;
      const state = renderStateRef.current;
      const bundle = state.activeBundle;
      if (!bundle) return;
      const sample = sampleAtmosphericField(
        lat,
        lng,
        state.timeOffsetHours,
        bundle.current.temperatureC,
        bundle.current.precipitationMm,
        bundle.current.cloudCover
      );

      let valueLabel = `${Math.round(sample.dbz)} dBZ`;
      if (state.layer === 'wind') {
        valueLabel = `${formatSpeed(bundle.current.windSpeedKmh, state.speedUnit)} ${degreesToCompass(
          bundle.current.windDirectionDeg
        )}`;
      } else if (state.layer === 'thermal') {
        valueLabel = formatTemp(sample.tempC, state.tempUnit, true);
      } else if (state.layer === 'clouds') {
        valueLabel = `${Math.round(sample.cloudPct)}% cover`;
      }
      setProbe({ lat, lon: lng, valueLabel });
    });

    return () => {
      resizeObserver.disconnect();
      map.remove();
      leafletMapRef.current = null;
      rainTileLayerRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  // Fly map when active city changes
  useEffect(() => {
    const map = leafletMapRef.current;
    if (!map || !activeBundle) return;
    if (prevCityIdRef.current && prevCityIdRef.current !== activeCityId) {
      map.flyTo([activeBundle.city.lat, activeBundle.city.lon], Math.max(map.getZoom(), 6), {
        duration: 0.7,
      });
    }
    prevCityIdRef.current = activeCityId;
  }, [activeCityId, activeBundle]);

  // Update RainViewer live Doppler tile layer
  useEffect(() => {
    const map = leafletMapRef.current;
    if (!map) return;

    if (rainTileLayerRef.current) {
      map.removeLayer(rainTileLayerRef.current);
      rainTileLayerRef.current = null;
    }

    if (layer === 'precipitation' && hasLiveTiles && currentFrame?.path) {
      const tileUrl = `${radarTimeline.host}${currentFrame.path}/256/{z}/{x}/{y}/2/1_1.png`;
      rainTileLayerRef.current = L.tileLayer(tileUrl, {
        opacity: opacity * 0.88,
        zIndex: 320,
        maxNativeZoom: 7,
      }).addTo(map);
    }
  }, [layer, radarTimeline.host, hasLiveTiles, currentFrame?.path, opacity]);

  // Update interactive city station markers (non-nested div inside Leaflet button marker)
  useEffect(() => {
    const markerGroup = markersLayerRef.current;
    if (!markerGroup) return;
    markerGroup.clearLayers();

    citiesWeather.forEach((bundle) => {
      const isSelected = bundle.city.id === activeCityId;
      const tempText = formatTemp(bundle.current.temperatureC, tempUnit);

      const container = document.createElement('div');
      container.className = `w-max -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-medium whitespace-nowrap transition-transform ${
        isSelected
          ? 'border-sky-400/90 bg-[#0d1626]/95 text-sky-100 shadow-lg scale-105'
          : 'border-slate-700/90 bg-[#0b101b]/90 text-slate-200 hover:border-slate-500'
      }`;

      const dot = document.createElement('span');
      dot.className = `h-1.5 w-1.5 rounded-full ${isSelected ? 'bg-sky-400' : 'bg-slate-400'}`;

      const nameEl = document.createElement('span');
      nameEl.textContent = bundle.city.name;

      const tempEl = document.createElement('span');
      tempEl.className = `font-mono tabular-nums ${isSelected ? 'text-sky-300' : 'text-slate-400'}`;
      tempEl.textContent = tempText;

      container.append(dot, nameEl, tempEl);

      const icon = L.divIcon({
        html: container,
        className: 'stratus-city-marker',
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      const marker = L.marker([bundle.city.lat, bundle.city.lon], {
        icon,
        title: `Inspect ${bundle.city.name} (${tempText})`,
        zIndexOffset: isSelected ? 600 : 100,
      });

      marker.on('click', () => {
        onSelectCity(bundle.city.id);
      });

      marker.addTo(markerGroup);
    });
  }, [citiesWeather, activeCityId, tempUnit, onSelectCity]);

  // Playback timer
  useEffect(() => {
    if (!isPlaying) return;
    const intervalMs = playbackSpeed === 2 ? 480 : 900;
    const timer = window.setInterval(() => {
      onChangeControls((prev) => ({
        ...prev,
        frameIndex: (prev.frameIndex + 1) % Math.max(1, radarTimeline.frames.length),
      }));
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [isPlaying, playbackSpeed, radarTimeline.frames.length, onChangeControls]);

  // Render synchronized smooth meteorological canvas overlay
  useEffect(() => {
    const canvas = canvasRef.current;
    const map = leafletMapRef.current;
    if (!canvas || !map || !activeBundle) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.parentElement?.getBoundingClientRect();
    const width = Math.max(1, Math.floor(rect?.width ?? 640));
    const height = Math.max(1, Math.floor(rect?.height ?? 380));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
    }

    const drawGraticuleAndRings = () => {
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.07)';
      ctx.lineWidth = 1;
      const gridStep = 72;
      for (let x = gridStep; x < width; x += gridStep) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = gridStep; y < height; y += gridStep) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      const stationPt = map.latLngToContainerPoint([activeBundle.city.lat, activeBundle.city.lon]);
      if (
        stationPt.x > -180 &&
        stationPt.x < width + 180 &&
        stationPt.y > -180 &&
        stationPt.y < height + 180
      ) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.24)';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        [56, 118, 184].forEach((radius) => {
          ctx.beginPath();
          ctx.arc(stationPt.x, stationPt.y, radius, 0, Math.PI * 2);
          ctx.stroke();
        });
        ctx.setLineDash([]);
      }
    };

    const drawSmoothField = () => {
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      // When real live RainViewer precipitation Doppler tiles are active, keep canvas clean
      const shouldDrawSyntheticField =
        layer === 'thermal' ||
        layer === 'clouds' ||
        (layer === 'precipitation' && !hasLiveTiles);

      if (shouldDrawSyntheticField) {
        const gridW = 48;
        const gridH = Math.max(24, Math.round((height / width) * gridW));
        const offscreen = document.createElement('canvas');
        offscreen.width = gridW;
        offscreen.height = gridH;
        const offCtx = offscreen.getContext('2d');

        if (offCtx) {
          const img = offCtx.createImageData(gridW, gridH);
          const data = img.data;
          const alphaScale = opacity * (layer === 'clouds' ? 0.65 : 0.72);

          for (let gy = 0; gy < gridH; gy++) {
            const py = ((gy + 0.5) / gridH) * height;
            for (let gx = 0; gx < gridW; gx++) {
              const px = ((gx + 0.5) / gridW) * width;
              const ll = map.containerPointToLatLng([px, py]);
              const sample = sampleAtmosphericField(
                ll.lat,
                ll.lng,
                timeOffsetHours,
                activeBundle.current.temperatureC,
                activeBundle.current.precipitationMm,
                activeBundle.current.cloudCover
              );

              let rgba: [number, number, number, number] = [0, 0, 0, 0];
              if (layer === 'precipitation') {
                rgba = getPrecipitationColor(sample.dbz);
              } else if (layer === 'thermal') {
                rgba = getThermalColor(sample.tempC);
              } else if (layer === 'clouds') {
                const cloudAlpha = Math.max(0, (sample.cloudPct - 28) * 2.1);
                rgba = [203, 213, 225, Math.min(165, cloudAlpha)];
              }

              const idx = (gy * gridW + gx) * 4;
              data[idx] = rgba[0];
              data[idx + 1] = rgba[1];
              data[idx + 2] = rgba[2];
              data[idx + 3] = Math.round(rgba[3] * alphaScale);
            }
          }

          offCtx.putImageData(img, 0, 0);
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.filter = 'blur(8px)';
          ctx.drawImage(offscreen, 0, 0, width, height);
          ctx.filter = 'none';
        }
      }

      drawGraticuleAndRings();
      ctx.restore();
    };

    if (layer !== 'wind') {
      drawSmoothField();
      return;
    }

    // Wind streamlines mode (~24fps smooth streamlines)
    const particles = Array.from({ length: 120 }, (_, idx) => {
      const s1 = Math.abs(Math.sin(idx * 17.13) * 43758.5453) % 1;
      const s2 = Math.abs(Math.cos(idx * 29.71) * 12731.91) % 1;
      return {
        x: s1 * width,
        y: s2 * height,
        life: Math.floor((idx * 7) % 60),
      };
    });

    const rad = ((activeBundle.current.windDirectionDeg + 180) * Math.PI) / 180;
    const speedMag = Math.max(1.2, Math.min(4.2, activeBundle.current.windSpeedKmh / 10));
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let lastDraw = 0;

    const renderWindFrame = (ts: number) => {
      if (!reducedMotion && ts - lastDraw < 42) {
        rafId = window.requestAnimationFrame(renderWindFrame);
        return;
      }
      lastDraw = ts;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'source-over';

      const stationPt = map.latLngToContainerPoint([activeBundle.city.lat, activeBundle.city.lon]);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.18)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      [56, 118].forEach((radius) => {
        ctx.beginPath();
        ctx.arc(stationPt.x, stationPt.y, radius, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';

      particles.forEach((p) => {
        const curl = Math.sin(p.x * 0.012 + timeOffsetHours) * 0.3 + Math.cos(p.y * 0.014) * 0.22;
        const angle = rad + curl;
        const vx = Math.sin(angle) * speedMag;
        const vy = -Math.cos(angle) * speedMag;
        const nx = p.x + vx * 3.6;
        const ny = p.y + vy * 3.6;

        ctx.strokeStyle = `rgba(56, 189, 248, ${(0.68 * opacity).toFixed(2)})`;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(nx, ny);
        ctx.stroke();

        p.x = nx;
        p.y = ny;
        p.life += 1;

        if (p.x < 0 || p.x > width || p.y < 0 || p.y > height || p.life > 65) {
          p.x = (p.x + width * 1.37) % width;
          p.y = (p.y + height * 1.19) % height;
          p.life = 0;
        }
      });

      ctx.restore();
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(renderWindFrame);
      }
    };

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);
    ctx.restore();

    rafId = window.requestAnimationFrame(renderWindFrame);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [layer, timeOffsetHours, opacity, activeBundle, mapViewportTick, hasLiveTiles]);

  const handleZoomIn = () => leafletMapRef.current?.zoomIn();
  const handleZoomOut = () => leafletMapRef.current?.zoomOut();
  const handleRecenter = () => {
    if (!leafletMapRef.current || !activeBundle) return;
    leafletMapRef.current.flyTo([activeBundle.city.lat, activeBundle.city.lon], 6, {
      duration: 0.65,
    });
  };

  const legendSpec = useMemo(() => {
    switch (layer) {
      case 'precipitation':
        return {
          title: hasLiveTiles ? 'Live Doppler' : 'Reflectivity',
          gradient: 'from-sky-400 via-emerald-400 via-amber-400 to-rose-500',
          minLabel: 'Light',
          maxLabel: '60 dBZ',
        };
      case 'wind':
        return {
          title: 'Wind Flow',
          gradient: 'from-sky-500/40 via-sky-400 to-cyan-200',
          minLabel: 'Calm',
          maxLabel: speedUnit === 'mph' ? '45 mph' : '70 km/h',
        };
      case 'thermal':
        return {
          title: 'Surface Temp',
          gradient: 'from-indigo-400 via-teal-400 via-amber-400 to-rose-500',
          minLabel: tempUnit === 'F' ? '25°F' : '-4°C',
          maxLabel: tempUnit === 'F' ? '95°F' : '35°C',
        };
      case 'clouds':
        return {
          title: 'Cloud Density',
          gradient: 'from-slate-600/30 via-slate-400/70 to-slate-100',
          minLabel: 'Clear',
          maxLabel: '100%',
        };
    }
  }, [layer, speedUnit, tempUnit, hasLiveTiles]);

  const frameTimeStr = currentFrame
    ? formatRadarFrameTime(currentFrame.time, activeBundle?.city.timezone)
    : '--:--';

  return (
    <section
      aria-label="Interactive weather radar"
      data-testid="radar-map-container"
      data-radar-layer={layer}
      data-radar-playing={String(isPlaying)}
      className={`relative isolate flex flex-col overflow-hidden rounded-xl border border-slate-800/90 bg-[#0d1320] ${
        expanded ? 'h-full min-h-[580px] flex-1' : 'min-h-[390px] lg:h-full'
      }`}
    >
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 bg-[#0c111d] px-4 py-3">
        <div className="flex items-center gap-3 min-w-0">
          <h2 className="text-sm font-semibold text-slate-100 whitespace-nowrap shrink-0">
            Interactive Radar
          </h2>
          {activeBundle && (
            <span className="hidden sm:inline text-xs font-mono tabular-nums text-slate-400 truncate">
              {formatCoordinates(activeBundle.city.lat, activeBundle.city.lon)}
            </span>
          )}
        </div>

        {/* Segmented Layer Switcher */}
        <div
          role="tablist"
          aria-label="Radar overlay layers"
          className="flex items-center gap-1 rounded-lg bg-[#090d16] p-1 border border-slate-800/80"
        >
          {LAYER_OPTIONS.map((opt) => {
            const active = layer === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChangeControls((prev) => ({ ...prev, layer: opt.id }))}
                className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-sky-400 ${
                  active
                    ? 'bg-sky-500/20 text-sky-200'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Map + Canvas Stage */}
      <div className="relative flex-1 min-h-[290px] w-full overflow-hidden">
        <div ref={mapHostRef} className="absolute inset-0 z-0" />
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[400] h-full w-full"
        />

        {/* Map Zoom / Recenter / Expand Controls */}
        <div className="absolute right-3 top-3 z-[500] flex flex-col gap-1.5">
          <div className="flex flex-col overflow-hidden rounded-lg border border-slate-700/80 bg-[#0b101b]/92 backdrop-blur-sm">
            <button
              type="button"
              onClick={handleZoomIn}
              aria-label="Zoom in radar map"
              className="flex h-9 w-9 items-center justify-center text-slate-300 hover:bg-slate-800/80 hover:text-white transition-colors"
            >
              <Plus className="h-4 w-4" />
            </button>
            <div className="h-px bg-slate-800" />
            <button
              type="button"
              onClick={handleZoomOut}
              aria-label="Zoom out radar map"
              className="flex h-9 w-9 items-center justify-center text-slate-300 hover:bg-slate-800/80 hover:text-white transition-colors"
            >
              <Minus className="h-4 w-4" />
            </button>
          </div>
          <button
            type="button"
            onClick={handleRecenter}
            aria-label="Center radar on active city"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700/80 bg-[#0b101b]/92 text-slate-300 hover:bg-slate-800/80 hover:text-white transition-colors"
          >
            <Crosshair className="h-4 w-4" />
          </button>
          {onToggleExpand && (
            <button
              type="button"
              onClick={onToggleExpand}
              aria-label={expanded ? 'Return to dashboard overview' : 'Expand radar view'}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700/80 bg-[#0b101b]/92 text-slate-300 hover:bg-slate-800/80 hover:text-white transition-colors"
            >
              {expanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>
          )}
        </div>

        {/* Click Coordinate Probe Readout */}
        {probe && (
          <div className="absolute left-3 top-3 z-[500] flex items-center gap-2.5 rounded-lg border border-slate-700/80 bg-[#0b101b]/92 px-3 py-1.5 text-xs">
            <span className="font-mono tabular-nums text-slate-400">
              {formatCoordinates(probe.lat, probe.lon)}
            </span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span className="font-mono tabular-nums font-medium text-sky-300">
              {probe.valueLabel}
            </span>
            <button
              type="button"
              onClick={() => setProbe(null)}
              aria-label="Clear coordinate readout"
              className="ml-1 text-slate-500 hover:text-slate-200"
            >
              ×
            </button>
          </div>
        )}

        {/* Scale Legend */}
        <div className="absolute bottom-3 left-3 z-[500] rounded-lg border border-slate-800/90 bg-[#0b101b]/90 px-3 py-2">
          <div className="flex items-center justify-between gap-4 text-[11px] text-slate-400 mb-1.5">
            <span>{legendSpec.title}</span>
            <span className="font-mono tabular-nums text-slate-300">
              {legendSpec.minLabel} — {legendSpec.maxLabel}
            </span>
          </div>
          <div className={`h-1.5 w-40 rounded-full bg-gradient-to-r ${legendSpec.gradient}`} />
        </div>
      </div>

      {/* Bottom Playback Timeline Dock */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 bg-[#0c111d] px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() =>
              onChangeControls((prev) => ({
                ...prev,
                frameIndex:
                  (prev.frameIndex - 1 + radarTimeline.frames.length) % radarTimeline.frames.length,
              }))
            }
            aria-label="Previous radar frame"
            className="flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-slate-800/80 hover:text-slate-100 transition-colors"
          >
            <SkipBack className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onChangeControls((prev) => ({ ...prev, isPlaying: !prev.isPlaying }))}
            aria-label={isPlaying ? 'Pause radar animation' : 'Play radar animation'}
            className="flex h-8 w-8 items-center justify-center rounded-md bg-sky-500/20 text-sky-300 hover:bg-sky-500/30 transition-colors"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={() =>
              onChangeControls((prev) => ({
                ...prev,
                frameIndex: (prev.frameIndex + 1) % radarTimeline.frames.length,
              }))
            }
            aria-label="Next radar frame"
            className="flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-slate-800/80 hover:text-slate-100 transition-colors"
          >
            <SkipForward className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() =>
              onChangeControls((prev) => ({
                ...prev,
                playbackSpeed: prev.playbackSpeed === 1 ? 2 : 1,
              }))
            }
            aria-label={`Radar playback speed ${playbackSpeed}x`}
            className="ml-1 rounded-md border border-slate-800 px-2 py-1 text-xs font-mono tabular-nums text-slate-300 hover:border-slate-700 hover:text-white transition-colors whitespace-nowrap"
          >
            {playbackSpeed}x
          </button>
        </div>

        <div className="flex flex-1 items-center gap-3 min-w-[180px]">
          <input
            type="range"
            aria-label="Radar timeline scrubber"
            min={0}
            max={Math.max(0, radarTimeline.frames.length - 1)}
            value={safeFrameIndex}
            onChange={(e) => {
              const val = Number(e.target.value);
              onChangeControls((prev) => ({
                ...prev,
                isPlaying: false,
                frameIndex: val,
              }));
            }}
            className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-slate-800 accent-sky-400"
          />
          <div className="flex items-center gap-1.5 text-xs whitespace-nowrap shrink-0">
            <span className="font-mono tabular-nums font-medium text-slate-100">
              {frameTimeStr}
            </span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span className={currentFrame?.isForecast ? 'text-sky-400' : 'text-slate-400'}>
              {currentFrame?.isForecast ? 'Forecast' : 'Observed'}
            </span>
          </div>
        </div>

        <div className="hidden xl:flex items-center gap-2 shrink-0">
          <label htmlFor="radar-opacity" className="text-xs text-slate-400">
            Opacity
          </label>
          <input
            id="radar-opacity"
            type="range"
            min={0.25}
            max={1}
            step={0.05}
            value={opacity}
            onChange={(e) => {
              const val = Number(e.target.value);
              onChangeControls((prev) => ({ ...prev, opacity: val }));
            }}
            className="h-1.5 w-20 cursor-pointer appearance-none rounded-full bg-slate-800 accent-sky-400"
          />
        </div>
      </div>
    </section>
  );
}
