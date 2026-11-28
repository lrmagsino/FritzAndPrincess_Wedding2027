"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  onReveal?: () => void;
}

/** Reveals content once as it enters the viewport. */
export function Reveal({ children, delay = 0, className, onReveal }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    const media = gsap.matchMedia();
    media.add(
      {
        largeScreen: "(min-width: 768px)",
        reduceMotion: "(prefers-reduced-motion: reduce)",
        smallScreen: "(max-width: 767px)",
      },
      ({ conditions }) => {
        if (conditions?.reduceMotion) return;

        const targets = el.children.length > 1 ? Array.from(el.children) : el;
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true,
          },
          onComplete: () => onReveal?.(),
        });
        timeline.fromTo(
          targets,
          { autoAlpha: 0, y: 22 },
          {
            autoAlpha: 1,
            y: 0,
            duration: conditions?.smallScreen ? 0.58 : 0.72,
            delay: delay / 1000,
            stagger: el.children.length > 1 ? (conditions?.smallScreen ? 0.05 : 0.075) : 0,
            ease: "power3.out",
            clearProps: "opacity,visibility,transform",
          },
        );
      },
    );
    return () => media.revert();
  }, [delay, onReveal]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
