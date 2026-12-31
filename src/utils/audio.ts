/**
 * Selective Web Audio notification sound engine.
 * Plays soft, calm chimes ONLY on meaningful moments (notifications,
 * all habits completed, closing the day, or unmute preview).
 */

type ChimeType = 'notification' | 'celebration' | 'sunrise' | 'preview';

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx) {
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  volume = 0.08,
  type: OscillatorType = 'sine'
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);

  gain.gain.setValueAtTime(0.0001, ctx.currentTime + startOffset);
  gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + startOffset + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startOffset + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + startOffset);
  osc.stop(ctx.currentTime + startOffset + duration + 0.02);
}

export function playChime(type: ChimeType, enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  switch (type) {
    case 'preview':
      // Gentle single soft ping when turning sound on
      playTone(ctx, 587.33, 0, 0.28, 0.07, 'sine');
      break;

    case 'notification':
      // Calm two-note notification chime (D5 -> A5)
      playTone(ctx, 587.33, 0, 0.25, 0.08, 'triangle');
      playTone(ctx, 880, 0.11, 0.42, 0.08, 'sine');
      break;

    case 'celebration':
      // Warm ascending major chord arpeggio when all daily habits are done
      playTone(ctx, 523.25, 0, 0.35, 0.07, 'sine');
      playTone(ctx, 659.25, 0.09, 0.38, 0.075, 'sine');
      playTone(ctx, 783.99, 0.18, 0.42, 0.08, 'sine');
      playTone(ctx, 1046.5, 0.28, 0.65, 0.085, 'triangle');
      break;

    case 'sunrise':
      // Soft ambient close-the-day chord
      playTone(ctx, 392.0, 0, 0.9, 0.055, 'sine');
      playTone(ctx, 493.88, 0.12, 0.95, 0.05, 'sine');
      playTone(ctx, 587.33, 0.24, 1.1, 0.055, 'sine');
      break;
  }
}

export function triggerBrowserNotification(title: string, body: string) {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission === 'granted') {
    try {
      new Notification(title, {
        body,
        icon: '/pwa-icon.svg',
        badge: '/favicon.svg',
        silent: true, // We handle sound selectively via Web Audio API
      });
    } catch {
      // Silently ignore on restricted contexts
    }
  }
}
