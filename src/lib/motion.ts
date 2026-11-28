"use client";

import { useCallback, useEffect, useSyncExternalStore, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));

export function useMediaQuery(query: string, serverValue = false): boolean {
  const subscribe = useCallback(
    (notify: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", notify);
      return () => list.removeEventListener("change", notify);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}

export const useReducedMotion = () => useMediaQuery("(prefers-reduced-motion: reduce)");

/** Writes a 0–1 `--progress` custom property as the element scrolls through the viewport. */
export function useScrollLinkedProgress(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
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
        if (conditions?.reduceMotion) {
          gsap.set(el, { "--progress": 1 });
          return;
        }

        gsap.fromTo(
          el,
          { "--progress": 0 },
          {
            "--progress": 1,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: conditions?.smallScreen ? "top 80%" : "top 70%",
              end: conditions?.smallScreen ? "bottom 70%" : "bottom 65%",
              scrub: conditions?.smallScreen ? 0.2 : 0.35,
            },
          },
        );
      },
    );
    return () => media.revert();
  }, [ref]);
}
