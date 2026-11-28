"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/assets";
import { friendlyReminders } from "@/lib/wedding";
import { Section } from "./Section";
import { Reveal } from "./Reveal";

const BPI_ACCOUNT_NUMBER = "0319305276";

export function GiftSection({ inline = false }: { inline?: boolean }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">("idle");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openButtonRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.querySelector<HTMLButtonElement>(".gift-modal-close-icon")?.focus({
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

  const copyBpiAccountNumber = async () => {
    try {
      await navigator.clipboard.writeText(BPI_ACCOUNT_NUMBER);
      setCopyStatus("copied");
    } catch (error) {
      console.error("Unable to copy the BPI account number.", error);
      setCopyStatus("error");
    }
  };

  const giftDetails = (
    <div className={inline ? "gift-details-inline" : "gift-details-launch"}>
      <button
        ref={openButtonRef}
        type="button"
        className="btn btn-solid gift-toggle"
        data-card-transition
        aria-expanded={isOpen}
        aria-controls="gift-details"
        onClick={() => {
          setCopyStatus("idle");
          setIsClosing(false);
          setIsOpen(true);
        }}
      >
        View gift details
      </button>
      <dialog
        ref={dialogRef}
        id="gift-details"
        className={`gift-dialog${isClosing ? " is-closing" : ""}`}
        aria-labelledby="gift-dialog-title"
        aria-describedby="gift-dialog-description"
        aria-modal="true"
        data-lenis-prevent
        onCancel={(event) => {
          event.preventDefault();
          closeDetails();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeDetails();
        }}
        onClose={() => {
          setIsOpen(false);
          setIsClosing(false);
          setCopyStatus("idle");
          requestAnimationFrame(() => openButtonRef.current?.focus({ preventScroll: true }));
        }}
      >
        <div className="gift-dialog-content">
          <header className="gift-dialog-header">
            <div>
              <p className="label eyebrow">A little something for our future</p>
              <h2 id="gift-dialog-title" className="display">
                Gift Details
              </h2>
            </div>
            <button
              type="button"
              className="gift-modal-close-icon"
              aria-label="Close gift details"
              onClick={closeDetails}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            </button>
          </header>
          <p id="gift-dialog-description" className="gift-dialog-intro">
            Thank you for your love and generosity.
          </p>
          <div className="gift-payment-grid">
            <article className="gift-payment-card" data-pointer-card>
              <h3 className="display">Maya</h3>
              <p className="gift-payment-instruction">
                Scan the QR code or use the account details below.
              </p>
              <div className="gift-qr-frame">
                <Image
                  src={asset("/gifts/maya-qr-code.png")}
                  alt="Maya payment QR code."
                  width={456}
                  height={456}
                  sizes="(max-width: 640px) 84vw, (max-width: 900px) 42vw, 360px"
                  unoptimized
                  className="gift-qr-image"
                />
              </div>
            </article>
            <article className="gift-payment-card" data-pointer-card>
              <h3 className="display">BPI</h3>
              <p className="gift-payment-instruction">
                Scan the QR code or use the account details below.
              </p>
              <div className="gift-qr-frame">
                <Image
                  src={asset("/gifts/bpi-qr-code.png")}
                  alt="BPI InstaPay payment QR code for wedding gift payments."
                  width={321}
                  height={321}
                  sizes="(max-width: 640px) 84vw, (max-width: 900px) 42vw, 360px"
                  unoptimized
                  className="gift-qr-image"
                />
              </div>
              <p className="label gift-account-label">Account number</p>
              <p className="gift-account-number">{BPI_ACCOUNT_NUMBER}</p>
              <button
                type="button"
                className="btn gift-modal-button gift-copy-button"
                onClick={copyBpiAccountNumber}
              >
                Copy account number
              </button>
              <p className="gift-copy-status" role="status" aria-live="polite">
                {copyStatus === "copied"
                  ? "Account number copied."
                  : copyStatus === "error"
                    ? "Could not copy automatically. You can select and copy the account number above."
                    : ""}
              </p>
            </article>
            <article className="gift-payment-card" data-pointer-card>
              <h3 className="display">GCash</h3>
              <p className="gift-payment-instruction">Scan this QR code with GCash.</p>
              <div className="gift-qr-frame">
                <Image
                  src={asset("/gifts/gcash-qr-code.png")}
                  alt="GCash payment QR code."
                  width={365}
                  height={365}
                  sizes="(max-width: 640px) 84vw, (max-width: 900px) 42vw, 28vw"
                  unoptimized
                  className="gift-qr-image"
                />
              </div>
            </article>
          </div>
          <footer className="gift-dialog-footer">
            <button
              type="button"
              className="btn gift-modal-button gift-modal-close-button"
              onClick={closeDetails}
            >
              Close gift details
            </button>
          </footer>
        </div>
      </dialog>
    </div>
  );

  if (inline) return giftDetails;

  return (
    <Section id="gifts" tone="light" eyebrow="Gifts" title="Your presence is the gift" narrow>
      <Reveal className="text-center">
        <p className="text-lg">{friendlyReminders.gifts}</p>
        {giftDetails}
      </Reveal>
    </Section>
  );
}
