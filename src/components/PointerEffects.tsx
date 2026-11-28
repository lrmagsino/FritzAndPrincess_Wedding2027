"use client";

import { useEffect, useRef } from "react";

export function PointerEffects() {
  const spotlightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(pointer: fine)");
    if (reduced.matches || !finePointer.matches) return;

    let frame = 0;
    let x = -100;
    let y = -100;

    const update = () => {
      frame = 0;
      const spotlight = spotlightRef.current;
      if (spotlight) {
        spotlight.style.setProperty("--pointer-x", `${x}px`);
        spotlight.style.setProperty("--pointer-y", `${y}px`);
      }

      document.querySelectorAll<HTMLElement>("[data-pointer-card]").forEach((card) => {
        const rect = card.getBoundingClientRect();
        const inside = x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
        card.dataset.pointerInside = inside ? "true" : "false";
        if (inside) {
          card.style.setProperty("--pointer-x", `${x - rect.left}px`);
          card.style.setProperty("--pointer-y", `${y - rect.top}px`);
        }
      });

      document.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((button) => {
        const rect = button.getBoundingClientRect();
        const dx = x - (rect.left + rect.width / 2);
        const dy = y - (rect.top + rect.height / 2);
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < 90) {
          const strength = (1 - distance / 90) * 5;
          button.style.setProperty(
            "--magnetic-x",
            `${((dx / rect.width) * strength).toFixed(2)}px`,
          );
          button.style.setProperty(
            "--magnetic-y",
            `${((dy / rect.height) * strength).toFixed(2)}px`,
          );
        } else {
          button.style.setProperty("--magnetic-x", "0px");
          button.style.setProperty("--magnetic-y", "0px");
        }
      });
    };

    const onPointerMove = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    const onPointerLeave = () => {
      x = -100;
      y = -100;
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return <div ref={spotlightRef} className="pointer-spotlight" aria-hidden="true" />;
}
