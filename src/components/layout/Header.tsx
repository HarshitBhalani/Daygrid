import {
  Palette,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  Bell,
  Download,
  HelpCircle,
} from 'lucide-react';
import { CURRENT_YEAR } from '../../utils/date';
import { usePlannerStore } from '../../store/usePlannerStore';
import { Tooltip } from './Tooltip';

interface HeaderProps {
  onOpenThemes: () => void;
  onOpenSettings: () => void;
  onOpenTour: () => void;
}

export function Header({ onOpenThemes, onOpenSettings, onOpenTour }: HeaderProps) {
  const soundEnabled = usePlannerStore((s) => s.soundEnabled);
  const notificationsEnabled = usePlannerStore((s) => s.notificationsEnabled);
  const pwaPromptEvent = usePlannerStore((s) => s.pwaPromptEvent);
  const toggleSound = usePlannerStore((s) => s.toggleSound);
  const enableNotifications = usePlannerStore((s) => s.enableNotifications);
  const setPwaPromptEvent = usePlannerStore((s) => s.setPwaPromptEvent);
  const data = usePlannerStore((s) => s.data);

  const title = data.profile.name
    ? `${data.profile.name}'s ${CURRENT_YEAR}`
    : 'Daygrid';
  const subtitle = data.profile.yearWord
    ? `${CURRENT_YEAR} · Word: ${data.profile.yearWord}`
    : `Your ${CURRENT_YEAR} on one page`;

  const handleInstall = async () => {
    const promptEvt = pwaPromptEvent as (Event & { prompt?: () => Promise<void> }) | null;
    if (!promptEvt?.prompt) return;
    await promptEvt.prompt();
    setPwaPromptEvent(null);
  };

  return (
    <header className="safe-top sticky top-0 z-30 border-b border-white/[0.07] bg-[#0e100e]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 sm:py-3">
        {/* Brand title */}
        <div className="min-w-0 leading-tight">
          <h1 className="truncate text-base font-extrabold tracking-tight text-white sm:text-lg">
            {title}
          </h1>
          <p className="truncate text-[11px] font-medium text-[#8e958e]">
            {subtitle}
          </p>
        </div>

        {/* Unified sleek control pill bar */}
        <div className="flex shrink-0 items-center gap-2">
          {pwaPromptEvent && (
            <Tooltip
              label="Install App (PWA)"
              description="Use full-screen & offline on phone or laptop."
            >
              <button
                type="button"
                onClick={handleInstall}
                aria-label="Install app"
                className="flex h-9 items-center gap-1.5 rounded-full bg-[var(--accent)] px-3.5 text-xs font-bold text-[var(--accent-text)] shadow-sm transition hover:brightness-110 active:scale-95"
              >
                <Download className="h-3.5 w-3.5 stroke-[2.5]" />
                <span className="hidden sm:inline">Install</span>
              </button>
            </Tooltip>
          )}

          <div className="flex items-center gap-0.5 rounded-full border border-white/[0.09] bg-[#161916] p-1 shadow-inner shadow-black/30">
            {/* Theme palette */}
            <Tooltip
              label="Pick your sky"
              description="10 themes or auto wallpaper every month."
            >
              <button
                type="button"
                onClick={onOpenThemes}
                aria-label="Pick your sky theme"
                className="flex h-8 w-8 items-center justify-center rounded-full text-white/80 transition hover:bg-white/[0.09] hover:text-white active:scale-95 sm:h-8.5 sm:w-8.5"
              >
                <Palette className="h-4 w-4" />
              </button>
            </Tooltip>

            {/* Sound (selective notification chimes) */}
            <Tooltip
              label={soundEnabled ? 'Chimes ON' : 'Chimes OFF'}
              description="Plays softly only on streaks, day close & alerts."
            >
              <button
                type="button"
                onClick={toggleSound}
                aria-label={
                  soundEnabled
                    ? 'Mute notification chimes'
                    : 'Enable notification chimes'
                }
                className={`flex h-8 w-8 items-center justify-center rounded-full transition active:scale-95 sm:h-8.5 sm:w-8.5 ${
                  soundEnabled
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)] hover:brightness-110'
                    : 'text-[#7c827c] hover:bg-white/[0.09] hover:text-white'
                }`}
              >
                {soundEnabled ? (
                  <Volume2 className="h-4 w-4" />
                ) : (
                  <VolumeX className="h-4 w-4" />
                )}
              </button>
            </Tooltip>

            {/* Browser reminder permission button (desktop / supported mobile) */}
            {!notificationsEnabled &&
              typeof window !== 'undefined' &&
              'Notification' in window && (
                <Tooltip
                  label="Reminders"
                  description="Allow gentle browser notifications."
                >
                  <button
                    type="button"
                    onClick={enableNotifications}
                    aria-label="Enable reminders"
                    className="hidden h-8 w-8 items-center justify-center rounded-full text-white/75 transition hover:bg-white/[0.09] hover:text-[var(--accent)] active:scale-95 sm:flex sm:h-8.5 sm:w-8.5"
                  >
                    <Bell className="h-4 w-4" />
                  </button>
                </Tooltip>
              )}

            {/* Interactive tour button */}
            <Tooltip
              label="Quick tour"
              description="Walk through Today, Week, Vision & Year."
              align="right"
            >
              <button
                type="button"
                onClick={onOpenTour}
                aria-label="Take a quick tour"
                className="flex h-8 w-8 items-center justify-center rounded-full text-white/75 transition hover:bg-white/[0.09] hover:text-white active:scale-95 sm:h-8.5 sm:w-8.5"
              >
                <HelpCircle className="h-4 w-4" />
              </button>
            </Tooltip>

            <span className="mx-0.5 h-4 w-px bg-white/[0.1]" />

            {/* Sliders / Settings */}
            <Tooltip
              label="Set up your year"
              description="Edit profile, habits, targets & backup."
              align="right"
            >
              <button
                type="button"
                onClick={onOpenSettings}
                aria-label="Set up your year"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.06] text-white transition hover:bg-[var(--accent)] hover:text-[var(--accent-text)] active:scale-95 sm:h-8.5 sm:w-8.5"
              >
                <SlidersHorizontal className="h-4 w-4" />
              </button>
            </Tooltip>
          </div>
        </div>
      </div>
    </header>
  );
}
