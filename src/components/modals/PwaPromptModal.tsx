import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Download, Bell, Smartphone, CheckCircle2 } from 'lucide-react';
import { usePlannerStore } from '../../store/usePlannerStore';

const DISMISS_KEY = 'focus-2027-pwa-prompt-dismissed-at';
const COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000; // 7 days quiet after dismissal
const SHOW_DELAY_MS = 8500; // Calm delay so user explores first without irritation

interface PwaPromptModalProps {
  tourOpen: boolean;
}

function isStandaloneMode(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    Boolean(nav.standalone)
  );
}

function isIOS(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

export function PwaPromptModal({ tourOpen }: PwaPromptModalProps) {
  const tourDone = usePlannerStore((s) => s.tourDone);
  const pwaPromptEvent = usePlannerStore((s) => s.pwaPromptEvent);
  const setPwaPromptEvent = usePlannerStore((s) => s.setPwaPromptEvent);
  const notificationsEnabled = usePlannerStore((s) => s.notificationsEnabled);
  const enableNotifications = usePlannerStore((s) => s.enableNotifications);

  const [open, setOpen] = useState(false);
  const [installed, setInstalled] = useState(() => isStandaloneMode());

  useEffect(() => {
    const onInstalled = () => {
      setInstalled(true);
      setPwaPromptEvent(null);
    };
    window.addEventListener('appinstalled', onInstalled);
    return () => window.removeEventListener('appinstalled', onInstalled);
  }, [setPwaPromptEvent]);

  useEffect(() => {
    // Wait until the first-time tour finishes so modals never overlap
    if (!tourDone || tourOpen) return;

    const canOfferNotif =
      typeof window !== 'undefined' &&
      'Notification' in window &&
      Notification.permission === 'default' &&
      !notificationsEnabled;

    const canOfferInstall = !installed && (Boolean(pwaPromptEvent) || isIOS());

    // Nothing useful to ask
    if (!canOfferInstall && !canOfferNotif) return;

    // Respect 7-day cooldown after dismissal
    try {
      const last = Number(localStorage.getItem(DISMISS_KEY) || 0);
      if (last && Date.now() - last < COOLDOWN_MS) return;
    } catch {
      // Ignore storage access errors
    }

    const timer = window.setTimeout(() => {
      setOpen(true);
    }, SHOW_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [tourDone, tourOpen, installed, pwaPromptEvent, notificationsEnabled]);

  const dismiss = () => {
    setOpen(false);
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      // Ignore
    }
  };

  const handleInstall = async () => {
    const promptEvt = pwaPromptEvent as (Event & { prompt?: () => Promise<void> }) | null;
    if (!promptEvt?.prompt) return;
    await promptEvt.prompt();
    setPwaPromptEvent(null);
  };

  const handleEnableNotifications = async () => {
    await enableNotifications();
  };

  const showNotifRow =
    typeof window !== 'undefined' && 'Notification' in window;
  const iosNeedsManual = !installed && !pwaPromptEvent && isIOS();

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={dismiss}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-3 backdrop-blur-[2px] sm:items-center sm:p-4"
        >
          <motion.div
            initial={{ y: 24, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 18, opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl border border-[var(--accent)]/35 bg-[#141714]/98 p-5 shadow-2xl shadow-black/70 backdrop-blur-xl"
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
                  <Smartphone className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-white">
                    Make Focus 2027 feel native
                  </h2>
                  <p className="text-xs text-[#9aa09a]">
                    Quick optional setup — zero spam
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={dismiss}
                aria-label="Close popup"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-white/80 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2.5">
              {/* PWA Install option */}
              {!installed && pwaPromptEvent && (
                <button
                  type="button"
                  onClick={handleInstall}
                  className="flex w-full items-center justify-between gap-3 rounded-2xl bg-[var(--accent)] px-4 py-3 text-left text-[var(--accent-text)] transition hover:brightness-110 active:scale-[0.98]"
                >
                  <div className="flex items-center gap-3">
                    <Download className="h-4 w-4 shrink-0 stroke-[2.5]" />
                    <div>
                      <p className="text-xs font-extrabold">Install app (PWA)</p>
                      <p className="text-[11px] font-medium opacity-80">
                        Opens full-screen &amp; works offline
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-black/15 px-2.5 py-1 text-[10px] font-bold">
                    Install
                  </span>
                </button>
              )}

              {iosNeedsManual && (
                <div className="rounded-2xl border border-white/10 bg-[#1c1f1c] px-4 py-3 text-xs text-[#d6dcd6]">
                  <p className="font-bold text-white">Install on iPhone / iPad</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#a6aca6]">
                    Tap <strong className="text-white">Share</strong> in Safari, then{' '}
                    <strong className="text-[var(--accent)]">Add to Home Screen</strong>.
                  </p>
                </div>
              )}

              {/* Notifications option */}
              {showNotifRow && (
                <button
                  type="button"
                  disabled={notificationsEnabled}
                  onClick={handleEnableNotifications}
                  className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition ${
                    notificationsEnabled
                      ? 'border-[var(--accent)]/40 bg-[var(--accent-soft)] text-white'
                      : 'border-white/10 bg-[#1c1f1c] text-white hover:border-[var(--accent)]/50 active:scale-[0.98]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {notificationsEnabled ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                    ) : (
                      <Bell className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                    )}
                    <div>
                      <p className="text-xs font-bold">
                        {notificationsEnabled
                          ? 'Reminders enabled'
                          : 'Enable gentle reminders'}
                      </p>
                      <p className="text-[11px] text-[#9ea49e]">
                        Soft chimes only on streaks &amp; milestones
                      </p>
                    </div>
                  </div>
                  {!notificationsEnabled && (
                    <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold text-[var(--accent)]">
                      Allow
                    </span>
                  )}
                </button>
              )}
            </div>

            <div className="mt-4 flex items-center justify-between">
              <span className="text-[10px] text-[#757c75]">
                Won&apos;t ask again for 7 days if dismissed
              </span>
              <button
                type="button"
                onClick={dismiss}
                className="rounded-full px-3 py-1.5 text-xs font-semibold text-[#b8beb8] hover:text-white"
              >
                Not now
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
