"use client";

import { useEffect } from "react";

const selector = "[data-card-transition]";
const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
const mobileQuery = "(max-width: 640px)";

function replayClick(button: HTMLButtonElement) {
  button.click();
}

function createOverlay(
  button: HTMLButtonElement,
  reducedMotion: boolean,
  originalVisibility: string,
) {
  const rect = button.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0 || typeof button.animate !== "function") return null;

  const overlay = document.createElement("div");
  overlay.className = "card-transition-overlay";
  overlay.setAttribute("aria-hidden", "true");

  const backdrop = document.createElement("div");
  backdrop.className = "card-transition-backdrop";
  backdrop.style.backdropFilter = reducedMotion ? "none" : "blur(2px)";
  overlay.append(backdrop);

  const clone = button.cloneNode(true) as HTMLButtonElement;
  clone.classList.add("card-transition-clone");
  clone.removeAttribute("data-card-transition");
  clone.removeAttribute("id");
  clone.disabled = true;
  clone.tabIndex = -1;
  clone.querySelectorAll("[id], [tabindex]").forEach((element) => {
    element.removeAttribute("id");
    element.setAttribute("tabindex", "-1");
  });
  clone.style.left = `${rect.left}px`;
  clone.style.top = `${rect.top}px`;
  clone.style.width = `${rect.width}px`;
  clone.style.height = `${rect.height}px`;
  if (clone.classList.contains("tile")) {
    const caption = clone.querySelector<HTMLElement>(".tile-caption");
    if (caption) caption.style.transform = "translateY(0)";
  }
  const tone = button.closest(".tone-light, .tone-dark");
  const context = document.createElement("div");
  context.className = `card-transition-context${tone?.classList.contains("tone-light") ? " tone-light" : tone?.classList.contains("tone-dark") ? " tone-dark" : ""}`;
  context.append(clone);
  overlay.append(context);

  const margin = 16;
  const preferredScale = reducedMotion
    ? 1.02
    : window.matchMedia(mobileQuery).matches
      ? 1.08
      : 1.18;
  const scale = Math.min(
    preferredScale,
    (window.innerWidth - margin * 2) / rect.width,
    (window.innerHeight - margin * 2) / rect.height,
  );
  const translateX = reducedMotion ? 0 : (window.innerWidth - rect.width * scale) / 2 - rect.left;
  const translateY = reducedMotion ? 0 : (window.innerHeight - rect.height * scale) / 2 - rect.top;
  const duration = reducedMotion ? 160 : window.matchMedia(mobileQuery).matches ? 480 : 620;
  const easing = reducedMotion ? "ease-out" : "cubic-bezier(0.2, 0.7, 0.2, 1)";

  document.body.append(overlay);
  button.style.visibility = "hidden";

  const cardAnimation = clone.animate(
    [
      { transform: "translate3d(0, 0, 0) scale(1)", opacity: 1 },
      {
        transform: `translate3d(${translateX}px, ${translateY}px, 0) scale(${scale})`,
        opacity: 1,
      },
    ],
    { duration, easing, fill: "forwards" },
  );
  const backdropAnimation = backdrop.animate([{ opacity: 0 }, { opacity: 1 }], {
    duration: reducedMotion ? 120 : 320,
    easing: "ease-out",
    fill: "forwards",
  });

  return {
    overlay,
    cardAnimation,
    backdropAnimation,
    finish: (onComplete: () => void) => {
      replayClick(button);
      const fade = overlay.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: reducedMotion ? 80 : 160,
        easing: "ease-out",
        fill: "forwards",
      });
      fade.onfinish = () => {
        cardAnimation.oncancel = null;
        backdropAnimation.cancel();
        overlay.remove();
        if (button.isConnected) button.style.visibility = originalVisibility;
        onComplete();
      };
    },
  };
}

export function CardTransition() {
  useEffect(() => {
    let active = false;
    const replaying = new WeakSet<HTMLButtonElement>();

    const onClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const trigger = target.closest<HTMLButtonElement>(selector);
      if (!trigger || trigger.tagName !== "BUTTON") return;
      if (replaying.has(trigger)) {
        replaying.delete(trigger);
        return;
      }
      if (
        event.defaultPrevented ||
        trigger.disabled ||
        event.button !== 0 ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey
      ) {
        return;
      }

      event.preventDefault();
      event.stopImmediatePropagation();
      if (active) return;

      const reducedMotion = window.matchMedia(reducedMotionQuery).matches;
      const originalVisibility = trigger.style.visibility;
      const transition = createOverlay(trigger, reducedMotion, originalVisibility);
      if (!transition) {
        replaying.add(trigger);
        replayClick(trigger);
        return;
      }

      active = true;
      transition.cardAnimation.onfinish = () => {
        replaying.add(trigger);
        transition.finish(() => {
          active = false;
        });
      };
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
