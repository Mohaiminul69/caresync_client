"use client";

import { motion, useReducedMotion } from "motion/react";

const TAGS = { div: motion.div, li: motion.li };

/**
 * Fades and lifts its content in the first time it scrolls into view.
 * Pass the card's position as index to stagger a row of cards.
 * Shows content straight away when the user prefers reduced motion.
 */
export function Reveal({
  as = "div",
  index = 0,
  className,
  children,
}: {
  as?: keyof typeof TAGS;
  index?: number;
  className?: string;
  children: React.ReactNode;
}) {
  const reduceMotion = useReducedMotion();
  const Tag = TAGS[as];

  return (
    <Tag
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      // Capped so the last card in a long row is not left waiting.
      transition={{
        duration: 0.5,
        ease: [0.16, 1, 0.3, 1],
        delay: Math.min(index, 5) * 0.08,
      }}
    >
      {children}
    </Tag>
  );
}
