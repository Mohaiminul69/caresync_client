"use client";

import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { motion, MotionConfig } from "motion/react";
import { useState } from "react";

import { SectionHeading } from "@/components/home/section-heading";
import { testimonials } from "@/lib/home-data";
import { cn } from "@/lib/utils";

export function Testimonials() {
  const [index, setIndex] = useState(0);
  const total = testimonials.length;
  const current = testimonials[index];

  return (
    <div className="flex flex-col gap-12 lg:flex-row lg:items-center">
      <div className="flex min-w-0 flex-1 flex-col gap-5.5">
        <SectionHeading
          eyebrow="Patient feedback"
          title="Care that fits around real life"
        >
          Reviews come only from patients who completed a paid consultation.
        </SectionHeading>
        <div className="flex gap-2.5">
          <button
            type="button"
            aria-label="Previous testimonial"
            onClick={() => setIndex((index - 1 + total) % total)}
            className="flex size-12 items-center justify-center rounded-full border border-line-strong bg-card hover:bg-soft"
          >
            <ChevronLeft aria-hidden className="size-5" />
          </button>
          <button
            type="button"
            aria-label="Next testimonial"
            onClick={() => setIndex((index + 1) % total)}
            className="flex size-12 items-center justify-center rounded-full bg-brand text-white hover:bg-brand-dark"
          >
            <ChevronRight aria-hidden className="size-5" />
          </button>
        </div>
      </div>

      <figure
        aria-live="polite"
        className="flex min-w-0 flex-col gap-6 rounded-3xl border border-line bg-canvas p-6 sm:p-10 lg:flex-[1.6]"
      >
        <div role="img" aria-label="5 out of 5 stars" className="flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star key={star} aria-hidden className="size-5 fill-star text-star" />
          ))}
        </div>
        <MotionConfig reducedMotion="user">
          <motion.blockquote
            key={index}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            className="min-h-33.5 text-lg leading-[1.6] font-medium sm:text-[21px]"
          >
            “{current.quote}”
          </motion.blockquote>
        </MotionConfig>
        <figcaption className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              aria-hidden
              className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#ddf1ee] font-bold text-[#075a56]"
            >
              {current.initials}
            </div>
            <div>
              <div className="font-bold">{current.name}</div>
              <div className="text-sm text-muted">{current.meta}</div>
            </div>
          </div>
          <div aria-hidden className="flex gap-2">
            {testimonials.map((item, i) => (
              <span
                key={item.name}
                className={cn(
                  "h-2 rounded-full transition-all",
                  i === index ? "w-7 bg-brand" : "w-2 bg-step"
                )}
              />
            ))}
          </div>
        </figcaption>
      </figure>
    </div>
  );
}
