import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { usePlannerStore } from './store/usePlannerStore';
import { applyThemeToRoot } from './data/themes';
import { Header } from './components/layout/Header';
import { TabBar } from './components/layout/TabBar';
import { NotificationToast } from './components/layout/NotificationToast';
import { TodayTab } from './components/today/TodayTab';
import { WeekTab } from './components/week/WeekTab';
import { VisionTab } from './components/vision/VisionTab';
import { YearTab } from './components/year/YearTab';
import { ThemePickerModal } from './components/modals/ThemePickerModal';
import { SettingsModal } from './components/modals/SettingsModal';
import { OnboardingModal } from './components/modals/OnboardingModal';
import { AppTourModal } from './components/modals/AppTourModal';
import { PwaPromptModal } from './components/modals/PwaPromptModal';

export function App() {
  const activeTab = usePlannerStore((s) => s.activeTab);
  const themeId = usePlannerStore((s) => s.themeId);
  const tourDone = usePlannerStore((s) => s.tourDone);
  const onboardingDone = usePlannerStore((s) => s.data.onboardingDone);
  const setPwaPromptEvent = usePlannerStore((s) => s.setPwaPromptEvent);

  const [themesOpen, setThemesOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);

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
      <NotificationToast />
    </div>
  );
}

export default App;
