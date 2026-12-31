import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  CalendarPlus,
  Plus,
  Undo2,
  X,
  Link2,
} from 'lucide-react';
import type { TimeBlock } from '../../types/planner';
import { usePlannerStore } from '../../store/usePlannerStore';
import { DAY_SHORT, parseISODate, toISODate } from '../../utils/date';
import {
  CATEGORY_COLOR_SWATCHES,
  formatDurationHours,
  formatHourLabel,
  formatWeekRange,
  getCategoryDef,
  getSafeCategories,
  getWeekDays,
  getWeekStartMonday,
} from '../../utils/week';
import { BlockModal } from './BlockModal';
import { ConnectCalendarModal } from './ConnectCalendarModal';

const START_HOUR = 0;
const END_HOUR = 24;
const HOURS = Array.from({ length: END_HOUR - START_HOUR }, (_, i) => START_HOUR + i);
const ROW_HEIGHT = 60; // px per hour

export function WeekTab() {
  const selectedDate = usePlannerStore((s) => s.selectedDate);
  const setSelectedDate = usePlannerStore((s) => s.setSelectedDate);
  const shiftDate = usePlannerStore((s) => s.shiftDate);
  const data = usePlannerStore((s) => s.data);
  const addBlock = usePlannerStore((s) => s.addBlock);
  const updateBlock = usePlannerStore((s) => s.updateBlock);
  const deleteBlock = usePlannerStore((s) => s.deleteBlock);
  const copyLastWeek = usePlannerStore((s) => s.copyLastWeek);
  const undoLastBlockChange = usePlannerStore((s) => s.undoLastBlockChange);
  const addBlockCategory = usePlannerStore((s) => s.addBlockCategory);
  const deleteBlockCategory = usePlannerStore((s) => s.deleteBlockCategory);
  const canUndoBlock = usePlannerStore((s) => s.blockHistory.length > 0);

  const categories = useMemo(
    () => getSafeCategories(data.blockCategories),
    [data.blockCategories]
  );

  const [now, setNow] = useState(() => new Date());
  const [editingCategories, setEditingCategories] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatSwatchIdx, setNewCatSwatchIdx] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [calendarModalOpen, setCalendarModalOpen] = useState(false);
  const [editingBlock, setEditingBlock] = useState<TimeBlock | null>(null);
  const [defaultSlot, setDefaultSlot] = useState<{ date: string; hour: number }>({
    date: selectedDate,
    hour: new Date().getHours(),
  });
  const gridScrollRef = useRef<HTMLDivElement>(null);
  const didInitialScrollRef = useRef(false);

  // Update live clock every 15s for the current-time line
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(id);
  }, []);

  // Drag & drop state (mouse drag + mobile touch long-press)
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dropPreview, setDropPreview] = useState<{ date: string; hour: number } | null>(null);
  const longPressRef = useRef<number | null>(null);
  const activeBlockRef = useRef<TimeBlock | null>(null);
  const dropPreviewRef = useRef<{ date: string; hour: number } | null>(null);
  const isTouchDraggingRef = useRef(false);
  const justDraggedRef = useRef(false);

  const mondayIso = useMemo(() => getWeekStartMonday(selectedDate), [selectedDate]);
  const weekDays = useMemo(() => getWeekDays(mondayIso), [mondayIso]);
  const realTodayIso = toISODate(now);
  const isCurrentWeek = weekDays.includes(realTodayIso);
  const currentHour = now.getHours();
  const currentHourDecimal = now.getHours() + now.getMinutes() / 60;

  const scrollToCurrentTime = (smooth = true) => {
    const el = gridScrollRef.current;
    if (!el) return;
    const targetTop = Math.max(
      0,
      (currentHourDecimal - 1.2) * ROW_HEIGHT
    );
    el.scrollTo({ top: targetTop, behavior: smooth ? 'smooth' : 'auto' });
  };

  // Auto-scroll straight to current live hour when opening the Week tab
  useEffect(() => {
    if (!didInitialScrollRef.current) {
      didInitialScrollRef.current = true;
      window.requestAnimationFrame(() => scrollToCurrentTime(false));
    }
  });

  const weekBlocks = useMemo(() => {
    const daySet = new Set(weekDays);
    return data.blocks.filter((b) => daySet.has(b.date));
  }, [data.blocks, weekDays]);

  const categoryTotals = useMemo(() => {
    const totals: Record<string, number> = {};
    categories.forEach((c) => {
      totals[c.id] = 0;
    });
    weekBlocks.forEach((b) => {
      const resolvedId = getCategoryDef(categories, b.category).id;
      totals[resolvedId] = (totals[resolvedId] ?? 0) + b.duration;
    });
    return totals;
  }, [weekBlocks, categories]);

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    const swatch = CATEGORY_COLOR_SWATCHES[newCatSwatchIdx] ?? CATEGORY_COLOR_SWATCHES[0];
    addBlockCategory(newCatName.trim(), swatch.bg, swatch.text);
    setNewCatName('');
    setNewCatSwatchIdx((idx) => (idx + 1) % CATEGORY_COLOR_SWATCHES.length);
  };

  const totalHours = Object.values(categoryTotals).reduce((a, b) => a + b, 0);

  const holidayMap = useMemo(() => {
    const map: Record<string, string> = {};
    data.importantDates.forEach((d) => {
      if (!map[d.date]) map[d.date] = d.title;
    });
    return map;
  }, [data.importantDates]);

  const openAddModal = (date: string, hour: number) => {
    setEditingBlock(null);
    setDefaultSlot({ date, hour });
    setModalOpen(true);
  };

  const openEditModal = (block: TimeBlock) => {
    setEditingBlock(block);
    setDefaultSlot({ date: block.date, hour: block.startHour });
    setModalOpen(true);
  };

  const handleSaveBlock = (payload: Omit<TimeBlock, 'id'>, existingId?: string) => {
    if (existingId) {
      updateBlock(existingId, payload);
    } else {
      addBlock(payload);
    }
  };

  const startDrag = (block: TimeBlock, fromTouch = false) => {
    activeBlockRef.current = block;
    isTouchDraggingRef.current = fromTouch;
    const init = { date: block.date, hour: block.startHour };
    dropPreviewRef.current = init;
    setDraggingId(block.id);
    setDropPreview(init);
    if (navigator.vibrate) {
      try {
        navigator.vibrate(18);
      } catch {
        // Ignore on unsupported devices
      }
    }
  };

  const handleBlockPointerDown = (e: React.PointerEvent, block: TimeBlock) => {
    if (e.pointerType === 'touch') {
      const target = e.currentTarget as HTMLElement;
      const pointerId = e.pointerId;
      longPressRef.current = window.setTimeout(() => {
        try {
          target.setPointerCapture(pointerId);
        } catch {
          // Ignore if capture fails
        }
        startDrag(block, true);
      }, 260);
    }
  };

  const handleBlockPointerMove = (e: React.PointerEvent) => {
    if (!isTouchDraggingRef.current || !activeBlockRef.current) return;
    e.preventDefault();
    const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
    const slotEl = el?.closest?.('[data-slot-date]') as HTMLElement | null;
    if (slotEl) {
      const date = slotEl.dataset.slotDate;
      const hour = Number(slotEl.dataset.slotHour);
      if (date && !Number.isNaN(hour)) {
        const next = { date, hour };
        dropPreviewRef.current = next;
        setDropPreview(next);
      }
    }
  };

  const handleBlockPointerUp = () => {
    cancelLongPress();
    if (isTouchDraggingRef.current && activeBlockRef.current && dropPreviewRef.current) {
      handleDropToSlot(dropPreviewRef.current.date, dropPreviewRef.current.hour);
    }
    isTouchDraggingRef.current = false;
  };

  const cancelLongPress = () => {
    if (longPressRef.current) {
      window.clearTimeout(longPressRef.current);
      longPressRef.current = null;
    }
  };

  const handleDropToSlot = (date: string, hour: number) => {
    const dragged = activeBlockRef.current;
    if (!dragged) return;
    if (dragged.date !== date || dragged.startHour !== hour) {
      updateBlock(dragged.id, { date, startHour: hour });
      justDraggedRef.current = true;
      window.setTimeout(() => {
        justDraggedRef.current = false;
      }, 150);
    }
    activeBlockRef.current = null;
    dropPreviewRef.current = null;
    isTouchDraggingRef.current = false;
    setDraggingId(null);
    setDropPreview(null);
  };

  const handleDragEnd = () => {
    cancelLongPress();
    activeBlockRef.current = null;
    dropPreviewRef.current = null;
    isTouchDraggingRef.current = false;
    setDraggingId(null);
    setDropPreview(null);
  };

  return (
    <div className="space-y-4">
      {/* Top Summary & Controls */}
      <section className="rounded-3xl border border-white/[0.07] bg-[#161816] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-white sm:text-2xl">
              {formatWeekRange(mondayIso)}
            </h2>
            <p className="text-xs text-[#8b918b]">
              Work, health, people and life — one calm calendar
            </p>
          </div>

          <div className="flex items-center gap-2">
            {!isCurrentWeek && (
              <button
                type="button"
                onClick={() => setSelectedDate(realTodayIso)}
                className="h-10 rounded-full bg-[var(--accent-soft)] px-3.5 text-xs font-semibold text-[var(--accent)] hover:brightness-110"
              >
                Today
              </button>
            )}

            <div className="inline-flex items-center rounded-full border border-white/10 bg-[#1e211e] p-1">
              <button
                type="button"
                onClick={() => shiftDate(-7)}
                aria-label="Previous week"
                className="flex h-8 w-8 items-center justify-center rounded-full text-white/80 hover:bg-white/10 hover:text-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => shiftDate(7)}
                aria-label="Next week"
                className="flex h-8 w-8 items-center justify-center rounded-full text-white/80 hover:bg-white/10 hover:text-white"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => copyLastWeek(mondayIso)}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/10 bg-[#1e211e] px-3.5 text-xs font-semibold text-white transition hover:border-white/25"
            >
              <Copy className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Copy last week</span>
              <span className="sm:hidden">Copy prev</span>
            </button>
          </div>
        </div>

        {/* Action buttons */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCalendarModalOpen(true)}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/10 bg-[#1e211e] px-4 text-xs font-semibold text-white transition hover:border-white/25"
          >
            <CalendarPlus className="h-3.5 w-3.5 text-[var(--accent)]" />
            Connect calendar
          </button>

          <button
            type="button"
            onClick={() => openAddModal(selectedDate, currentHour)}
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[var(--accent)] px-5 text-xs font-bold text-[var(--accent-text)] transition hover:brightness-110 active:scale-95"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" /> Add block
          </button>

          <button
            type="button"
            onClick={() => {
              if (!isCurrentWeek) setSelectedDate(realTodayIso);
              window.requestAnimationFrame(() => scrollToCurrentTime(true));
            }}
            className="inline-flex h-10 items-center rounded-full border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-3.5 text-xs font-semibold text-[var(--accent)] transition hover:brightness-110"
          >
            Now
          </button>

          {canUndoBlock && (
            <button
              type="button"
              onClick={undoLastBlockChange}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-3.5 text-xs font-semibold text-[var(--accent)] transition hover:brightness-110"
            >
              <Undo2 className="h-3.5 w-3.5" /> Undo
            </button>
          )}
        </div>

        {/* Stacked Category Time Bar */}
        <div className="mt-5">
          <div className="flex h-3 w-full overflow-hidden rounded-full bg-[#242824]">
            {totalHours > 0 ? (
              categories.map((cat) => {
                const hrs = categoryTotals[cat.id] ?? 0;
                if (hrs <= 0) return null;
                return (
                  <div
                    key={cat.id}
                    title={`${cat.label}: ${formatDurationHours(hrs)}`}
                    style={{
                      width: `${(hrs / totalHours) * 100}%`,
                      backgroundColor: cat.bg,
                    }}
                    className="h-full border-r border-[#161816] last:border-r-0 transition-all duration-300"
                  />
                );
              })
            ) : (
              <div className="h-full w-full bg-white/[0.04]" />
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
            {categories.map((cat) => (
              <span
                key={cat.id}
                className={`inline-flex items-center gap-1.5 text-xs text-[#b5bbb5] ${
                  editingCategories ? 'rounded-full border border-white/10 bg-[#1f221f] py-1 pl-2.5 pr-1' : ''
                }`}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: cat.dot }}
                />
                <span>{cat.label}</span>
                <strong className="tabular-nums font-bold text-white">
                  {formatDurationHours(categoryTotals[cat.id] ?? 0)}
                </strong>
                {editingCategories && categories.length > 1 && (
                  <button
                    type="button"
                    onClick={() => deleteBlockCategory(cat.id)}
                    aria-label={`Delete ${cat.label}`}
                    className="ml-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-white/10 text-white/80 hover:bg-red-500/30 hover:text-red-200"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </span>
            ))}

            <button
              type="button"
              onClick={() => setEditingCategories((v) => !v)}
              className="rounded-full border border-white/10 bg-[#1e211e] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent)] transition hover:border-[var(--accent)]/50"
            >
              {editingCategories ? 'Done' : '+ / Edit'}
            </button>
          </div>

          {editingCategories && (
            <form
              onSubmit={handleAddCategory}
              className="mt-3 flex flex-wrap items-center gap-2 rounded-2xl border border-white/[0.08] bg-[#1c1f1c] p-3"
            >
              <input
                type="text"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="New category (e.g. Study, Coding)"
                className="min-w-[150px] flex-1 rounded-full border border-white/10 bg-[#141614] px-3.5 py-2 text-xs text-white outline-none focus:border-[var(--accent)]"
              />
              <div className="flex items-center gap-1">
                {CATEGORY_COLOR_SWATCHES.map((sw, idx) => (
                  <button
                    key={sw.bg}
                    type="button"
                    onClick={() => setNewCatSwatchIdx(idx)}
                    aria-label={`Pick color ${idx + 1}`}
                    style={{ backgroundColor: sw.bg }}
                    className={`h-5 w-5 rounded-full transition ${
                      newCatSwatchIdx === idx ? 'ring-2 ring-white ring-offset-1 ring-offset-[#1c1f1c]' : 'opacity-70 hover:opacity-100'
                    }`}
                  />
                ))}
              </div>
              <button
                type="submit"
                className="rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-bold text-[var(--accent-text)]"
              >
                Add
              </button>
            </form>
          )}

          <p className="mt-3 text-[11px] text-[#7c837c]">
            Drag a block (or hold on mobile) to move it. Tap to preview or edit, or tap an empty slot to add one.
          </p>
        </div>
      </section>

      {/* Interactive 24h Vertically & Horizontally Scrollable Weekly Grid */}
      <section className="overflow-hidden rounded-3xl border border-white/[0.07] bg-[#161816]">
        <div
          ref={gridScrollRef}
          className="max-h-[65vh] overflow-x-auto overflow-y-auto pb-2"
        >
          <div className="min-w-[820px]">
            {/* Day headers */}
            <div className="sticky top-0 z-30 grid grid-cols-[56px_repeat(7,1fr)] border-b border-white/[0.08] bg-[#161816]/95 backdrop-blur">
              <div className="sticky left-0 z-40 bg-[#161816] p-2" />
              {weekDays.map((dIso) => {
                const d = parseISODate(dIso);
                const isSelected = dIso === selectedDate;
                const badge = holidayMap[dIso];
                return (
                  <div
                    key={dIso}
                    className="flex flex-col items-center justify-end border-l border-white/[0.06] px-1.5 pb-2.5 pt-2 text-center"
                  >
                    {badge && (
                      <span className="mb-1 max-w-full truncate rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent)]">
                        {badge}
                      </span>
                    )}
                    <span
                      className={`text-xs font-bold ${
                        isSelected ? 'text-[var(--accent)]' : 'text-white'
                      }`}
                    >
                      {DAY_SHORT[d.getDay()]} {d.getDate()}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Hour rows + day columns */}
            <div className="relative grid grid-cols-[56px_repeat(7,1fr)]">
              {/* Time labels (sticky on horizontal scroll) */}
              <div
                className="sticky left-0 z-20 bg-[#161816]"
                style={{ height: HOURS.length * ROW_HEIGHT }}
              >
                {HOURS.map((hour) => (
                  <div
                    key={hour}
                    style={{ height: ROW_HEIGHT }}
                    className="pr-2 pt-1 text-right text-[10px] font-medium tabular-nums text-[#7b817b]"
                  >
                    {formatHourLabel(hour)}
                  </div>
                ))}
                <div className="absolute bottom-0 right-2 translate-y-1/2 text-[9px] font-medium tabular-nums text-[#666c66]">
                  12 am
                </div>
              </div>

              {/* 7 day columns */}
              {weekDays.map((dIso) => {
                const dayBlocks = weekBlocks.filter((b) => b.date === dIso);
                const isTodayCol = dIso === realTodayIso;
                const nowTop = currentHourDecimal * ROW_HEIGHT;
                return (
                  <div
                    key={dIso}
                    className="relative border-l border-white/[0.06]"
                    style={{ height: HOURS.length * ROW_HEIGHT }}
                  >
                    {/* Clickable / droppable hour slots */}
                    {HOURS.map((hour) => {
                      const isDropTarget =
                        dropPreview?.date === dIso &&
                        Math.floor(dropPreview.hour) === hour;
                      return (
                        <div
                          key={hour}
                          data-slot-date={dIso}
                          data-slot-hour={hour}
                          onClick={() => openAddModal(dIso, hour)}
                          onDragOver={(e) => {
                            e.preventDefault();
                            setDropPreview({ date: dIso, hour });
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            handleDropToSlot(dIso, hour);
                          }}
                          style={{ height: ROW_HEIGHT }}
                          className={`border-b border-white/[0.05] transition-colors ${
                            isDropTarget
                              ? 'bg-[var(--accent-soft)]'
                              : 'hover:bg-white/[0.025]'
                          }`}
                        />
                      );
                    })}

                    {/* Live current-time indicator line */}
                    {isTodayCol && (
                      <div
                        style={{ top: nowTop }}
                        className="pointer-events-none absolute inset-x-0 z-20 flex items-center"
                      >
                        <span className="-ml-1.5 h-2.5 w-2.5 rounded-full bg-[var(--accent)] shadow-sm shadow-black" />
                        <span className="h-[2px] flex-1 bg-[var(--accent)] opacity-90" />
                      </div>
                    )}

                    {/* Positioned blocks */}
                    {dayBlocks.map((block) => {
                      const top = Math.max(0, block.startHour * ROW_HEIGHT);
                      const height = Math.max(24, block.duration * ROW_HEIGHT - 2);
                      const styleMeta = getCategoryDef(categories, block.category);
                      const isDragging = draggingId === block.id;

                      return (
                        <button
                          key={block.id}
                          type="button"
                          draggable
                          onDragStart={() => startDrag(block, false)}
                          onDragEnd={handleDragEnd}
                          onPointerDown={(e) => handleBlockPointerDown(e, block)}
                          onPointerMove={handleBlockPointerMove}
                          onPointerUp={handleBlockPointerUp}
                          onPointerCancel={handleDragEnd}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (draggingId || justDraggedRef.current) return;
                            openEditModal(block);
                          }}
                          style={{
                            top: top + 1,
                            height,
                            backgroundColor: styleMeta.bg,
                            color: styleMeta.text,
                            touchAction: isDragging ? 'none' : 'auto',
                          }}
                          className={`absolute inset-x-1 overflow-hidden rounded-xl px-2 py-1 text-left shadow-sm transition hover:brightness-105 active:scale-[0.98] ${
                            isDragging ? 'z-20 opacity-65 ring-2 ring-white' : 'z-10'
                          }`}
                        >
                          <div className="flex items-center gap-1">
                            <p className="min-w-0 flex-1 truncate text-[11px] font-bold leading-tight">
                              {block.title}
                            </p>
                            {block.link && (
                              <Link2 className="h-3 w-3 shrink-0 opacity-80" />
                            )}
                          </div>
                          {height >= 36 && (
                            <p className="truncate text-[10px] font-medium opacity-75">
                              {formatHourLabel(block.startHour)}
                              {block.source === 'calendar' ? ' · cal' : ''}
                            </p>
                          )}
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <BlockModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        weekDays={weekDays}
        categories={categories}
        initialBlock={editingBlock}
        defaultDate={defaultSlot.date}
        defaultHour={defaultSlot.hour}
        onSave={handleSaveBlock}
        onDelete={deleteBlock}
      />

      <ConnectCalendarModal
        open={calendarModalOpen}
        onClose={() => setCalendarModalOpen(false)}
        weekBlocks={weekBlocks}
        allBlocks={data.blocks}
      />
    </div>
  );
}
