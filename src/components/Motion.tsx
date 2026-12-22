import { useEffect, useRef, useState } from 'react';
import type { MouseEvent as ReactMouseEvent, ReactNode } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion';

export const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

export const SPRING_SILK = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 32,
  mass: 0.85,
};

export const SPRING_TACTILE = {
  type: 'spring' as const,
  stiffness: 520,
  damping: 26,
  mass: 0.7,
};

export const VIEWPORT_ONCE = { once: true, amount: 0.12 as const };

export function PageStage({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.36, ease: EASE_EDITORIAL }}
    >
      {children}
    </motion.div>
  );
}

export function Reveal({
  children,
  delay = 0,
  y = 14,
  className = '',
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.48, delay, ease: EASE_EDITORIAL }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Architectural gold-leaf specular spotlight card.
 * Tracks cursor position smoothly with damped springs for tactile luxury.
 */
export function SpotlightCard({
  children,
  className = '',
  intensity = 0.14,
}: {
  children: ReactNode;
  className?: string;
  intensity?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const rawX = useMotionValue(-200);
  const rawY = useMotionValue(-200);
  const rawOpacity = useMotionValue(0);

  const x = useSpring(rawX, { stiffness: 220, damping: 28 });
  const y = useSpring(rawY, { stiffness: 220, damping: 28 });
  const opacity = useSpring(rawOpacity, { stiffness: 180, damping: 26 });

  const background = useMotionTemplate`radial-gradient(520px circle at ${x}px ${y}px, color-mix(in srgb, var(--gold) ${Math.round(intensity * 100)}%, transparent), transparent 62%)`;

  function handleMove(event: ReactMouseEvent<HTMLDivElement>) {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    rawX.set(event.clientX - rect.left);
    rawY.set(event.clientY - rect.top);
    rawOpacity.set(1);
  }

  function handleLeave() {
    rawOpacity.set(0);
  }

  return (
    <div
      ref={ref}
      className={`spotlight-surface ${className}`}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
    >
      <motion.span
        aria-hidden="true"
        className="spotlight-glow"
        style={{ background, opacity }}
      />
      {children}
    </div>
  );
}

/**
 * Smooth editorial numeric counter that ticks up when value changes.
 */
export function AnimatedNumber({ value, duration = 680 }: { value: number; duration?: number }) {
  const [display, setDisplay] = useState(0);
  const prevRef = useRef(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplay(value);
      prevRef.current = value;
      return;
    }

    const startValue = prevRef.current;
    const delta = value - startValue;
    if (delta === 0) {
      setDisplay(value);
      return;
    }

    const startTime = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 4);
      setDisplay(Math.round(startValue + delta * eased));
      if (progress < 1) {
        frame = window.requestAnimationFrame(step);
      } else {
        prevRef.current = value;
      }
    };
    frame = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frame);
  }, [value, duration]);

  return <>{display.toLocaleString('fr-FR')}</>;
}

/**
 * Precision animated SVG ring for daily reading goal progression.
 */
export function ProgressRing({
  percent,
  size = 62,
  stroke = 4,
  label,
}: {
  percent: number;
  size?: number;
  stroke?: number;
  label?: string;
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - clamped / 100);

  return (
    <div className="progress-ring" style={{ width: size, height: size }} aria-hidden="true">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          className="progress-ring-track"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={stroke}
          fill="none"
        />
        <motion.circle
          className="progress-ring-value"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.9, delay: 0.18, ease: EASE_EDITORIAL }}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      {label !== undefined && <span className="progress-ring-label">{label}</span>}
    </div>
  );
}

/**
 * Fine ornamental gold rule with central diamond motif.
 */
export function OrnamentalRule({ className = '' }: { className?: string }) {
  return (
    <motion.div
      className={`ornamental-rule ${className}`}
      aria-hidden="true"
      initial={{ opacity: 0, scaleX: 0.72 }}
      animate={{ opacity: 1, scaleX: 1 }}
      transition={{ duration: 0.65, ease: EASE_EDITORIAL }}
    >
      <span className="ornamental-line" />
      <span className="ornamental-diamond" />
      <span className="ornamental-line" />
    </motion.div>
  );
}
