import { useId } from 'react';
import type { SkyTheme } from '../../types/planner';

interface SkyLandscapeProps {
  theme?: SkyTheme;
  sunrise?: boolean;
  compact?: boolean;
  className?: string;
}

export function SkyLandscape({
  theme,
  sunrise = false,
  compact = false,
  className = '',
}: SkyLandscapeProps) {
  const reactId = useId().replace(/:/g, '');
  const skyTop = theme ? theme.skyTop : 'var(--sky-top)';
  const skyMid = theme ? theme.skyMid : 'var(--sky-mid)';
  const skyLow = theme ? theme.skyLow : 'var(--sky-low)';
  const sun = theme ? theme.sun : 'var(--sky-sun)';
  const sunGlow = theme ? theme.sunGlow : 'var(--sky-sun-glow)';
  const hill1 = theme ? theme.hill1 : 'var(--sky-hill-1)';
  const hill2 = theme ? theme.hill2 : 'var(--sky-hill-2)';
  const hill3 = theme ? theme.hill3 : 'var(--sky-hill-3)';
  const water = theme ? theme.water : 'var(--sky-water)';

  const uid = `sky-${reactId}`;
  const sunY = sunrise ? 56 : compact ? 50 : 48;

  return (
    <svg
      viewBox="0 0 400 220"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className={`h-full w-full select-none ${className}`}
    >
      <defs>
        <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="52%" stopColor={skyMid} />
          <stop offset="76%" stopColor={skyLow} />
          <stop offset="100%" stopColor={water} />
        </linearGradient>
        <radialGradient id={`${uid}-glow`} cx="58%" cy={`${sunY}%`} r="46%">
          <stop offset="0%" stopColor={sun} stopOpacity={sunrise ? 0.95 : 0.85} />
          <stop offset="30%" stopColor={sunGlow} stopOpacity={sunrise ? 0.52 : 0.36} />
          <stop offset="100%" stopColor={skyMid} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-sun`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
          <stop offset="100%" stopColor={sun} />
        </linearGradient>
      </defs>

      <rect width="400" height="220" fill={`url(#${uid}-bg)`} />

      {/* Subtle stars */}
      {!compact && (
        <g fill="#ffffff" opacity="0.45">
          <circle cx="48" cy="28" r="1" />
          <circle cx="96" cy="42" r="0.8" />
          <circle cx="152" cy="22" r="1.1" />
          <circle cx="290" cy="30" r="0.9" />
          <circle cx="348" cy="46" r="1.1" />
          <circle cx="322" cy="20" r="0.7" />
          <circle cx="72" cy="64" r="0.7" />
        </g>
      )}

      {/* Atmospheric glow */}
      <circle
        cx="232"
        cy={(sunY / 100) * 220}
        r={sunrise ? 115 : 95}
        fill={`url(#${uid}-glow)`}
        className="animate-sun-pulse"
      />

      {/* Sun / Moon Orb */}
      <circle
        cx="232"
        cy={(sunY / 100) * 220}
        r={compact ? 28 : sunrise ? 36 : 31}
        fill={`url(#${uid}-sun)`}
        opacity="0.95"
      />

      {/* Distant birds */}
      <g
        stroke="#0f120c"
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
        opacity="0.45"
        className="animate-bird"
      >
        <path d="M132 58 q4 -4 8 0 q4 -4 8 0" />
        <path d="M156 50 q3 -3 6 0 q3 -3 6 0" />
        {!compact && (
          <>
            <path d="M148 70 q3 -3 6 0 q3 -3 6 0" />
            <path d="M174 62 q2.5 -2.5 5 0 q2.5 -2.5 5 0" />
          </>
        )}
      </g>

      {/* Hill layer 1 */}
      <path
        d="M0 142 Q68 106 144 134 T288 124 T400 132 L400 220 L0 220 Z"
        fill={hill1}
        opacity="0.82"
      />

      {/* Hill layer 2 */}
      <path
        d="M0 156 Q90 128 190 150 T400 142 L400 220 L0 220 Z"
        fill={hill2}
      />

      {/* Lake horizon */}
      <rect x="0" y="156" width="400" height="64" fill={water} opacity="0.92" />

      {/* Water shimmer reflections */}
      <g stroke={sun} strokeLinecap="round" opacity={sunrise ? 0.55 : 0.36}>
        <line x1="184" y1="164" x2="280" y2="164" strokeWidth="1.8" />
        <line x1="196" y1="173" x2="268" y2="173" strokeWidth="1.5" opacity="0.75" />
        <line x1="208" y1="182" x2="256" y2="182" strokeWidth="1.2" opacity="0.55" />
        <line x1="216" y1="191" x2="248" y2="191" strokeWidth="1" opacity="0.35" />
      </g>

      {/* Subtle foreground hill */}
      <path
        d="M0 186 Q86 170 162 192 Q290 212 400 184 L400 220 L0 220 Z"
        fill={hill3}
        opacity="0.88"
      />
    </svg>
  );
}
