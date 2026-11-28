"use client";

import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function ScrollProgress() {
  const fillRef = useRef<HTMLSpanElement>(null);
  const [percent, setPercent] = useState(0);
  const lastPercent = useRef(0);
  const lastScrollTop = useRef(0);

  useLayoutEffect(() => {
    const fill = fillRef.current;
    if (!fill) return;

    const media = gsap.matchMedia();
    media.add(
      {
        screen: "screen",
        reduceMotion: "(prefers-reduced-motion: reduce)",
      },
      () => {
        let refreshFrame = 0;
        let updateFrame = 0;
        const updateProgress = () => {
          const root = document.documentElement;
          const maxScroll = Math.max(0, root.scrollHeight - window.innerHeight);
          const scrollTop = Math.max(0, Math.min(window.scrollY || root.scrollTop, maxScroll));
          const progress = maxScroll > 0 ? scrollTop / maxScroll : 0;
          const nextPercent = Math.round(progress * 100);

          gsap.set(fill, { scaleX: progress });
          if (lastPercent.current !== nextPercent) {
            lastPercent.current = nextPercent;
            setPercent(nextPercent);
          }
          if (scrollTop !== lastScrollTop.current) {
            fill
              .closest<HTMLElement>(".scroll-progress")
              ?.setAttribute("data-direction", scrollTop < lastScrollTop.current ? "up" : "down");
            lastScrollTop.current = scrollTop;
          }
        };
        const scheduleUpdate = () => {
          if (updateFrame) return;
          updateFrame = window.requestAnimationFrame(() => {
            updateFrame = 0;
            updateProgress();
          });
        };
        const resizeObserver =
          typeof ResizeObserver === "undefined"
            ? null
            : new ResizeObserver(() => {
                if (refreshFrame) return;
                refreshFrame = window.requestAnimationFrame(() => {
                  refreshFrame = 0;
                  ScrollTrigger.refresh();
                });
              });
        resizeObserver?.observe(document.body);
        window.addEventListener("scroll", scheduleUpdate, { passive: true });
        window.addEventListener("resize", scheduleUpdate);
        ScrollTrigger.addEventListener("refresh", scheduleUpdate);
        const initialFrame = window.requestAnimationFrame(updateProgress);

        return () => {
          window.cancelAnimationFrame(initialFrame);
          if (updateFrame) window.cancelAnimationFrame(updateFrame);
          if (refreshFrame) window.cancelAnimationFrame(refreshFrame);
          window.removeEventListener("scroll", scheduleUpdate);
          window.removeEventListener("resize", scheduleUpdate);
          ScrollTrigger.removeEventListener("refresh", scheduleUpdate);
          resizeObserver?.disconnect();
        };
      },
    );

    return () => media.revert();
  }, []);

  return (
    <div
      className="scroll-progress"
      role="progressbar"
      aria-label="Page scroll progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      aria-valuetext={`${percent}% scrolled`}
      data-direction="down"
    >
      <span className="scroll-progress-track" aria-hidden="true">
        <span ref={fillRef} className="scroll-progress-fill" />
      </span>
      <svg className="scroll-progress-direction" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M8 13V3m-4 4 4-4 4 4" />
      </svg>
      <span className="scroll-progress-value" aria-hidden="true">
        {percent}%
      </span>
    </div>
  );
}
