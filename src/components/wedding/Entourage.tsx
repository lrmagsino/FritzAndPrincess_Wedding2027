"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/assets";
import { Section } from "./Section";
import { Reveal } from "./Reveal";

const invitationPages = [
  {
    src: "/entourage/page-1.png",
    width: 768,
    height: 1077,
    description: "Families and principal sponsors",
  },
  {
    src: "/entourage/page-2.png",
    width: 768,
    height: 1075,
    description: "Secondary sponsors and wedding party",
  },
] as const;

export function Entourage() {
  const [isOpen, setIsOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [activePage, setActivePage] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openButtonRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<number | null>(null);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.querySelector<HTMLButtonElement>(".entourage-modal-close-icon")?.focus({
      preventScroll: true,
    });

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  useEffect(
    () => () => {
      if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    },
    [],
  );

  const closeDetails = () => {
    const dialog = dialogRef.current;
    if (!dialog?.open || closeTimer.current !== null) return;

    setIsClosing(true);
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 180;
    closeTimer.current = window.setTimeout(() => {
      closeTimer.current = null;
      dialog.close();
    }, duration);
  };

  const changePage = (pageIndex: number) => {
    setActivePage(Math.max(0, Math.min(invitationPages.length - 1, pageIndex)));
  };

  const activeInvitationPage = invitationPages[activePage];

  return (
    <Section
      id="entourage"
      tone="light"
      eyebrow="Entourage"
      title="The people beside us"
      intro="Meet the people who will stand with us on our special day."
    >
      <Reveal className="entourage-card-reveal">
        <button
          ref={openButtonRef}
          type="button"
          className="entourage-invitation-card"
          data-card-transition
          aria-expanded={isOpen}
          aria-controls="entourage-details"
          onClick={() => {
            setActivePage(0);
            setIsClosing(false);
            setIsOpen(true);
          }}
        >
          <span className="label entourage-invitation-kicker">Our wedding party</span>
          <span className="display entourage-invitation-title">The Entourage</span>
          <span className="entourage-invitation-action">
            View the Entourage
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M5 12h14m-6-6 6 6-6 6" />
            </svg>
          </span>
        </button>
      </Reveal>

      <dialog
        ref={dialogRef}
        id="entourage-details"
        className={`entourage-dialog${isClosing ? " is-closing" : ""}`}
        aria-labelledby="entourage-dialog-title"
        aria-describedby="entourage-page-description"
        aria-modal="true"
        data-lenis-prevent
        onCancel={(event) => {
          event.preventDefault();
          closeDetails();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeDetails();
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            changePage(activePage - 1);
          } else if (event.key === "ArrowRight") {
            event.preventDefault();
            changePage(activePage + 1);
          }
        }}
        onClose={() => {
          setIsOpen(false);
          setIsClosing(false);
          setActivePage(0);
          requestAnimationFrame(() => openButtonRef.current?.focus({ preventScroll: true }));
        }}
      >
        <div className="entourage-dialog-content">
          <header className="entourage-dialog-header">
            <div>
              <p className="label">A celebration of the people we love</p>
              <h2 id="entourage-dialog-title" className="display">
                The Entourage
              </h2>
            </div>
            <button
              type="button"
              className="entourage-modal-close-icon"
              aria-label="Close entourage"
              onClick={closeDetails}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            </button>
          </header>

          <p id="entourage-page-description" className="sr-only" aria-live="polite">
            Page {activePage + 1} of {invitationPages.length}: {activeInvitationPage.description}.
          </p>

          <div
            className="entourage-image-stage"
            onTouchStart={(event) => {
              touchStartX.current = event.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(event) => {
              const startX = touchStartX.current;
              const endX = event.changedTouches[0]?.clientX;
              touchStartX.current = null;
              if (startX === null || endX === undefined || Math.abs(endX - startX) < 48) return;
              changePage(activePage + (endX < startX ? 1 : -1));
            }}
          >
            <Image
              key={activeInvitationPage.src}
              src={asset(activeInvitationPage.src)}
              alt={`The Entourage invitation, page ${activePage + 1} of ${invitationPages.length}: ${activeInvitationPage.description}.`}
              width={activeInvitationPage.width}
              height={activeInvitationPage.height}
              sizes="(max-width: 640px) 88vw, (max-width: 1024px) 78vw, 720px"
              unoptimized
              draggable={false}
              className="entourage-invitation-image"
            />
          </div>

          <footer className="entourage-dialog-footer">
            <button
              type="button"
              className="btn entourage-dialog-button"
              onClick={() => changePage(activePage - 1)}
              disabled={activePage === 0}
              aria-label="Previous entourage page"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="m15 5-7 7 7 7" />
              </svg>
              Previous
            </button>
            <span className="label entourage-page-count" aria-hidden="true">
              Page {activePage + 1} of {invitationPages.length}
            </span>
            <button
              type="button"
              className="btn entourage-dialog-button"
              onClick={() => changePage(activePage + 1)}
              disabled={activePage === invitationPages.length - 1}
              aria-label="Next entourage page"
            >
              Next
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="m9 5 7 7-7 7" />
              </svg>
            </button>
            <button
              type="button"
              className="btn entourage-dialog-button entourage-exit-button"
              onClick={closeDetails}
            >
              Exit
            </button>
          </footer>
        </div>
      </dialog>
    </Section>
  );
}
