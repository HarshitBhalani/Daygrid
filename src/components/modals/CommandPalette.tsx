import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search,
  Sun,
  CalendarRange,
  Sparkles,
  Compass,
  Palette,
  Volume2,
  VolumeX,
  SlidersHorizontal,
  HelpCircle,
  Plus,
  Undo2,
  CalendarCheck2,
} from 'lucide-react';
import { usePlannerStore } from '../../store/usePlannerStore';
import { SKY_THEMES } from '../../data/themes';
import { toISODate } from '../../utils/date';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onOpenThemes: () => void;
  onOpenSettings: () => void;
  onOpenTour: () => void;
  onOpenOnboarding: () => void;
}

interface CommandItem {
  id: string;
  label: string;
  group: string;
  shortcut?: string;
  icon: typeof Sun;
  run: () => void;
}

export function CommandPalette({
  open,
  onClose,
  onOpenThemes,
  onOpenSettings,
  onOpenTour,
  onOpenOnboarding,
}: CommandPaletteProps) {
  const setActiveTab = usePlannerStore((s) => s.setActiveTab);
  const setSelectedDate = usePlannerStore((s) => s.setSelectedDate);
  const setTheme = usePlannerStore((s) => s.setTheme);
  const setAutoMonthlySky = usePlannerStore((s) => s.setAutoMonthlySky);
  const toggleSound = usePlannerStore((s) => s.toggleSound);
  const soundEnabled = usePlannerStore((s) => s.soundEnabled);
  const undoLastBlockChange = usePlannerStore((s) => s.undoLastBlockChange);
  const canUndo = usePlannerStore((s) => s.blockHistory.length > 0);

  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIdx(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const commands = useMemo<CommandItem[]>(() => {
    const base: CommandItem[] = [
      {
        id: 'nav-today',
        label: 'Go to Today',
        group: 'Navigation',
        shortcut: 'T',
        icon: Sun,
        run: () => setActiveTab('today'),
      },
      {
        id: 'nav-week',
        label: 'Go to Week Calendar',
        group: 'Navigation',
        shortcut: 'W',
        icon: CalendarRange,
        run: () => setActiveTab('week'),
      },
      {
        id: 'nav-vision',
        label: 'Go to Vision & Goals',
        group: 'Navigation',
        shortcut: 'V',
        icon: Sparkles,
        run: () => setActiveTab('vision'),
      },
      {
        id: 'nav-year',
        label: 'Go to Year & Consistency Tree',
        group: 'Navigation',
        shortcut: 'Y',
        icon: Compass,
        run: () => setActiveTab('year'),
      },
      {
        id: 'act-real-today',
        label: 'Jump to real today',
        group: 'Actions',
        shortcut: 'Ctrl+Shift+T',
        icon: CalendarCheck2,
        run: () => {
          setSelectedDate(toISODate(new Date()));
          setActiveTab('today');
        },
      },
      {
        id: 'act-setup',
        label: 'Quick setup / Start my year',
        group: 'Actions',
        icon: Plus,
        run: onOpenOnboarding,
      },
      {
        id: 'act-themes',
        label: 'Pick your sky theme',
        group: 'Actions',
        shortcut: 'Ctrl+Shift+L',
        icon: Palette,
        run: onOpenThemes,
      },
      {
        id: 'act-auto-sky',
        label: 'Enable Auto Monthly Wallpaper',
        group: 'Actions',
        icon: Sun,
        run: () => {
          setAutoMonthlySky(true);
          setActiveTab('today');
        },
      },
      {
        id: 'act-sound',
        label: soundEnabled ? 'Mute notification chimes' : 'Enable notification chimes',
        group: 'Actions',
        shortcut: 'Ctrl+Shift+M',
        icon: soundEnabled ? VolumeX : Volume2,
        run: toggleSound,
      },
      {
        id: 'act-settings',
        label: 'Open Settings & Backup',
        group: 'Actions',
        shortcut: 'Ctrl+,',
        icon: SlidersHorizontal,
        run: onOpenSettings,
      },
      {
        id: 'act-tour',
        label: 'Replay Quick Tour',
        group: 'Actions',
        shortcut: '?',
        icon: HelpCircle,
        run: onOpenTour,
      },
    ];

    if (canUndo) {
      base.splice(5, 0, {
        id: 'act-undo',
        label: 'Undo last calendar block change',
        group: 'Actions',
        shortcut: 'Ctrl+Z',
        icon: Undo2,
        run: undoLastBlockChange,
      });
    }

    const themeCmds: CommandItem[] = SKY_THEMES.map((t) => ({
      id: `theme-${t.id}`,
      label: `Switch sky to ${t.name}`,
      group: 'Themes',
      icon: Palette,
      run: () => setTheme(t.id),
    }));

    return [...base, ...themeCmds];
  }, [
    canUndo,
    onOpenOnboarding,
    onOpenSettings,
    onOpenThemes,
    onOpenTour,
    setActiveTab,
    setAutoMonthlySky,
    setSelectedDate,
    setTheme,
    soundEnabled,
    toggleSound,
    undoLastBlockChange,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands.slice(0, 10);
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) || c.group.toLowerCase().includes(q)
    );
  }, [commands, query]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => (filtered.length ? (i + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) =>
        filtered.length ? (i - 1 + filtered.length) % filtered.length : 0
      );
    } else if (e.key === 'Enter' && filtered[activeIdx]) {
      e.preventDefault();
      filtered[activeIdx].run();
      onClose();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/65 px-4 pt-[12vh] backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-3xl border border-white/15 bg-[#141714]/98 shadow-2xl shadow-black/80"
          >
            <div className="flex items-center gap-3 border-b border-white/[0.08] px-4 py-3.5">
              <Search className="h-4 w-4 shrink-0 text-[var(--accent)]" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type a command, tab, or theme..."
                className="min-w-0 flex-1 bg-transparent text-sm text-white placeholder-[#7d847d] outline-none"
              />
              <kbd className="rounded-lg border border-white/15 bg-white/[0.06] px-2 py-0.5 text-[10px] font-bold text-[#a6aca6]">
                ESC
              </kbd>
            </div>

            <div className="max-h-80 overflow-y-auto p-2">
              {filtered.map((cmd, idx) => {
                const Icon = cmd.icon;
                const active = idx === activeIdx;
                return (
                  <button
                    key={cmd.id}
                    type="button"
                    onMouseEnter={() => setActiveIdx(idx)}
                    onClick={() => {
                      cmd.run();
                      onClose();
                    }}
                    className={`flex w-full items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-left transition ${
                      active
                        ? 'bg-[var(--accent-soft)] text-white'
                        : 'text-[#cdd3cd] hover:bg-white/[0.05]'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          active ? 'text-[var(--accent)]' : 'text-[#848b84]'
                        }`}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{cmd.label}</p>
                        <p className="text-[10px] text-[#7c837c]">{cmd.group}</p>
                      </div>
                    </div>
                    {cmd.shortcut && (
                      <kbd className="shrink-0 rounded-lg border border-white/10 bg-[#1e221e] px-2 py-0.5 text-[10px] font-bold text-[var(--accent)]">
                        {cmd.shortcut}
                      </kbd>
                    )}
                  </button>
                );
              })}

              {filtered.length === 0 && (
                <p className="py-8 text-center text-xs text-[#7c837c]">
                  No commands match &ldquo;{query}&rdquo;.
                </p>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
