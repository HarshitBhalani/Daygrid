import { useId } from 'react';
import type { GoalArtKind } from '../../types/planner';

interface GoalArtSVGProps {
  kind: GoalArtKind;
  className?: string;
}

export function GoalArtSVG({ kind, className = '' }: GoalArtSVGProps) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg
      viewBox="0 0 400 220"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className={`h-full w-full select-none ${className}`}
    >
      <defs>
        <linearGradient id={`ga-bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--sky-top)" />
          <stop offset="60%" stopColor="var(--sky-mid)" />
          <stop offset="100%" stopColor="var(--sky-hill-3)" />
        </linearGradient>
        <radialGradient id={`ga-sun-${uid}`} cx="50%" cy="55%" r="48%">
          <stop offset="0%" stopColor="var(--sky-sun)" stopOpacity="0.95" />
          <stop offset="45%" stopColor="var(--sky-sun-glow)" stopOpacity="0.32" />
          <stop offset="100%" stopColor="var(--sky-mid)" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="400" height="220" fill={`url(#ga-bg-${uid})`} />
      <circle cx="240" cy="112" r="105" fill={`url(#ga-sun-${uid})`} />

      {/* Subtle ambient dots */}
      <g fill="#ffffff" opacity="0.4">
        <circle cx="54" cy="38" r="1.4" />
        <circle cx="118" cy="28" r="1" />
        <circle cx="348" cy="48" r="1.5" />
        <circle cx="310" cy="24" r="0.9" />
      </g>

      {kind === 'launch' && (
        <g>
          {/* Orb behind laptop */}
          <circle cx="215" cy="112" r="52" fill="var(--sky-sun)" opacity="0.88" />
          {/* Laptop base */}
          <rect x="108" y="96" width="166" height="96" rx="10" fill="#131712" stroke="rgba(255,255,255,0.16)" strokeWidth="2" />
          <rect x="126" y="114" width="62" height="8" rx="4" fill="var(--sky-low)" opacity="0.55" />
          <rect x="126" y="130" width="44" height="6" rx="3" fill="var(--sky-low)" opacity="0.35" />
          <rect x="126" y="146" width="76" height="22" rx="6" fill="var(--sky-hill-1)" opacity="0.7" />
          <rect x="92" y="190" width="198" height="12" rx="6" fill="#1b2019" />
          {/* Rocket */}
          <g transform="translate(268, 22)">
            <path d="M28 0 C48 28 50 74 42 106 L14 106 C6 74 8 28 28 0 Z" fill="#232920" stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" />
            <path d="M28 0 C38 14 43 28 45 40 L11 40 C13 28 18 14 28 0 Z" fill="var(--accent)" opacity="0.88" />
            <circle cx="28" cy="58" r="10" fill="#121512" stroke="var(--sky-sun)" strokeWidth="2.5" />
            <path d="M12 86 L-4 114 L15 104 Z" fill="#1b2019" />
            <path d="M44 86 L60 114 L41 104 Z" fill="#1b2019" />
            <ellipse cx="28" cy="120" rx="14" ry="18" fill="var(--accent)" opacity="0.35" />
          </g>
        </g>
      )}

      {kind === 'growth' && (
        <g>
          <circle cx="305" cy="72" r="38" fill="var(--sky-sun)" opacity="0.86" />
          <g stroke="rgba(255,255,255,0.08)" strokeWidth="1">
            <line x1="40" y1="60" x2="360" y2="60" />
            <line x1="40" y1="104" x2="360" y2="104" />
            <line x1="40" y1="148" x2="360" y2="148" />
          </g>
          <rect x="86" y="138" width="38" height="82" rx="6" fill="var(--sky-hill-1)" opacity="0.85" />
          <rect x="148" y="112" width="38" height="108" rx="6" fill="var(--sky-hill-1)" opacity="0.92" />
          <rect x="210" y="92" width="38" height="128" rx="6" fill="var(--sky-low)" opacity="0.6" />
          <rect x="272" y="64" width="38" height="156" rx="6" fill="var(--sky-low)" opacity="0.78" />
          <path d="M52 172 L120 132 L182 116 L248 88 L354 34" fill="none" stroke="var(--sky-sun)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M332 30 L356 32 L348 56" fill="none" stroke="var(--sky-sun)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="120" cy="132" r="5" fill="#fff" />
          <circle cx="182" cy="116" r="5" fill="#fff" />
          <circle cx="248" cy="88" r="5" fill="#fff" />
        </g>
      )}

      {kind === 'mountains' && (
        <g>
          <circle cx="245" cy="94" r="46" fill="var(--sky-sun)" opacity="0.92" />
          <path d="M0 176 L88 92 L162 152 L248 68 L338 148 L400 108 L400 220 L0 220 Z" fill="var(--sky-hill-1)" />
          <path d="M0 190 L110 128 L208 184 L318 116 L400 172 L400 220 L0 220 Z" fill="var(--sky-hill-3)" />
          <rect x="74" y="54" width="252" height="132" rx="16" fill="none" stroke="var(--accent)" strokeWidth="3" opacity="0.22" />
        </g>
      )}

      {kind === 'stage' && (
        <g>
          <polygon points="200,0 90,220 310,220" fill="var(--sky-sun)" opacity="0.16" />
          <circle cx="200" cy="78" r="34" fill="var(--sky-sun)" opacity="0.7" />
          <rect x="190" y="76" width="20" height="44" rx="10" fill="#181c17" stroke="var(--accent)" strokeWidth="2" />
          <line x1="200" y1="120" x2="200" y2="178" stroke="#181c17" strokeWidth="5" />
          <rect x="172" y="176" width="56" height="8" rx="4" fill="#181c17" />
          <rect x="0" y="182" width="400" height="38" fill="var(--sky-hill-3)" />
        </g>
      )}

      {kind === 'fitness' && (
        <g>
          <circle cx="295" cy="78" r="40" fill="var(--sky-sun)" opacity="0.82" />
          <path d="M0 162 Q100 132 200 162 T400 148 L400 220 L0 220 Z" fill="var(--sky-hill-2)" />
          <path d="M20 198 C120 156 260 156 380 186" fill="none" stroke="var(--accent)" strokeWidth="4" strokeDasharray="10 8" strokeLinecap="round" opacity="0.75" />
          <path d="M126 144 Q210 100 320 134" fill="none" stroke="#ffffff" strokeWidth="2" opacity="0.3" />
        </g>
      )}

      {kind === 'car' && (
        <g>
          <circle cx="290" cy="82" r="44" fill="var(--sky-sun)" opacity="0.75" />
          <rect x="0" y="168" width="400" height="52" fill="var(--sky-hill-3)" />
          <path d="M84 156 L112 156 L138 122 C152 108 186 106 232 106 C268 106 292 122 308 140 L330 146 C338 148 340 156 336 164 L82 164 Z" fill="#161916" stroke="rgba(255,255,255,0.22)" strokeWidth="2" />
          <circle cx="136" cy="166" r="18" fill="#0d0f0d" stroke="var(--accent)" strokeWidth="3" />
          <circle cx="282" cy="166" r="18" fill="#0d0f0d" stroke="var(--accent)" strokeWidth="3" />
          <line x1="20" y1="186" x2="380" y2="186" stroke="var(--accent)" strokeWidth="2" strokeDasharray="16 14" opacity="0.4" />
        </g>
      )}

      {kind === 'books' && (
        <g>
          <circle cx="270" cy="76" r="38" fill="var(--sky-sun)" opacity="0.78" />
          <rect x="112" y="148" width="176" height="22" rx="6" fill="var(--sky-low)" opacity="0.8" />
          <rect x="128" y="124" width="144" height="22" rx="6" fill="#232822" stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" />
          <rect x="142" y="100" width="118" height="22" rx="6" fill="var(--accent)" opacity="0.8" />
          <rect x="0" y="170" width="400" height="50" fill="var(--sky-hill-3)" />
        </g>
      )}

      {kind === 'calm' && (
        <g>
          <circle cx="200" cy="108" r="52" fill="var(--sky-sun)" opacity="0.9" />
          <path d="M0 150 Q120 128 240 150 T400 144 L400 220 L0 220 Z" fill="var(--sky-hill-2)" />
          <rect x="0" y="156" width="400" height="64" fill="var(--sky-water)" />
          <line x1="145" y1="170" x2="255" y2="170" stroke="var(--sky-sun)" strokeWidth="2.5" opacity="0.55" strokeLinecap="round" />
          <line x1="168" y1="184" x2="232" y2="184" stroke="var(--sky-sun)" strokeWidth="2" opacity="0.35" strokeLinecap="round" />
        </g>
      )}

    </svg>
  );
}
