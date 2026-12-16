import { useEffect, useRef, useState } from "react";

interface CountUpProps {
  value: number;
  /** Animation length in ms. */
  duration?: number;
  className?: string;
}

/**
 * Renders a number that counts from its previous value to the new one, so a
 * change in a live count is noticed. Jumps straight to the value when the
 * operator has asked for reduced motion.
 */
export function CountUp({ value, duration = 700, className }: CountUpProps) {
  const [shown, setShown] = useState(value);
  const fromRef = useRef(0);

  useEffect(() => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const from = fromRef.current;
    fromRef.current = value;
    if (reduce || from === value) {
      setShown(value);
      return;
    }

    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 4); // ease-out quart
      setShown(Math.round(from + (value - from) * eased));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, duration]);

  return <span className={className}>{shown}</span>;
}
