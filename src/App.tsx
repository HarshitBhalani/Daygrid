import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { usePlannerStore } from './store/usePlannerStore';
import { applyThemeToRoot } from './data/themes';
import { toISODate } from './utils/date';
import { Header } from './components/layout/Header';
import { TabBar } from './components/layout/TabBar';
import { NotificationToast } from './components/layout/NotificationToast';
import { ShortcutHintBar } from './components/layout/ShortcutHintBar';
import { TodayTab } from './components/today/TodayTab';
import { WeekTab } from './components/week/WeekTab';
import { VisionTab } from './components/vision/VisionTab';
import { YearTab } from './components/year/YearTab';
import { ThemePickerModal } from './components/modals/ThemePickerModal';
import { SettingsModal } from './components/modals/SettingsModal';
import { OnboardingModal } from './components/modals/OnboardingModal';
import { AppTourModal } from './components/modals/AppTourModal';
import { PwaPromptModal } from './components/modals/PwaPromptModal';
import { CommandPalette } from './components/modals/CommandPalette';

function isTypingInField(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  );
}

export function App() {
  const activeTab = usePlannerStore((s) => s.activeTab);
  const themeId = usePlannerStore((s) => s.themeId);
  const tourDone = usePlannerStore((s) => s.tourDone);
  const onboardingDone = usePlannerStore((s) => s.data.onboardingDone);
  const setActiveTab = usePlannerStore((s) => s.setActiveTab);
  const setSelectedDate = usePlannerStore((s) => s.setSelectedDate);
  const toggleSound = usePlannerStore((s) => s.toggleSound);
  const undoLastBlockChange = usePlannerStore((s) => s.undoLastBlockChange);
  const setPwaPromptEvent = usePlannerStore((s) => s.setPwaPromptEvent);

  const [themesOpen, setThemesOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [showShortcutHint, setShowShortcutHint] = useState(false);
  const hintTimerRef = useRef<number | null>(null);

  const flashShortcutHint = () => {
    setShowShortcutHint(true);
    if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
    hintTimerRef.current = window.setTimeout(() => {
      setShowShortcutHint(false);
    }, 2500);
  };

  // Global keyboard shortcuts + Ctrl/Cmd hint bar
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();

      // Show sleek shortcut hint bar for 2.5s on clean Alt/Ctrl/Cmd tap
      if (e.key === 'Control' || e.key === 'Meta' || e.key === 'Alt') {
        if (!e.repeat && !paletteOpen) flashShortcutHint();
        return;
      }

      // Ctrl/Cmd + K -> Command Palette (standard app shortcut, zero tab/window conflict)
      if (mod && !e.shiftKey && !e.altKey && key === 'k') {
        e.preventDefault();
        setShowShortcutHint(false);
        setPaletteOpen((v) => !v);
        return;
      }

      // Browser-safe Alt combos (never hijack Chrome tabs, profile, or settings)
      if (e.altKey && !mod) {
        if (key === 't') {
          e.preventDefault();
          setSelectedDate(toISODate(new Date()));
          setActiveTab('today');
          return;
        }
        if (key === 'm') {
          e.preventDefault();
          toggleSound();
          return;
        }
        if (key === 's') {
          e.preventDefault();
          setThemesOpen((v) => !v);
          return;
        }
        if (e.key === ',') {
          e.preventDefault();
          setSettingsOpen(true);
          return;
        }
        if (key === 'z' && activeTab === 'week') {
          e.preventDefault();
          undoLastBlockChange();
          return;
        }
      }

      // Skip single-key shortcuts when typing inside inputs/textareas
      if (isTypingInField(e.target)) return;

      // Escape closes overlays
      if (e.key === 'Escape') {
        setPaletteOpen(false);
        setThemesOpen(false);
        setSettingsOpen(false);
        setOnboardingOpen(false);
        setShowShortcutHint(false);
        return;
      }

      if (mod || e.altKey) return;

      // Single-key shortcuts (desktop speed)
      if (key === 't') setActiveTab('today');
      else if (key === 'w') setActiveTab('week');
      else if (key === 'v') setActiveTab('vision');
      else if (key === 'y') setActiveTab('year');
      else if (key === 'n') {
        e.preventDefault();
        setPaletteOpen(true);
      } else if (e.key === '?') {
        setTourOpen(true);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
    };
  }, [activeTab, paletteOpen, setActiveTab, setSelectedDate, toggleSound, undoLastBlockChange]);

  // Show the quick tour automatically once for brand-new users
  useEffect(() => {
    if (!tourDone && !onboardingDone) {
      const t = window.setTimeout(() => setTourOpen(true), 350);
      return () => window.clearTimeout(t);
    }
  }, [tourDone, onboardingDone]);

  useEffect(() => {
    applyThemeToRoot(themeId);
  }, [themeId]);

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setPwaPromptEvent(e);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, [setPwaPromptEvent]);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <Header
        onOpenThemes={() => setThemesOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenTour={() => setTourOpen(true)}
      />

      <TabBar />

      <main className="safe-bottom mx-auto max-w-5xl px-4 pb-20 pt-4 sm:px-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
          >
            {activeTab === 'today' ? (
              <TodayTab onOpenOnboarding={() => setOnboardingOpen(true)} />
            ) : activeTab === 'week' ? (
              <WeekTab />
            ) : activeTab === 'vision' ? (
              <VisionTab />
            ) : (
              <YearTab />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <ThemePickerModal open={themesOpen} onClose={() => setThemesOpen(false)} />
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <OnboardingModal
        open={onboardingOpen}
        onClose={() => setOnboardingOpen(false)}
      />
      <AppTourModal
        open={tourOpen}
        onClose={() => setTourOpen(false)}
        onStartSetup={() => setOnboardingOpen(true)}
      />
      <PwaPromptModal tourOpen={tourOpen} />
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onOpenThemes={() => setThemesOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenTour={() => setTourOpen(true)}
        onOpenOnboarding={() => setOnboardingOpen(true)}
      />
      <ShortcutHintBar visible={showShortcutHint && !paletteOpen} />
      <NotificationToast />
    </div>
  );
}

export default App;
