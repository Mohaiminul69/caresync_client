"use client";

import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

/** Splits "10,000+" into "", 10000, 0 decimals, "+" (and "98.4%" into 98.4, 1 decimal, "%"). */
function parse(value: string) {
  const match = /^([^\d]*)([\d,]+(?:\.\d+)?)(.*)$/.exec(value);
  if (!match) return null;
  const [, prefix, number, suffix] = match;
  return {
    prefix: prefix!,
    target: Number(number!.replace(/,/g, "")),
    decimals: number!.split(".")[1]?.length ?? 0,
    suffix: suffix!,
  };
}

/**
 * Counts a stat up from zero the first time it scrolls into view.
 * The final value is in the HTML, so it reads correctly without JavaScript,
 * for search engines and screen readers, and with reduced motion turned on.
 */
export function CountUp({ value, duration = 1.6 }: { value: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const reduceMotion = useReducedMotion();
  const parts = parse(value);

  useEffect(() => {
    const el = ref.current;
    if (!inView || reduceMotion || !el || !parts) return;
    const format = (n: number) =>
      `${parts.prefix}${n.toLocaleString("en-US", {
        minimumFractionDigits: parts.decimals,
        maximumFractionDigits: parts.decimals,
      })}${parts.suffix}`;
    // Writes straight to the DOM, so the count does not re-render React on every frame.
    const controls = animate(0, parts.target, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (n) => {
        el.textContent = format(n);
      },
    });
    return () => controls.stop();
    // parts is derived from value, which is the real dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduceMotion, value, duration]);

  return (
    <>
      <span className="sr-only">{value}</span>
      <span ref={ref} aria-hidden className="tabular-nums">
        {value}
      </span>
    </>
  );
}
