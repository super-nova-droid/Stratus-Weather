# Stratus

A dark-themed, dynamic multi-city weather observatory featuring live interactive Doppler radar maps, animated SVG weather icons, 24-hour trajectory charts, and side-by-side station comparisons.

![Stratus Weather Observatory](docs/preview.png)

## Features

- **Multi-City Station Tracking**: Monitor multiple cities simultaneously with live local clocks, current conditions, daily highs/lows, and instant station switching. Search and add any city worldwide via geocoding, persisted locally in `localStorage`.
- **Interactive Weather Radar**: Built with Leaflet and Esri World Dark Gray Canvas tiles, featuring:
  - Live **RainViewer** Doppler precipitation radar frames with playback controls (play/pause, step, `1x`/`2x` speed, timeline scrubber, opacity).
  - Multi-layer overlays: **Precipitation**, animated **Wind** streamlines, **Thermal** contours, and **Cloud Cover**.
  - Interactive station markers and click-anywhere coordinate inspection.
- **Animated SVG Weather Icons**: Custom GPU-composited weather icons for clear day/night, clouds, fog, drizzle, rain, thunderstorms, snow, and wind, with `prefers-reduced-motion` support.
- **Forecasts & Telemetry**:
  - Current atmospheric metrics: wind speed/gusts with directional compass, humidity & dew point, barometric pressure, UV index, visibility, and sunrise/sunset.
  - Interactive 24-hour temperature and precipitation probability chart with crosshair inspection.
  - 7-day forecast with calibrated thermal range bars.
- **Station Comparison View**: Synchronized 18-hour multi-city temperature curve and sortable comparison table.
- **Flexible Units & Offline Resilience**: Switch between `°C`/`°F` and `km/h`/`mph`, with deterministic meteorological fallbacks when offline.

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Vite
- **Mapping & Radar**: Leaflet, Esri World Dark Gray Canvas, RainViewer API, HTML5 Canvas
- **Weather Data**: [Open-Meteo](https://open-meteo.com/) Forecast & Geocoding APIs (no API key required)
- **Icons**: Custom animated SVG weather icons & Lucide React

## Privacy & Security

- **Zero API keys required**: Uses public, read-only HTTPS feeds (Open-Meteo, RainViewer, Esri Dark Gray Canvas).
- **Local-only storage**: Tracked cities and unit preferences stay strictly in your browser's `localStorage` and are validated on load.
- **Safe rendering**: Map markers use DOM text nodes (`textContent`) rather than raw HTML interpolation, and radar tile origins are validated against HTTPS RainViewer hosts.

## Getting Started

### Prerequisites

- Node.js 20+
- npm

### Installation

```bash
git clone https://github.com/super-nova-droid/Stratus-Weather.git
cd Stratus-Weather
npm install
```

### Run Locally

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

### Verify & Build

```bash
# Type-check
npm run lint

# Run unit tests
npm test

# Production build
npm run build
```

## License

This project is licensed under the [MIT License](LICENSE).
