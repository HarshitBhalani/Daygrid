import { useId, useMemo, useState } from 'react';
import { Check, Sparkles, RotateCcw } from 'lucide-react';
import { usePlannerStore } from '../../store/usePlannerStore';
import { MONTH_SHORT, parseISODate, toISODate } from '../../utils/date';

interface DayCell {
  iso: string;
  label: string;
  score: number; // 0..4 intensity
  habitsDone: number;
  closed: boolean;
}

// Deterministic PRNG so the botanical tree always grows the exact same organic shape
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface BranchSeg {
  d: string;
  width: number;
  depth: number;
  order: number; // 0..1 when it appears during the year
}

interface LeafNode {
  x: number;
  y: number;
  angle: number;
  size: number;
  color: string;
  order: number; // 0..1 threshold
  isBlossom: boolean;
}

const LEAF_SHADOW = ['#1b3b26', '#21472d', '#285434'];
const LEAF_MID = ['#2f663a', '#3b7a42', '#4c8f4b'];
const LEAF_LIGHT = ['#64a64f', '#82bf56', '#a8d964'];
const BLOSSOM_COLORS = ['#ffd6e2', '#ffb8cf', '#ffebf1', '#f79cb9'];

interface TreeGeometry {
  branches: BranchSeg[];
  leaves: LeafNode[];
  blossoms: LeafNode[];
  groundPetals: { x: number; y: number; rot: number; color: string }[];
  grassBlades: string[];
}

function buildBotanicalTree(): TreeGeometry {
  const rand = mulberry32(20270101);
  const branches: BranchSeg[] = [];
  const leaves: LeafNode[] = [];
  const blossoms: LeafNode[] = [];

  function grow(
    x: number,
    y: number,
    angle: number,
    length: number,
    width: number,
    depth: number,
    maxDepth: number
  ) {
    // Organic curve midpoint
    const bend = (rand() - 0.5) * 0.24;
    const midAngle = angle + bend * 0.6;
    const endX = x + Math.cos(angle + bend) * length;
    const endY = y + Math.sin(angle + bend) * length;
    const ctrlX = x + Math.cos(midAngle) * length * 0.52;
    const ctrlY = y + Math.sin(midAngle) * length * 0.52;

    const order = (depth / maxDepth) * 0.52;
    branches.push({
      d: `M ${x.toFixed(1)} ${y.toFixed(1)} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${endX.toFixed(1)} ${endY.toFixed(1)}`,
      width,
      depth,
      order,
    });

    // Scatter organic almond/teardrop leaves near outer twigs
    if (depth >= 2) {
      const clusterCount = depth >= 4 ? 7 : depth === 3 ? 5 : 3;
      for (let i = 0; i < clusterCount; i++) {
        const spread = depth >= 4 ? 19 : 14;
        const lx = endX + (rand() - 0.5) * spread * 2;
        const ly = endY + (rand() - 0.5) * spread * 1.4 - 2;
        // Pick lighter leaves higher up (natural sunlight gradient!)
        const heightRatio = Math.max(0, Math.min(1, (190 - ly) / 145));
        const palette =
          heightRatio > 0.66
            ? LEAF_LIGHT
            : heightRatio > 0.34
              ? LEAF_MID
              : LEAF_SHADOW;
        const color = palette[Math.floor(rand() * palette.length)];
        leaves.push({
          x: lx,
          y: ly,
          angle: rand() * 360,
          size: 4.5 + rand() * 5.8,
          color,
          order: 0.1 + rand() * 0.62,
          isBlossom: false,
        });

        // Delicate 5-petal blossoms scattered naturally near the outer crown
        if (depth >= 4 && rand() < 0.24) {
          blossoms.push({
            x: lx + (rand() - 0.5) * 6,
            y: ly + (rand() - 0.5) * 6,
            angle: rand() * 72,
            size: 3.4 + rand() * 2.8,
            color: BLOSSOM_COLORS[Math.floor(rand() * BLOSSOM_COLORS.length)],
            order: 0.52 + rand() * 0.44,
            isBlossom: true,
          });
        }
      }
    }

    if (depth >= maxDepth) return;

    const childCount = depth === 0 ? 3 : depth === 1 ? 3 : rand() < 0.72 ? 2 : 3;
    for (let i = 0; i < childCount; i++) {
      const spreadRange = depth === 0 ? 0.68 : depth === 1 ? 0.85 : 0.72;
      const t = i / (childCount - 1) - 0.5;
      const nextAngle =
        angle + t * spreadRange * 1.35 + (rand() - 0.5) * 0.26 - 0.04;
      const nextLen = length * (0.68 + rand() * 0.14);
      const nextWidth = Math.max(0.9, width * (0.62 + rand() * 0.08));
      grow(endX, endY, nextAngle, nextLen, nextWidth, depth + 1, maxDepth);
    }
  }

  // Main root-to-crown growth starting upward (-PI/2)
  grow(160, 212, -Math.PI / 2 + 0.02, 54, 15, 0, 4);

  // Subtle fallen petals resting on the grassy mound
  const groundPetals = Array.from({ length: 18 }, () => ({
    x: 82 + rand() * 156,
    y: 204 + rand() * 14,
    rot: rand() * 180,
    color: BLOSSOM_COLORS[Math.floor(rand() * BLOSSOM_COLORS.length)],
  }));

  // Natural grass blades along the hill silhouette
  const grassBlades = Array.from({ length: 34 }, () => {
    const gx = 68 + rand() * 184;
    const norm = (gx - 160) / 100;
    const baseY = 212 - Math.max(0, (1 - norm * norm) * 16);
    const h = 5 + rand() * 8;
    const lean = (rand() - 0.5) * 6;
    return `M ${gx.toFixed(1)} ${baseY.toFixed(1)} Q ${(gx + lean * 0.5).toFixed(1)} ${(baseY - h * 0.6).toFixed(1)} ${(gx + lean).toFixed(1)} ${(baseY - h).toFixed(1)}`;
  });

  // Sort leaves back-to-front by Y so lighting feels rich & layered
  leaves.sort((a, b) => a.y - b.y);
  blossoms.sort((a, b) => a.y - b.y);

  return { branches, leaves, blossoms, groundPetals, grassBlades };
}

const TREE_GEO = buildBotanicalTree();

function getAllDatesInYear(year: number): string[] {
  const dates: string[] = [];
  const d = new Date(year, 0, 1);
  while (d.getFullYear() === year) {
    dates.push(toISODate(d));
    d.setDate(d.getDate() + 1);
  }
  return dates;
}

function getTreeStage(activeDays: number, totalDays = 365): {
  stage: number;
  name: string;
  ratio: number;
} {
  const ratio = Math.max(0, Math.min(1, activeDays / totalDays));
  if (activeDays <= 0) return { stage: 0, name: 'Planted seed', ratio };
  if (activeDays < 14) return { stage: 1, name: 'Fresh sprout', ratio };
  if (activeDays < 45) return { stage: 2, name: 'Young sapling', ratio };
  if (activeDays < 130) return { stage: 3, name: 'Leafy tree', ratio };
  if (activeDays < 260) return { stage: 4, name: 'Blooming canopy', ratio };
  return { stage: 5, name: `Full bloom · Day ${totalDays}`, ratio };
}

function RealisticTreeSVG({
  activeDays,
  totalDays,
}: {
  activeDays: number;
  totalDays: number;
}) {
  const uid = useId().replace(/:/g, '');
  const { stage, ratio } = getTreeStage(activeDays, totalDays);
  const progress = Math.max(0.01, Math.min(1, activeDays / totalDays));

  return (
    <svg
      viewBox="0 0 320 240"
      className="mx-auto h-56 w-full max-w-[330px] select-none sm:h-64"
      aria-label={`Botanical consistency tree at ${activeDays} of 365 days`}
    >
      <defs>
        <radialGradient id={`t-aura-${uid}`} cx="50%" cy="46%" r="48%">
          <stop offset="0%" stopColor="var(--accent)" stopOpacity={stage >= 4 ? '0.16' : '0.07'} />
          <stop offset="60%" stopColor="#2e5234" stopOpacity={stage >= 3 ? '0.08' : '0.02'} />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`t-bark-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#3c2a1e" />
          <stop offset="45%" stopColor="#694b35" />
          <stop offset="78%" stopColor="#523928" />
          <stop offset="100%" stopColor="#2e1f15" />
        </linearGradient>
        <linearGradient id={`t-ground-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3d5e37" />
          <stop offset="100%" stopColor="#1d2d1b" />
        </linearGradient>
      </defs>

      {/* Subtle warm atmospheric backdrop */}
      <circle cx="160" cy="112" r="112" fill={`url(#t-aura-${uid})`} />

      {/* Ground shadow & soft mossy mound */}
      <ellipse cx="160" cy="218" rx="108" ry="12" fill="rgba(0,0,0,0.45)" />
      <path d="M52 216 Q160 176 268 216 Z" fill={`url(#t-ground-${uid})`} />
      <path d="M88 216 Q160 190 232 216 Z" fill="#46693e" opacity="0.55" />

      {/* Delicate grass blades */}
      <g stroke="#5b8749" strokeWidth="1.2" strokeLinecap="round" fill="none" opacity="0.65">
        {TREE_GEO.grassBlades.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>

      {/* Stage 0: Seed */}
      {activeDays === 0 && (
        <g>
          <ellipse cx="160" cy="204" rx="5" ry="3.4" fill="#9a7248" />
          <ellipse cx="160" cy="203" rx="2.5" ry="1.4" fill="#d9c293" opacity="0.65" />
          <circle cx="160" cy="204" r="11" fill="var(--accent)" opacity="0.16" />
        </g>
      )}

      {/* Early sprout (days 1-13) */}
      {activeDays >= 1 && activeDays < 14 && (
        <g>
          <path
            d="M160 212 Q158 194 160 180"
            stroke="#5a7d43"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M160 184 Q146 172 138 176 Q146 188 160 186 Z"
            fill="#6aa84f"
          />
          <path
            d="M160 180 Q174 166 184 172 Q176 184 160 182 Z"
            fill="#98d45f"
          />
        </g>
      )}

      {/* Recursive organic botanical tree (scales & fills smoothly with progress) */}
      {activeDays >= 14 && (
        <g
          style={{
            transformOrigin: '160px 214px',
            transform: `scale(${0.48 + ratio * 0.52})`,
            transition: 'transform 360ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {/* Tapered roots flaring gently into the moss */}
          <path
            d="M148 214 Q152 204 154 196 L166 196 Q168 204 172 214 Q165 216 160 216 Q155 216 148 214 Z"
            fill={`url(#t-bark-${uid})`}
          />
          <path
            d="M151 212 Q142 214 134 218"
            stroke="#463122"
            strokeWidth="4.2"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M169 212 Q178 214 186 218"
            stroke="#3a281c"
            strokeWidth="3.8"
            strokeLinecap="round"
            fill="none"
          />

          {/* Recursive tapered curving branches */}
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            {TREE_GEO.branches.map((br, i) => {
              const show = progress >= br.order;
              return (
                <path
                  key={i}
                  d={br.d}
                  stroke={br.depth <= 1 ? `url(#t-bark-${uid})` : '#543b29'}
                  strokeWidth={br.width}
                  style={{
                    opacity: show ? 1 : 0,
                    transition: 'opacity 260ms ease',
                  }}
                />
              );
            })}
          </g>

          {/* Subtle bark highlight strokes on main trunk */}
          <path
            d="M157 206 Q158 184 158 166"
            stroke="rgba(255,230,200,0.14)"
            strokeWidth="1.6"
            strokeLinecap="round"
            fill="none"
          />

          {/* Hundreds of real oriented almond/teardrop leaves (zero lollipop circles!) */}
          <g>
            {TREE_GEO.leaves.map((lf, i) => {
              if (progress < lf.order) return null;
              return (
                <path
                  key={i}
                  d={`M 0 0 C ${lf.size * 0.45} ${-lf.size * 0.42}, ${lf.size * 0.95} ${-lf.size * 0.2}, ${lf.size * 1.15} 0 C ${lf.size * 0.95} ${lf.size * 0.2}, ${lf.size * 0.45} ${lf.size * 0.42}, 0 0 Z`}
                  fill={lf.color}
                  opacity={0.92}
                  transform={`translate(${lf.x.toFixed(1)}, ${lf.y.toFixed(1)}) rotate(${lf.angle.toFixed(0)})`}
                />
              );
            })}
          </g>

          {/* Real delicate 5-petal sakura blossoms */}
          <g>
            {TREE_GEO.blossoms.map((bl, i) => {
              if (progress < bl.order) return null;
              const s = bl.size;
              return (
                <g
                  key={i}
                  transform={`translate(${bl.x.toFixed(1)}, ${bl.y.toFixed(1)}) rotate(${bl.angle.toFixed(0)})`}
                >
                  {[0, 72, 144, 216, 288].map((deg) => (
                    <ellipse
                      key={deg}
                      cx={s * 0.58}
                      cy={0}
                      rx={s * 0.55}
                      ry={s * 0.34}
                      fill={bl.color}
                      transform={`rotate(${deg})`}
                      opacity="0.94"
                    />
                  ))}
                  <circle cx="0" cy="0" r={s * 0.22} fill="#f6d27a" />
                </g>
              );
            })}
          </g>
        </g>
      )}

      {/* Fallen petals resting softly on ground in blooming stages */}
      {activeDays >= 200 && (
        <g opacity={Math.min(0.9, (activeDays - 190) / 100)}>
          {TREE_GEO.groundPetals.map((pt, i) => (
            <ellipse
              key={i}
              cx={pt.x}
              cy={pt.y}
              rx="2.8"
              ry="1.3"
              fill={pt.color}
              transform={`rotate(${pt.rot.toFixed(0)} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`}
            />
          ))}
        </g>
      )}
    </svg>
  );
}

export function ConsistencyTreeCard() {
  const data = usePlannerStore((s) => s.data);
  const getHabitStreak = usePlannerStore((s) => s.getHabitStreak);
  const selectedDate = usePlannerStore((s) => s.selectedDate);
  const activeYear = parseISODate(selectedDate).getFullYear();

  const [previewDay, setPreviewDay] = useState<number | null>(null);
  const [hoveredCell, setHoveredCell] = useState<DayCell | null>(null);

  const yearDates = useMemo(() => getAllDatesInYear(activeYear), [activeYear]);
  const totalDays = yearDates.length;

  const { cells, activeDaysCount, totalPages, totalTrainingHours, closedDays } =
    useMemo(() => {
      const habitsTotal = Math.max(1, data.habits.length);
      let activeCount = 0;
      let pagesSum = 0;
      let trainingMinSum = 0;
      let closedCount = 0;

      const built: DayCell[] = yearDates.map((iso) => {
        const entry = data.days[iso];
        const d = parseISODate(iso);
        const label = `${d.getDate()} ${MONTH_SHORT[d.getMonth()]}`;
        if (!entry) {
          return { iso, label, score: 0, habitsDone: 0, closed: false };
        }
        const habitsDone = data.habits.filter((h) =>
          entry.completedHabitIds.includes(h.id)
        ).length;
        const hasActivity =
          habitsDone > 0 ||
          entry.top3.some((t) => t.done) ||
          entry.trainingDone ||
          entry.pagesRead > 0 ||
          entry.water > 0 ||
          entry.closed;

        if (hasActivity) activeCount += 1;
        pagesSum += entry.pagesRead || 0;
        trainingMinSum += entry.trainingMinutes
          ? entry.trainingMinutes
          : entry.trainingDone
            ? 45
            : 0;
        if (entry.closed) closedCount += 1;

        let score = 0;
        if (hasActivity) {
          const habitRatio = data.habits.length > 0 ? habitsDone / habitsTotal : 0;
          if (entry.closed || habitRatio >= 0.99) score = 4;
          else if (habitRatio >= 0.6 || entry.trainingDone) score = 3;
          else if (habitRatio >= 0.25 || entry.pagesRead >= 10) score = 2;
          else score = 1;
        }
        return { iso, label, score, habitsDone, closed: Boolean(entry.closed) };
      });

      return {
        cells: built,
        activeDaysCount: activeCount,
        totalPages: pagesSum,
        totalTrainingHours: Math.round((trainingMinSum / 60) * 10) / 10,
        closedDays: closedCount,
      };
    }, [data, yearDates]);

  const currentStreak = getHabitStreak(selectedDate);
  const displayedDays = previewDay !== null ? previewDay : activeDaysCount;
  const stageMeta = getTreeStage(displayedDays, totalDays);
  const booksFinished = Math.floor(totalPages / 200);

  const firstDayOffset = useMemo(
    () => parseISODate(`${activeYear}-01-01`).getDay(),
    [activeYear]
  );

  const columns = useMemo(() => {
    const padded: (DayCell | null)[] = [
      ...Array(firstDayOffset).fill(null),
      ...cells,
    ];
    const cols: (DayCell | null)[][] = [];
    for (let i = 0; i < padded.length; i += 7) {
      cols.push(padded.slice(i, i + 7));
    }
    return cols;
  }, [cells, firstDayOffset]);

  const badges = [
    { label: 'First day', earned: activeDaysCount >= 1 },
    { label: 'One whole week', earned: activeDaysCount >= 7 || currentStreak >= 7 },
    { label: 'Habit formed', earned: activeDaysCount >= 21 || currentStreak >= 21 },
    { label: 'Centurion', earned: activeDaysCount >= 100 },
    { label: 'Halfway (183d)', earned: activeDaysCount >= 183 },
    { label: `Full ${totalDays}`, earned: activeDaysCount >= totalDays },
  ];

  const getCellOpacity = (score: number, idxInYear: number) => {
    if (previewDay !== null) {
      if (idxInYear < previewDay) {
        const wave = ((idxInYear * 17) % 4) + 1;
        return wave === 1 ? 0.35 : wave === 2 ? 0.55 : wave === 3 ? 0.78 : 1;
      }
      return 0;
    }
    if (score === 0) return 0;
    if (score === 1) return 0.32;
    if (score === 2) return 0.55;
    if (score === 3) return 0.78;
    return 1;
  };

  return (
    <section className="rounded-3xl border border-white/[0.08] bg-[#161816] p-5 sm:p-6">
      {/* Header row */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
            <Sparkles className="h-3.5 w-3.5" /> Consistency tree · {activeYear}
          </p>
          <p className="mt-0.5 text-xs text-[#9aa09a]">
            Every day you show up grows your branches, leaves &amp; blossoms.
          </p>
        </div>
        {previewDay !== null && (
          <button
            type="button"
            onClick={() => setPreviewDay(null)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--accent)]"
          >
            <RotateCcw className="h-3 w-3" /> Back to real progress ({activeDaysCount})
          </button>
        )}
      </div>

      {/* Main 3-col visual */}
      <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12">
        <div className="text-center md:col-span-3 md:text-left">
          <p className="font-display text-5xl font-black leading-none text-white sm:text-6xl">
            Day {displayedDays}
          </p>
          <p className="mt-1.5 text-sm font-semibold text-[var(--accent)]">
            {stageMeta.name}
          </p>
          <p className="mt-1 text-xs text-[#8b918b]">
            {previewDay !== null
              ? 'Previewing growth stage'
              : `${currentStreak} day current streak`}
          </p>
        </div>

        <div className="md:col-span-6">
          <RealisticTreeSVG activeDays={displayedDays} totalDays={totalDays} />
        </div>

        <div className="grid grid-cols-3 gap-2 text-center md:col-span-3 md:grid-cols-1 md:gap-3 md:text-right">
          <div>
            <p className="font-display text-3xl font-black leading-none text-white sm:text-4xl">
              {booksFinished > 0 ? booksFinished : totalPages}
            </p>
            <p className="mt-0.5 text-[11px] text-[#9aa09a]">
              {booksFinished > 0 ? 'books finished' : 'pages read'}
            </p>
          </div>
          <div>
            <p className="font-display text-3xl font-black leading-none text-white sm:text-4xl">
              {totalTrainingHours}
            </p>
            <p className="mt-0.5 text-[11px] text-[#9aa09a]">hours moved</p>
          </div>
          <div>
            <p className="font-display text-3xl font-black leading-none text-white sm:text-4xl">
              {closedDays > 0 ? closedDays : activeDaysCount}
            </p>
            <p className="mt-0.5 text-[11px] text-[#9aa09a]">
              {closedDays > 0 ? 'days closed' : 'active days'}
            </p>
          </div>
        </div>
      </div>

      {/* 365-Day Contribution Heatmap */}
      <div className="mt-5 rounded-2xl border border-white/[0.06] bg-[#101210] p-3 sm:p-4">
        <div className="mb-2 flex items-center justify-between text-[10px] font-medium text-[#7e857e]">
          <span>
            {hoveredCell
              ? `${hoveredCell.label} · ${hoveredCell.score > 0 ? `${hoveredCell.habitsDone} habits${hoveredCell.closed ? ' · closed' : ''}` : 'No activity yet'}`
              : `Jan – Dec ${activeYear} · Hover any day`}
          </span>
          <span className="inline-flex items-center gap-1">
            Less
            {[0, 0.32, 0.55, 0.78, 1].map((op, i) => (
              <span
                key={i}
                style={
                  op === 0
                    ? undefined
                    : { backgroundColor: 'var(--accent)', opacity: op }
                }
                className={`h-2.5 w-2.5 rounded-[3px] ${op === 0 ? 'bg-[#222622]' : ''}`}
              />
            ))}
            More
          </span>
        </div>

        <div className="overflow-x-auto pb-1">
          <div className="flex w-max gap-[3px] sm:w-full sm:justify-between">
            {columns.map((col, colIdx) => (
              <div key={colIdx} className="flex flex-col gap-[3px]">
                {col.map((cell, rowIdx) => {
                  if (!cell) {
                    return <span key={rowIdx} className="h-[11px] w-[11px]" />;
                  }
                  const idxInYear = colIdx * 7 + rowIdx - firstDayOffset;
                  const op = getCellOpacity(cell.score, Math.min(totalDays, idxInYear));
                  return (
                    <span
                      key={cell.iso}
                      onMouseEnter={() => setHoveredCell(cell)}
                      onMouseLeave={() => setHoveredCell(null)}
                      style={
                        op > 0
                          ? { backgroundColor: 'var(--accent)', opacity: op }
                          : undefined
                      }
                      className={`h-[11px] w-[11px] rounded-[3px] transition-colors ${
                        op === 0 ? 'bg-[#1f231f]' : ''
                      }`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Year Growth Scrubber Slider */}
      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-[11px]">
          <span className="font-semibold text-[#9aa09a]">
            Slide to preview your tree growing
          </span>
          <span className="tabular-nums font-bold text-[var(--accent)]">
            {displayedDays} / {totalDays} days
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={totalDays}
          value={displayedDays}
          onChange={(e) => setPreviewDay(Number(e.target.value))}
          aria-label="Preview consistency tree growth"
          className="accent-slider w-full"
        />
      </div>

      {/* Milestone Badges */}
      <div className="mt-4 flex flex-wrap gap-2">
        {badges.map((b) => (
          <span
            key={b.label}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
              b.earned
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-white/[0.08] bg-[#1c1f1c] text-[#7c837c]'
            }`}
          >
            {b.earned && <Check className="h-3 w-3 stroke-[3]" />}
            {b.label}
          </span>
        ))}
      </div>
    </section>
  );
}
