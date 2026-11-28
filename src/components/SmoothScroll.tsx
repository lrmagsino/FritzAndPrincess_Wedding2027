"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { setLenis } from "@/lib/scroll";

gsap.registerPlugin(ScrollTrigger);

/** Lenis smooth scrolling. Disabled entirely for visitors who prefer reduced motion. */
export function SmoothScroll() {
  useEffect(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const lenis = new Lenis({ autoRaf: false, lerp: 0.09, smoothWheel: true });
      const removeScrollListener = lenis.on("scroll", ScrollTrigger.update);
      const raf = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(raf);
      setLenis(lenis);

      return () => {
        gsap.ticker.remove(raf);
        removeScrollListener();
        setLenis(null);
        lenis.destroy();
      };
    });
    return () => media.revert();
  }, []);
  return null;
}
