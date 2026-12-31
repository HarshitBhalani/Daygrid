import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface TooltipProps {
  label: string;
  description?: string;
  delayMs?: number;
  align?: 'center' | 'right';
  children: React.ReactNode;
}

/**
 * Calm hover tooltip with proper delay (default 600ms) so fast cursor
 * movement never flashes or irritates users. Automatically disabled on touch.
 */
export function Tooltip({
  label,
  description,
  delayMs = 600,
  align = 'center',
  children,
}: TooltipProps) {
  const [open, setOpen] = useState(false);
  const timerRef = useRef<number | null>(null);

  const clearTimer = () => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => () => clearTimer(), []);

  const handleEnter = () => {
    // Skip hover tooltips on pure touch devices
    if (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      !window.matchMedia('(hover: hover)').matches
    ) {
      return;
    }
    clearTimer();
    timerRef.current = window.setTimeout(() => {
      setOpen(true);
    }, delayMs);
  };

  const handleLeave = () => {
    clearTimer();
    setOpen(false);
  };

  return (
    <div
      className="relative inline-flex"
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      onFocus={handleEnter}
      onBlur={handleLeave}
      onClick={handleLeave}
    >
      {children}
      <AnimatePresence>
        {open && (
          <motion.div
            role="tooltip"
            initial={{ opacity: 0, y: 4, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 3, scale: 0.96 }}
            transition={{ duration: 0.14 }}
            className={`pointer-events-none absolute top-full z-50 mt-2 w-max max-w-[200px] rounded-xl border border-white/15 bg-[#191d19]/95 px-3 py-2 text-left shadow-xl shadow-black/60 backdrop-blur-lg ${
              align === 'right' ? 'right-0' : 'left-1/2 -translate-x-1/2'
            }`}
          >
            <p className="text-[11px] font-bold leading-tight text-white">
              {label}
            </p>
            {description && (
              <p className="mt-0.5 text-[10px] leading-snug text-[#a6aca6]">
                {description}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
