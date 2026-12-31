import { useEffect, useMemo, useRef, useState } from 'react';
import {
  geoNaturalEarth1,
  geoOrthographic,
  geoPath,
  geoGraticule10,
  geoDistance,
} from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { FeatureCollection } from 'geojson';
import worldAtlas from 'world-atlas/countries-110m.json';
import { Globe, Map as MapIcon, MapPin, Plus, Trash2 } from 'lucide-react';
import { usePlannerStore } from '../../store/usePlannerStore';
import { findLocalCity, QUICK_ADD_CITIES } from '../../data/cities';

const COUNTRIES = feature(
  worldAtlas as unknown as Topology<{ countries: GeometryCollection }>,
  (worldAtlas as unknown as Topology<{ countries: GeometryCollection }>).objects
    .countries
) as unknown as FeatureCollection;

const GRATICULE = geoGraticule10();

const GLOBE_SIZE = 340;
const GLOBE_RADIUS = 152;
const MAP_W = 860;
const MAP_H = 440;

export function PlacesCard() {
  const data = usePlannerStore((s) => s.data);
  const addPlace = usePlannerStore((s) => s.addPlace);
  const togglePlaceStatus = usePlannerStore((s) => s.togglePlaceStatus);
  const deletePlace = usePlannerStore((s) => s.deletePlace);
  const notify = usePlannerStore((s) => s.notify);

  const [viewMode, setViewMode] = useState<'globe' | 'map'>('globe');
  const [name, setName] = useState('');
  const [country, setCountry] = useState('');
  const [status, setStatus] = useState<'visited' | 'wishlist'>('wishlist');
  const [searching, setSearching] = useState(false);

  // Globe rotation: [lambda (lng), phi (lat)] — starts centered near India/Eurasia
  const [rotation, setRotation] = useState<[number, number]>([-74, -20]);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [hoveredCountry, setHoveredCountry] = useState<{
    name: string;
    x: number;
    y: number;
  } | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const autoSpinPausedUntilRef = useRef(0);

  const updateCountryHover = (e: React.MouseEvent<SVGPathElement>, countryName: string) => {
    const rect = mapContainerRef.current?.getBoundingClientRect();
    if (!rect || !countryName) return;
    setHoveredCountry({
      name: countryName,
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  // Gentle auto-spin when idle on Globe mode
  useEffect(() => {
    if (viewMode !== 'globe') return;
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(50, now - lastTime);
      lastTime = now;
      if (!draggingRef.current && now > autoSpinPausedUntilRef.current) {
        setRotation(([lng, lat]) => [(lng + dt * 0.008) % 360, lat]);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [viewMode]);

  const globeProjection = useMemo(
    () =>
      geoOrthographic()
        .scale(GLOBE_RADIUS)
        .translate([GLOBE_SIZE / 2, GLOBE_SIZE / 2])
        .clipAngle(90)
        .rotate([rotation[0], rotation[1], 0]),
    [rotation]
  );

  const globePath = useMemo(() => geoPath(globeProjection), [globeProjection]);

  const flatProjection = useMemo(
    () =>
      geoNaturalEarth1()
        .fitExtent(
          [
            [12, 12],
            [MAP_W - 12, MAP_H - 12],
          ],
          { type: 'Sphere' }
        ),
    []
  );

  const flatPath = useMemo(() => geoPath(flatProjection), [flatProjection]);

  const centerOnPlace = (lat: number, lng: number) => {
    autoSpinPausedUntilRef.current = performance.now() + 5000;
    setRotation([-lng, Math.max(-65, Math.min(65, -lat))]);
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    draggingRef.current = true;
    autoSpinPausedUntilRef.current = performance.now() + 4000;
    lastPosRef.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingRef.current || !lastPosRef.current) return;
    const dx = e.clientX - lastPosRef.current.x;
    const dy = e.clientY - lastPosRef.current.y;
    lastPosRef.current = { x: e.clientX, y: e.clientY };
    setRotation(([lng, lat]) => [
      lng + dx * 0.42,
      Math.max(-68, Math.min(68, lat - dy * 0.42)),
    ]);
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
    lastPosRef.current = null;
    autoSpinPausedUntilRef.current = performance.now() + 2600;
  };

  const visitedCount = data.places.filter((p) => p.status === 'visited').length;
  const wishlistCount = data.places.filter((p) => p.status === 'wishlist').length;

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;

    const local = findLocalCity(trimmed);
    const alreadyExists = data.places.some(
      (p) => p.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (alreadyExists) {
      notify({
        title: `${trimmed} is already pinned`,
        message: 'Tap its pill below to fly there or toggle Visited / Going.',
        kind: 'reminder',
      });
      setName('');
      return;
    }
    if (local) {
      addPlace({
        name: trimmed,
        country: country.trim() || local.country,
        lat: local.lat,
        lng: local.lng,
        status,
      });
      centerOnPlace(local.lat, local.lng);
      setName('');
      setCountry('');
      return;
    }

    // Online fallback via OpenStreetMap Nominatim for any other real city
    setSearching(true);
    try {
      const q = encodeURIComponent(
        country.trim() ? `${trimmed}, ${country.trim()}` : trimmed
      );
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${q}`
      );
      const results = (await res.json()) as {
        lat: string;
        lon: string;
        display_name?: string;
      }[];
      if (results?.[0]) {
        const lat = parseFloat(results[0].lat);
        const lng = parseFloat(results[0].lon);
        const parts = (results[0].display_name || '').split(',');
        const inferredCountry =
          country.trim() || parts[parts.length - 1]?.trim() || 'World';
        addPlace({ name: trimmed, country: inferredCountry, lat, lng, status });
        centerOnPlace(lat, lng);
        setName('');
        setCountry('');
        return;
      }
      notify({
        title: 'City not found',
        message: 'Try adding the country name or pick a nearby major city.',
        kind: 'reminder',
      });
    } catch {
      notify({
        title: 'Offline lookup unavailable',
        message: 'Try a major city name or connect to the internet to look up coordinates.',
        kind: 'reminder',
      });
    } finally {
      setSearching(false);
    }
  };

  const centerCoord: [number, number] = [-rotation[0], -rotation[1]];

  return (
    <section className="rounded-3xl border border-white/[0.07] bg-[#161816] p-5">
      {/* Header + Globe/Map toggle */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-[var(--accent)]" />
          <div>
            <h3 className="text-base font-bold text-white">Places</h3>
            <p className="text-xs text-[#8b918b]">
              {visitedCount} visited · {wishlistCount} going
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-3 text-[11px] font-semibold sm:flex">
            <span className="inline-flex items-center gap-1.5 text-[var(--accent)]">
              <span className="h-2 w-2 rounded-full bg-[var(--accent)]" /> Visited
            </span>
            <span className="inline-flex items-center gap-1.5 text-white/80">
              <span className="h-2 w-2 rounded-full border border-white bg-[#161816]" /> Going
            </span>
          </div>

          <div className="inline-flex rounded-full border border-white/10 bg-[#1e211e] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('globe')}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                viewMode === 'globe'
                  ? 'bg-[var(--accent)] text-[var(--accent-text)]'
                  : 'text-[#9ea49e] hover:text-white'
              }`}
            >
              <Globe className="h-3 w-3" /> Globe
            </button>
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                viewMode === 'map'
                  ? 'bg-[var(--accent)] text-[var(--accent-text)]'
                  : 'text-[#9ea49e] hover:text-white'
              }`}
            >
              <MapIcon className="h-3 w-3" /> Map
            </button>
          </div>
        </div>
      </div>

      {/* Real Natural Earth Globe / Flat Map */}
      <div
        ref={mapContainerRef}
        onMouseLeave={() => setHoveredCountry(null)}
        className="relative overflow-hidden rounded-2xl border border-white/[0.06] bg-[#0d100d]"
      >
        {hoveredCountry && (
          <div
            style={{
              left: Math.min(
                (mapContainerRef.current?.clientWidth ?? 300) - 140,
                Math.max(12, hoveredCountry.x + 12)
              ),
              top: Math.max(10, hoveredCountry.y - 36),
            }}
            className="pointer-events-none absolute z-30 rounded-full border border-[var(--accent)]/50 bg-[#141714]/95 px-3 py-1 text-[11px] font-bold text-white shadow-lg shadow-black/60 backdrop-blur-md"
          >
            {hoveredCountry.name}
          </div>
        )}
        {viewMode === 'globe' ? (
          <div className="flex flex-col items-center justify-center px-2 py-4">
            <svg
              viewBox={`0 0 ${GLOBE_SIZE} ${GLOBE_SIZE}`}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="h-[290px] w-full max-w-[340px] cursor-grab touch-none select-none active:cursor-grabbing sm:h-[330px]"
            >
              <defs>
                <radialGradient id="globe-ocean" cx="38%" cy="32%" r="72%">
                  <stop offset="0%" stopColor="var(--sky-mid)" stopOpacity="0.45" />
                  <stop offset="65%" stopColor="var(--sky-top)" stopOpacity="0.92" />
                  <stop offset="100%" stopColor="#080a08" stopOpacity="1" />
                </radialGradient>
                <radialGradient id="globe-halo" cx="50%" cy="50%" r="50%">
                  <stop offset="78%" stopColor="var(--accent)" stopOpacity="0" />
                  <stop offset="93%" stopColor="var(--accent)" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Soft atmospheric glow */}
              <circle
                cx={GLOBE_SIZE / 2}
                cy={GLOBE_SIZE / 2}
                r={GLOBE_RADIUS + 18}
                fill="url(#globe-halo)"
              />

              {/* Sphere ocean */}
              <circle
                cx={GLOBE_SIZE / 2}
                cy={GLOBE_SIZE / 2}
                r={GLOBE_RADIUS}
                fill="url(#globe-ocean)"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="1"
              />

              {/* Graticule lines */}
              <path
                d={globePath(GRATICULE) ?? ''}
                fill="none"
                stroke="rgba(255,255,255,0.06)"
                strokeWidth="0.6"
              />

              {/* Accurate real-world countries */}
              <g>
                {COUNTRIES.features.map((feat, i) => {
                  const cName = String(
                    (feat.properties as { name?: string } | null)?.name ?? ''
                  );
                  const isActive = hoveredCountry?.name === cName && cName.length > 0;
                  return (
                    <path
                      key={(feat.id as string | number | undefined) ?? i}
                      d={globePath(feat) ?? ''}
                      fill={isActive ? 'var(--accent-soft)' : '#262c25'}
                      stroke={isActive ? 'var(--accent)' : 'rgba(255,255,255,0.16)'}
                      strokeWidth={isActive ? 1.1 : 0.55}
                      onMouseMove={(e) => updateCountryHover(e, cName)}
                      onMouseLeave={() => setHoveredCountry(null)}
                      onClick={() => {
                        if (cName && !draggingRef.current) {
                          setCountry(cName);
                        }
                      }}
                      className="cursor-pointer transition-colors duration-100"
                    />
                  );
                })}
              </g>

              {/* Front-hemisphere pins */}
              {data.places.map((p) => {
                const dist = geoDistance([p.lng, p.lat], centerCoord);
                if (dist > Math.PI / 2 - 0.02) return null;
                const pt = globeProjection([p.lng, p.lat]);
                if (!pt) return null;
                const isVisited = p.status === 'visited';
                const isHovered = hoveredId === p.id;
                return (
                  <g
                    key={p.id}
                    onMouseEnter={() => setHoveredId(p.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onClick={(e) => {
                      e.stopPropagation();
                      togglePlaceStatus(p.id);
                    }}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={pt[0]}
                      cy={pt[1]}
                      r={isHovered ? 12 : 9}
                      fill={isVisited ? 'var(--accent)' : '#ffffff'}
                      opacity="0.24"
                    />
                    <circle
                      cx={pt[0]}
                      cy={pt[1]}
                      r={isHovered ? 5.2 : 4}
                      fill={isVisited ? 'var(--accent)' : '#0d100d'}
                      stroke={isVisited ? 'var(--accent)' : '#ffffff'}
                      strokeWidth="1.8"
                    />
                    <text
                      x={pt[0] + 8}
                      y={pt[1] + 3.5}
                      fontSize="10"
                      fontWeight="700"
                      fill="#ffffff"
                      style={{ paintOrder: 'stroke', stroke: '#0d100d', strokeWidth: 3 }}
                    >
                      {p.name}
                    </text>
                  </g>
                );
              })}
            </svg>
            <p className="mt-1 text-[11px] text-[#757c75]">
              Drag to spin the globe · Tap a city pill to fly there
            </p>
          </div>
        ) : (
          <div className="p-2 sm:p-3">
            <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} className="h-auto w-full select-none">
              <defs>
                <linearGradient id="flat-ocean" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--sky-top)" stopOpacity="0.65" />
                  <stop offset="100%" stopColor="#0a0c0a" stopOpacity="0.95" />
                </linearGradient>
              </defs>

              {/* Natural Earth ocean outline */}
              <path
                d={flatPath({ type: 'Sphere' }) ?? ''}
                fill="url(#flat-ocean)"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="1"
              />

              {/* Latitude / longitude grid */}
              <path
                d={flatPath(GRATICULE) ?? ''}
                fill="none"
                stroke="rgba(255,255,255,0.06)"
                strokeWidth="0.6"
              />

              {/* Real country shapes */}
              <g>
                {COUNTRIES.features.map((feat, i) => {
                  const cName = String(
                    (feat.properties as { name?: string } | null)?.name ?? ''
                  );
                  const isActive = hoveredCountry?.name === cName && cName.length > 0;
                  return (
                    <path
                      key={(feat.id as string | number | undefined) ?? i}
                      d={flatPath(feat) ?? ''}
                      fill={isActive ? 'var(--accent-soft)' : '#252b24'}
                      stroke={isActive ? 'var(--accent)' : 'rgba(255,255,255,0.16)'}
                      strokeWidth={isActive ? 1.1 : 0.6}
                      onMouseMove={(e) => updateCountryHover(e, cName)}
                      onMouseLeave={() => setHoveredCountry(null)}
                      onClick={() => {
                        if (cName) setCountry(cName);
                      }}
                      className="cursor-pointer transition-colors duration-100"
                    />
                  );
                })}
              </g>

              {/* Pins */}
              {data.places.map((p) => {
                const pt = flatProjection([p.lng, p.lat]);
                if (!pt) return null;
                const isVisited = p.status === 'visited';
                const isHovered = hoveredId === p.id;
                return (
                  <g
                    key={p.id}
                    onMouseEnter={() => setHoveredId(p.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onClick={() => togglePlaceStatus(p.id)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={pt[0]}
                      cy={pt[1]}
                      r={isHovered ? 13 : 9}
                      fill={isVisited ? 'var(--accent)' : '#ffffff'}
                      opacity="0.22"
                    />
                    <circle
                      cx={pt[0]}
                      cy={pt[1]}
                      r={isHovered ? 6 : 4.6}
                      fill={isVisited ? 'var(--accent)' : '#0d100d'}
                      stroke={isVisited ? 'var(--accent)' : '#ffffff'}
                      strokeWidth="2"
                    />
                    <text
                      x={pt[0] + 9}
                      y={pt[1] + 4}
                      fontSize="12"
                      fontWeight="700"
                      fill="#ffffff"
                      style={{ paintOrder: 'stroke', stroke: '#0d100d', strokeWidth: 3.5 }}
                    >
                      {p.name}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        )}
      </div>

      {/* Mobile legend */}
      <div className="mt-2.5 flex items-center gap-4 text-[11px] font-semibold sm:hidden">
        <span className="inline-flex items-center gap-1.5 text-[var(--accent)]">
          <span className="h-2 w-2 rounded-full bg-[var(--accent)]" /> Visited
        </span>
        <span className="inline-flex items-center gap-1.5 text-white/80">
          <span className="h-2 w-2 rounded-full border border-white bg-[#161816]" /> Going
        </span>
      </div>

      {/* Added places pills */}
      {data.places.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {data.places.map((p) => {
            const isVisited = p.status === 'visited';
            return (
              <div
                key={p.id}
                className={`inline-flex items-center gap-1.5 rounded-full border py-1 pl-3 pr-1.5 text-xs font-semibold ${
                  isVisited
                    ? 'border-[var(--accent)]/45 bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-white/10 bg-[#1e211e] text-white'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    centerOnPlace(p.lat, p.lng);
                    togglePlaceStatus(p.id);
                  }}
                  title="Tap to fly here & toggle Visited / Going"
                  className="inline-flex items-center gap-1"
                >
                  <MapPin className="h-3 w-3" />
                  {p.name}
                </button>
                <button
                  type="button"
                  onClick={() => deletePlace(p.id)}
                  aria-label={`Remove ${p.name}`}
                  className="rounded-full p-1 opacity-60 hover:bg-white/10 hover:opacity-100"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Quick-add popular destinations */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-[10px] font-semibold uppercase tracking-wider text-[#757c75]">
          Quick add:
        </span>
        {QUICK_ADD_CITIES.filter(
          (c) => !data.places.some((p) => p.name.toLowerCase() === c.name.toLowerCase())
        )
          .slice(0, 6)
          .map((preset) => (
            <button
              key={preset.name}
              type="button"
              onClick={() => {
                addPlace({
                  name: preset.name,
                  country: preset.country,
                  lat: preset.lat,
                  lng: preset.lng,
                  status,
                });
                centerOnPlace(preset.lat, preset.lng);
              }}
              className="rounded-full border border-white/10 bg-[#1c1f1c] px-2.5 py-1 text-[11px] font-medium text-[#c5cbc5] transition hover:border-[var(--accent)]/60 hover:text-white"
            >
              + {preset.name}
            </button>
          ))}
      </div>

      {/* Add place form */}
      <form onSubmit={handleAdd} className="mt-3 flex flex-wrap gap-2">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="City (e.g. Tokyo, Goa, Jaipur)"
          className="min-w-[140px] flex-1 rounded-full border border-white/10 bg-[#1f221f] px-3.5 py-2 text-xs text-white outline-none focus:border-[var(--accent)]"
        />
        <input
          type="text"
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          placeholder="Country"
          className="w-28 rounded-full border border-white/10 bg-[#1f221f] px-3.5 py-2 text-xs text-white outline-none focus:border-[var(--accent)]"
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as 'visited' | 'wishlist')}
          className="rounded-full border border-white/10 bg-[#1f221f] px-3 py-2 text-xs text-white outline-none focus:border-[var(--accent)]"
        >
          <option value="wishlist">Going</option>
          <option value="visited">Visited</option>
        </select>
        <button
          type="submit"
          disabled={searching}
          className="inline-flex items-center gap-1 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-bold text-[var(--accent-text)] disabled:opacity-60"
        >
          <Plus className="h-3.5 w-3.5" /> {searching ? 'Finding...' : 'Add'}
        </button>
      </form>
    </section>
  );
}
