import { useId } from 'react';

interface MonthArtSVGProps {
  month: number; // 0 = Jan .. 11 = Dec
}

interface MonthPalette {
  skyTop: string;
  skyMid: string;
  skyLow: string;
  orb: string;
  orbGlow: string;
  hill1: string;
  hill2: string;
  orbX: number;
  orbY: number;
  orbR: number;
  accent: string;
}

const MONTH_PALETTES: MonthPalette[] = [
  // Jan — Frosty winter dawn
  { skyTop: '#111b24', skyMid: '#2f4961', skyLow: '#6e8ea8', orb: '#edf7ff', orbGlow: '#9ecbff', hill1: '#233647', hill2: '#15202a', orbX: 300, orbY: 36, orbR: 18, accent: '#b7e1ff' },
  // Feb — Velvet twilight
  { skyTop: '#1d1221', skyMid: '#5c2f57', skyLow: '#a36588', orb: '#ffe3f1', orbGlow: '#e086b8', hill1: '#3d1e38', hill2: '#1f101d', orbX: 112, orbY: 38, orbR: 16, accent: '#f3a6d0' },
  // Mar — Fresh spring horizon
  { skyTop: '#121f18', skyMid: '#316147', skyLow: '#79ad82', orb: '#f1ffcf', orbGlow: '#9ff08d', hill1: '#224231', hill2: '#13241b', orbX: 220, orbY: 44, orbR: 20, accent: '#ccff2e' },
  // Apr — Cherry blossom sunrise
  { skyTop: '#23161d', skyMid: '#784655', skyLow: '#d1929c', orb: '#ffece6', orbGlow: '#ffadc0', hill1: '#4d2b36', hill2: '#25151b', orbX: 268, orbY: 42, orbR: 21, accent: '#ffc2d1' },
  // May — Golden meadow morning
  { skyTop: '#1e1f10', skyMid: '#5e6324', skyLow: '#b5b856', orb: '#fffcc2', orbGlow: '#e8ff6b', hill1: '#3b3e17', hill2: '#1c1e0c', orbX: 150, orbY: 36, orbR: 20, accent: '#eeff66' },
  // Jun — Summer solstice glow
  { skyTop: '#16210f', skyMid: '#4f6b24', skyLow: '#9ac44d', orb: '#f5ffb8', orbGlow: '#ccff2e', hill1: '#2f4016', hill2: '#151d0b', orbX: 200, orbY: 30, orbR: 24, accent: '#ccff2e' },
  // Jul — Monsoon teal clouds
  { skyTop: '#0d191e', skyMid: '#234552', skyLow: '#4f7d8a', orb: '#dff6ff', orbGlow: '#78c9db', hill1: '#183038', hill2: '#0e1b20', orbX: 318, orbY: 34, orbR: 14, accent: '#8bd6e6' },
  // Aug — Midnight ocean dusk
  { skyTop: '#0c1324', skyMid: '#213a66', skyLow: '#4f70a3', orb: '#e3efff', orbGlow: '#7aaeff', hill1: '#172947', hill2: '#0c1629', orbX: 120, orbY: 32, orbR: 19, accent: '#8ab8ff' },
  // Sep — Early autumn amber
  { skyTop: '#21150e', skyMid: '#734020', skyLow: '#c2793c', orb: '#ffe8c7', orbGlow: '#ffaa5c', hill1: '#452613', hill2: '#21120a', orbX: 256, orbY: 46, orbR: 22, accent: '#ffb36b' },
  // Oct — Harvest copper moon
  { skyTop: '#1f1215', skyMid: '#5e2b33', skyLow: '#a65c59', orb: '#ffe0cc', orbGlow: '#f08b6e', hill1: '#3d1c22', hill2: '#1c0d10', orbX: 200, orbY: 36, orbR: 25, accent: '#f7a086' },
  // Nov — Misty pine ridge
  { skyTop: '#101a16', skyMid: '#2c4a3f', skyLow: '#648575', orb: '#e6f5ed', orbGlow: '#82d1ab', hill1: '#1d332b', hill2: '#101c17', orbX: 90, orbY: 40, orbR: 17, accent: '#8de0b8' },
  // Dec — Aurora starry night
  { skyTop: '#0b1218', skyMid: '#183036', skyLow: '#2a594d', orb: '#e9ffdf', orbGlow: '#ccff2e', hill1: '#142622', hill2: '#0c1614', orbX: 300, orbY: 28, orbR: 14, accent: '#ccff2e' },
];

export function MonthArtSVG({ month }: MonthArtSVGProps) {
  const uid = useId().replace(/:/g, '');
  const p = MONTH_PALETTES[((month % 12) + 12) % 12];

  return (
    <svg
      viewBox="0 0 360 110"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="h-full w-full select-none"
    >
      <defs>
        <linearGradient id={`ma-bg-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.skyTop} />
          <stop offset="58%" stopColor={p.skyMid} />
          <stop offset="100%" stopColor={p.skyLow} />
        </linearGradient>
        <radialGradient id={`ma-glow-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={p.orb} stopOpacity="0.95" />
          <stop offset="38%" stopColor={p.orbGlow} stopOpacity="0.4" />
          <stop offset="100%" stopColor={p.skyMid} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`ma-aurora-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#5be0a2" stopOpacity="0" />
          <stop offset="45%" stopColor="#5be0a2" stopOpacity="0.42" />
          <stop offset="75%" stopColor="#ccff2e" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#ccff2e" stopOpacity="0" />
        </linearGradient>
      </defs>

      <rect width="360" height="110" fill={`url(#ma-bg-${uid})`} />

      {/* Glow & celestial orb */}
      <circle cx={p.orbX} cy={p.orbY} r={p.orbR * 3.1} fill={`url(#ma-glow-${uid})`} />
      <circle cx={p.orbX} cy={p.orbY} r={p.orbR} fill={p.orb} opacity="0.96" />

      {/* Crescent cut for Feb (1) and Dec (11) */}
      {(month === 1 || month === 11) && (
        <circle cx={p.orbX + 7} cy={p.orbY - 5} r={p.orbR * 0.88} fill={p.skyTop} />
      )}

      {/* Subtle seasonal atmospheric accents */}
      {month === 0 && (
        <g fill="#e8f5ff" opacity="0.65">
          <circle cx="48" cy="24" r="1.4" />
          <circle cx="96" cy="40" r="1" />
          <circle cx="152" cy="18" r="1.2" />
          <circle cx="212" cy="34" r="1.5" />
          <circle cx="246" cy="16" r="1" />
          <circle cx="332" cy="44" r="1.1" />
        </g>
      )}

      {(month === 2 || month === 3) && (
        <g fill={p.accent} opacity="0.55">
          <ellipse cx="70" cy="34" rx="3" ry="1.5" transform="rotate(-24 70 34)" />
          <ellipse cx="144" cy="26" rx="2.6" ry="1.4" transform="rotate(18 144 26)" />
          <ellipse cx="198" cy="48" rx="2.4" ry="1.2" transform="rotate(-35 198 48)" />
          <ellipse cx="312" cy="30" rx="2.8" ry="1.4" transform="rotate(12 312 30)" />
        </g>
      )}

      {(month === 4 || month === 5) && (
        <g stroke="#10140a" strokeWidth="1.2" fill="none" strokeLinecap="round" opacity="0.45">
          <path d="M90 36 q3 -3 6 0 q3 -3 6 0" />
          <path d="M112 28 q2.5 -2.5 5 0 q2.5 -2.5 5 0" />
          <path d="M266 34 q3 -3 6 0 q3 -3 6 0" />
        </g>
      )}

      {month === 6 && (
        <g stroke="#cdeefa" strokeWidth="0.9" opacity="0.28" strokeLinecap="round">
          <line x1="60" y1="14" x2="48" y2="38" />
          <line x1="120" y1="8" x2="108" y2="32" />
          <line x1="184" y1="20" x2="172" y2="44" />
          <line x1="250" y1="10" x2="238" y2="34" />
        </g>
      )}

      {(month === 7 || month === 9) && (
        <g fill="#ffffff" opacity="0.55">
          <circle cx="42" cy="18" r="0.9" />
          <circle cx="88" cy="24" r="1.2" />
          <circle cx="176" cy="14" r="0.8" />
          <circle cx="240" cy="20" r="1.1" />
          <circle cx="318" cy="26" r="1" />
          <circle cx="290" cy="12" r="0.7" />
        </g>
      )}

      {month === 11 && (
        <g>
          <path
            d="M0 44 Q88 10 176 38 T360 22 L360 44 Q264 62 176 54 T0 64 Z"
            fill={`url(#ma-aurora-${uid})`}
          />
          <g fill="#ffffff" opacity="0.6">
            <circle cx="54" cy="16" r="1" />
            <circle cx="132" cy="24" r="1.2" />
            <circle cx="204" cy="14" r="0.8" />
            <circle cx="246" cy="26" r="1.1" />
          </g>
        </g>
      )}

      {/* Distinct layered terrain silhouettes per season */}
      {month % 3 === 0 && (
        <>
          <path d="M0 78 L66 48 L128 70 L204 42 L280 68 L360 50 L360 110 L0 110 Z" fill={p.hill1} opacity="0.9" />
          <path d="M0 88 Q110 66 226 86 T360 76 L360 110 L0 110 Z" fill={p.hill2} />
        </>
      )}
      {month % 3 === 1 && (
        <>
          <path d="M0 70 Q92 44 186 68 T360 58 L360 110 L0 110 Z" fill={p.hill1} opacity="0.88" />
          <path d="M0 84 Q120 62 240 82 T360 74 L360 110 L0 110 Z" fill={p.hill2} />
        </>
      )}
      {month % 3 === 2 && (
        <>
          <path d="M0 74 Q74 58 150 74 T300 62 L360 70 L360 110 L0 110 Z" fill={p.hill1} opacity="0.85" />
          <rect x="0" y="76" width="360" height="34" fill={p.hill2} opacity="0.92" />
          <g stroke={p.orb} strokeLinecap="round" opacity="0.4">
            <line x1={p.orbX - 28} y1="84" x2={p.orbX + 28} y2="84" strokeWidth="1.4" />
            <line x1={p.orbX - 18} y1="92" x2={p.orbX + 18} y2="92" strokeWidth="1.1" />
          </g>
        </>
      )}

      {/* Smooth dark fade into card surface */}
      <linearGradient id={`ma-fade-${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="55%" stopColor="#161816" stopOpacity="0" />
        <stop offset="100%" stopColor="#161816" stopOpacity="0.96" />
      </linearGradient>
      <rect width="360" height="110" fill={`url(#ma-fade-${uid})`} />
    </svg>
  );
}
