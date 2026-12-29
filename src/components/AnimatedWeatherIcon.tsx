import { useId } from 'react';
import type { WeatherIconKind } from '../types/weather';

interface AnimatedWeatherIconProps {
  kind: WeatherIconKind;
  size?: number;
  className?: string;
  label?: string;
}

export function AnimatedWeatherIcon({
  kind,
  size = 48,
  className = '',
  label,
}: AnimatedWeatherIconProps) {
  const uid = useId().replace(/:/g, '');
  const sunGrad = `sun-${uid}`;
  const cloudLight = `cloud-l-${uid}`;
  const cloudDark = `cloud-d-${uid}`;
  const moonGrad = `moon-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 select-none ${className}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-icon-kind={kind}
    >
      <defs>
        <linearGradient id={sunGrad} x1="16" y1="12" x2="48" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="55%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id={cloudLight} x1="12" y1="20" x2="50" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F1F5F9" />
          <stop offset="100%" stopColor="#94A3B8" />
        </linearGradient>
        <linearGradient id={cloudDark} x1="12" y1="18" x2="54" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#CBD5E1" />
          <stop offset="100%" stopColor="#64748B" />
        </linearGradient>
        <linearGradient id={moonGrad} x1="18" y1="14" x2="46" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E2E8F0" />
          <stop offset="100%" stopColor="#93C5FD" />
        </linearGradient>
      </defs>

      {kind === 'clear-day' && (
        <g>
          <g className="anim-sun-spin" stroke="#FBBF24" strokeWidth="2.6" strokeLinecap="round">
            <line x1="32" y1="7" x2="32" y2="13" />
            <line x1="32" y1="51" x2="32" y2="57" />
            <line x1="7" y1="32" x2="13" y2="32" />
            <line x1="51" y1="32" x2="57" y2="32" />
            <line x1="14.3" y1="14.3" x2="18.6" y2="18.6" />
            <line x1="45.4" y1="45.4" x2="49.7" y2="49.7" />
            <line x1="49.7" y1="14.3" x2="45.4" y2="18.6" />
            <line x1="18.6" y1="45.4" x2="14.3" y2="49.7" />
          </g>
          <circle cx="32" cy="32" r="13.5" fill={`url(#${sunGrad})`} className="anim-sun-breathe" />
        </g>
      )}

      {kind === 'clear-night' && (
        <g>
          <path
            d="M38.5 14.5C29.4 14.5 22 21.9 22 31C22 40.1 29.4 47.5 38.5 47.5C43.2 47.5 47.4 45.5 50.4 42.3C48.7 42.8 46.9 43.1 45 43.1C35.9 43.1 28.5 35.7 28.5 26.6C28.5 21.9 30.5 17.7 33.7 14.7C35.2 14.6 36.8 14.5 38.5 14.5Z"
            fill={`url(#${moonGrad})`}
            className="anim-sun-breathe"
          />
          <circle cx="17" cy="20" r="1.8" fill="#BAE6FD" className="anim-star-1" />
          <circle cx="48" cy="21" r="1.5" fill="#E0F2FE" className="anim-star-2" />
          <circle cx="19" cy="44" r="1.3" fill="#93C5FD" className="anim-star-2" />
        </g>
      )}

      {kind === 'partly-cloudy-day' && (
        <g>
          <g className="anim-sun-spin" stroke="#FBBF24" strokeWidth="2.2" strokeLinecap="round">
            <line x1="24" y1="9" x2="24" y2="13" />
            <line x1="11" y1="22" x2="15" y2="22" />
            <line x1="14.8" y1="12.8" x2="17.6" y2="15.6" />
            <line x1="33.2" y1="12.8" x2="30.4" y2="15.6" />
          </g>
          <circle cx="24" cy="23" r="9" fill={`url(#${sunGrad})`} className="anim-sun-breathe" />
          <path
            className="anim-cloud-drift"
            d="M46.5 46H21.5C16.8 46 13 42.4 13 37.9C13 33.8 16.2 30.4 20.3 29.9C21.8 24.8 26.5 21 32.1 21C38.7 21 44.1 26.1 44.4 32.5C48.7 33.1 52 36.7 52 41C52 43.8 49.5 46 46.5 46Z"
            fill={`url(#${cloudLight})`}
          />
        </g>
      )}

      {kind === 'partly-cloudy-night' && (
        <g>
          <path
            d="M27.5 11.5C21.2 11.5 16 16.6 16 23C16 26.8 17.8 30.1 20.7 32.2C20.2 30.8 20 29.3 20 27.8C20 21.6 25 16.5 31.2 16.5C32.4 16.5 33.5 16.7 34.5 17C32.7 13.7 30.3 11.5 27.5 11.5Z"
            fill={`url(#${moonGrad})`}
            className="anim-sun-breathe"
          />
          <circle cx="44" cy="16" r="1.4" fill="#BAE6FD" className="anim-star-1" />
          <path
            className="anim-cloud-drift"
            d="M46.5 47H21.5C16.8 47 13 43.4 13 38.9C13 34.8 16.2 31.4 20.3 30.9C21.8 25.8 26.5 22 32.1 22C38.7 22 44.1 27.1 44.4 33.5C48.7 34.1 52 37.7 52 42C52 44.8 49.5 47 46.5 47Z"
            fill={`url(#${cloudDark})`}
          />
        </g>
      )}

      {kind === 'cloudy' && (
        <g>
          <path
            className="anim-cloud-drift-alt"
            d="M49 36H29C25.7 36 23 33.4 23 30.2C23 27.3 25.2 24.9 28.1 24.5C29.3 20.8 32.8 18 37 18C41.8 18 45.8 21.7 46.1 26.4C49.2 26.9 51.6 29.4 51.6 32.5C51.6 34.4 50.4 36 49 36Z"
            fill="#475569"
          />
          <path
            className="anim-cloud-drift"
            d="M45.5 47H19.5C14.8 47 11 43.3 11 38.7C11 34.5 14.3 31 18.5 30.5C20.1 25.3 24.9 21.5 30.6 21.5C37.4 21.5 42.9 26.7 43.3 33.3C47.7 33.9 51 37.6 51 42C51 44.8 48.6 47 45.5 47Z"
            fill={`url(#${cloudLight})`}
          />
        </g>
      )}

      {kind === 'fog' && (
        <g>
          <path
            className="anim-cloud-drift"
            d="M45 35H20C15.8 35 12.5 31.8 12.5 27.8C12.5 24.1 15.4 21.1 19 20.6C20.4 16.2 24.6 13 29.6 13C35.5 13 40.3 17.5 40.6 23.2C44.4 23.7 47.4 26.9 47.4 30.7C47.4 33.1 46.3 35 45 35Z"
            fill={`url(#${cloudDark})`}
          />
          <line
            x1="14"
            y1="42"
            x2="46"
            y2="42"
            stroke="#94A3B8"
            strokeWidth="2.8"
            strokeLinecap="round"
            className="anim-fog-1"
          />
          <line
            x1="20"
            y1="49"
            x2="50"
            y2="49"
            stroke="#64748B"
            strokeWidth="2.8"
            strokeLinecap="round"
            className="anim-fog-2"
          />
        </g>
      )}

      {(kind === 'drizzle' || kind === 'rain') && (
        <g>
          <path
            className="anim-cloud-drift"
            d="M46.5 39H19.5C14.8 39 11 35.4 11 30.9C11 26.8 14.2 23.4 18.3 22.9C19.8 17.8 24.6 14 30.3 14C37 14 42.4 19.1 42.8 25.5C47.1 26.1 50.5 29.7 50.5 34C50.5 36.8 48.7 39 46.5 39Z"
            fill={kind === 'rain' ? `url(#${cloudDark})` : `url(#${cloudLight})`}
          />
          <g stroke="#38BDF8" strokeWidth={kind === 'rain' ? '2.6' : '2.2'} strokeLinecap="round">
            <line x1="22" y1="43" x2="19.5" y2={kind === 'rain' ? '51' : '48'} className="anim-rain-1" />
            <line x1="32" y1="43" x2="29.5" y2={kind === 'rain' ? '51' : '48'} className="anim-rain-2" />
            <line x1="42" y1="43" x2="39.5" y2={kind === 'rain' ? '51' : '48'} className="anim-rain-3" />
          </g>
        </g>
      )}

      {kind === 'storm' && (
        <g>
          <path
            className="anim-cloud-drift"
            d="M47 38H19C14.5 38 11 34.4 11 30C11 26 14.1 22.6 18.1 22.1C19.6 17.1 24.3 13.5 30 13.5C36.6 13.5 42 18.5 42.4 24.8C46.7 25.4 50 29 50 33.2C50 35.9 48.7 38 47 38Z"
            fill={`url(#${cloudDark})`}
          />
          <path
            d="M33.5 36L26.5 47H32.2L29.5 56L39.5 44H33.5L36.5 36H33.5Z"
            fill="#FACC15"
            className="anim-lightning"
          />
          <g stroke="#38BDF8" strokeWidth="2.2" strokeLinecap="round">
            <line x1="20" y1="42" x2="18" y2="48" className="anim-rain-1" />
            <line x1="44" y1="42" x2="42" y2="48" className="anim-rain-3" />
          </g>
        </g>
      )}

      {kind === 'snow' && (
        <g>
          <path
            className="anim-cloud-drift"
            d="M46.5 38H19.5C14.8 38 11 34.4 11 29.9C11 25.8 14.2 22.4 18.3 21.9C19.8 16.8 24.6 13 30.3 13C37 13 42.4 18.1 42.8 24.5C47.1 25.1 50.5 28.7 50.5 33C50.5 35.8 48.7 38 46.5 38Z"
            fill={`url(#${cloudLight})`}
          />
          <g fill="#E0F2FE">
            <circle cx="22" cy="45" r="2.2" className="anim-snow-1" />
            <circle cx="32" cy="46" r="2.4" className="anim-snow-2" />
            <circle cx="42" cy="44" r="2.1" className="anim-snow-3" />
          </g>
        </g>
      )}

      {kind === 'wind' && (
        <g stroke="#7DD3FC" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 24H39C42.5 24 45 21.5 45 18.5C45 15.5 42.5 13 39.5 13C36.8 13 34.8 14.8 34.5 17" className="anim-wind-1" />
          <path d="M10 34H47C50.5 34 53 36.5 53 39.5C53 42.5 50.5 45 47.5 45C44.8 45 42.8 43.2 42.5 41" className="anim-wind-2" />
          <path d="M16 44H33" stroke="#94A3B8" className="anim-wind-1" />
        </g>
      )}
    </svg>
  );
}
