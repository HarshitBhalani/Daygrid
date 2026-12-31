import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { usePlannerStore } from './store/usePlannerStore';
import { applyThemeToRoot } from './data/themes';
import { toISODate } from './utils/date';
import { Header } from './components/layout/Header';
import { TabBar } from './components/layout/TabBar';
import { NotificationToast } from './components/layout/NotificationToast';
import { ShortcutHintBar, type ArmedChord } from './components/layout/ShortcutHintBar';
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
  const onboardingOpen = usePlannerStore((s) => s.onboardingModalOpen);
  const setOnboardingOpen = usePlannerStore((s) => s.setOnboardingModalOpen);
  const setActiveTab = usePlannerStore((s) => s.setActiveTab);
  const setSelectedDate = usePlannerStore((s) => s.setSelectedDate);
  const toggleSound = usePlannerStore((s) => s.toggleSound);
  const undoLastBlockChange = usePlannerStore((s) => s.undoLastBlockChange);
  const setPwaPromptEvent = usePlannerStore((s) => s.setPwaPromptEvent);

  const [themesOpen, setThemesOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [armedChord, setArmedChord] = useState<ArmedChord>(null);
  const [chordSeq, setChordSeq] = useState(0);
  const chordTimerRef = useRef<number | null>(null);
  const chordRef = useRef<ArmedChord>(null);

  const clearChord = () => {
    if (chordTimerRef.current) {
      window.clearTimeout(chordTimerRef.current);
      chordTimerRef.current = null;
    }
    chordRef.current = null;
    setArmedChord(null);
  };

  const armChord = (next: Exclude<ArmedChord, null>) => {
    if (chordTimerRef.current) window.clearTimeout(chordTimerRef.current);
    chordRef.current = next;
    setArmedChord(next);
    setChordSeq((n) => n + 1);
    chordTimerRef.current = window.setTimeout(() => {
      chordRef.current = null;
      setArmedChord(null);
    }, 2000);
  };

  // Global keyboard shortcuts + VS Code-style 2s sequential chord waiting
  useEffect(() => {
    const runAltAction = (key: string): boolean => {
      if (key === 't') {
        setSelectedDate(toISODate(new Date()));
        setActiveTab('today');
        return true;
      }
      if (key === 'm') {
        toggleSound();
        return true;
      }
      if (key === 's') {
        setThemesOpen((v) => !v);
        return true;
      }
      if (key === ',') {
        setSettingsOpen(true);
        return true;
      }
      if (key === 'z' && activeTab === 'week') {
        undoLastBlockChange();
        return true;
      }
      return false;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();

      // 1) If a chord is ALREADY waiting for its 2nd key (sequential press!)
      if (chordRef.current && !isTypingInField(e.target)) {
        if (e.key === 'Escape') {
          e.preventDefault();
          clearChord();
          return;
        }
        // Ignore pure modifier repeat while waiting
        if (e.key === 'Control' || e.key === 'Meta' || e.key === 'Alt' || e.key === 'Shift') {
          return;
        }
        const waiting = chordRef.current;
        clearChord();
        if (waiting === 'alt' && runAltAction(key)) {
          e.preventDefault();
          return;
        }
        if (waiting === 'mod' && key === 'k') {
          e.preventDefault();
          setPaletteOpen((v) => !v);
          return;
        }
        // Otherwise let normal key handling continue (e.g. Ctrl+C/V/R or single keys)
      }

      // 2) Direct simultaneous Ctrl/Cmd + K -> Command Palette
      if (mod && !e.shiftKey && !e.altKey && key === 'k') {
        e.preventDefault();
        clearChord();
        setPaletteOpen((v) => !v);
        return;
      }

      // 3) Direct simultaneous Alt combos
      if (e.altKey && !mod && e.key !== 'Alt') {
        if (runAltAction(key)) {
          e.preventDefault();
          clearChord();
          return;
        }
      }

      // 4) Skip leader arming & single keys while typing in inputs/textareas
      if (isTypingInField(e.target)) return;

      // 5) Arm 2-second chord window when Alt or Ctrl/Cmd is pressed as leader key
      if (!e.repeat && !paletteOpen) {
        if (e.key === 'Alt' && !mod) {
          armChord('alt');
          return;
        }
        if ((e.key === 'Control' || e.key === 'Meta') && !e.altKey) {
          armChord('mod');
          return;
        }
      }

      // Cancel chord if another browser combo (e.g. Ctrl+C/V/R) is pressed
      if (mod && e.key !== 'Control' && e.key !== 'Meta') {
        clearChord();
        return;
      }

      // Escape closes overlays
      if (e.key === 'Escape') {
        clearChord();
        setPaletteOpen(false);
        setThemesOpen(false);
        setSettingsOpen(false);
        setOnboardingOpen(false);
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
      if (chordTimerRef.current) window.clearTimeout(chordTimerRef.current);
    };
  }, [activeTab, paletteOpen, setActiveTab, setSelectedDate, setOnboardingOpen, toggleSound, undoLastBlockChange]);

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
      <ShortcutHintBar chord={armedChord} chordSeq={chordSeq} />
      <NotificationToast />
    </div>
  );
}

export default App;
