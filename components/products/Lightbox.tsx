"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";

import { Arrow } from "@/components/ui/Arrow";
import { Icon } from "@/components/ui/Icon";
import { Media } from "@/components/ui/Media";

import styles from "./Lightbox.module.css";
import type { GalleryItem } from "./types";

interface Props {
  items: readonly GalleryItem[];
  index: number;
  onIndexChange: (next: number) => void;
  onClose: () => void;
}

const FOCUSABLE =
  'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

export function Lightbox({ items, index, onIndexChange, onClose }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const item = items[index];
  const total = items.length;

  const step = useCallback(
    (delta: number) => onIndexChange((index + delta + total) % total),
    [index, total, onIndexChange],
  );

  /* Keyboard: Esc closes, arrows walk the catalogue, Tab stays inside the panel. */
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === "ArrowLeft" && total > 1) {
        event.preventDefault();
        step(-1);
        return;
      }
      if (event.key === "ArrowRight" && total > 1) {
        event.preventDefault();
        step(1);
        return;
      }
      if (event.key !== "Tab") return;

      const panel = panelRef.current;
      if (!panel) return;
      const focusable = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)];
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, step, total]);

  /* Hold the page still, and keep its width so the layout cannot jump. */
  useEffect(() => {
    const { body, documentElement } = document;
    const gap = window.innerWidth - documentElement.clientWidth;
    const { overflow, paddingRight } = body.style;

    body.style.overflow = "hidden";
    if (gap > 0) body.style.paddingRight = `${gap}px`;

    return () => {
      body.style.overflow = overflow;
      body.style.paddingRight = paddingRight;
    };
  }, []);

  /* Send focus in on open, and hand it back to the card on close. */
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    return () => opener?.focus?.();
  }, []);

  if (typeof document === "undefined" || !item) return null;

  const titleId = "lightbox-title";

  return createPortal(
    <div
      className={styles.backdrop}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className={styles.panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        ref={panelRef}
      >
        <div className={styles.stage}>
          {item.image ? (
            <Media
              media={item.image}
              className={styles.shot}
              sizes="(max-width: 900px) 100vw, 58vw"
              priority
            />
          ) : (
            <div className={styles.stageEmpty}>
              <Icon name="fi-rr-picture" className={styles.stageEmptyIcon} />
              <p>Sample on request</p>
            </div>
          )}
        </div>

        <div className={styles.info}>
          <div className={styles.infoTop}>
            <p className={styles.taxonomy}>
              {item.lineName ? (
                <>
                  <span>{item.lineName}</span>
                  <span className={styles.taxSep} aria-hidden="true">
                    /
                  </span>
                </>
              ) : null}
              <span>{item.categoryName}</span>
            </p>
            <h2 className={styles.name} id={titleId}>
              {item.name}
            </h2>
          </div>

          <div className={styles.actions}>
            <Link
              href="/#contact"
              className={`btn btn-primary ${styles.quoteBtn}`}
              onClick={onClose}
            >
              Request a quote <Arrow />
            </Link>

            {total > 1 ? (
              <div className={styles.productNav}>
                <button
                  type="button"
                  className={styles.productNavBtn}
                  onClick={() => step(-1)}
                  aria-label="Previous product"
                >
                  <Icon name="fi-rr-angle-left" />
                  <span>Prev</span>
                </button>
                <span className={styles.counter}>
                  {String(index + 1).padStart(2, "0")} /{" "}
                  {String(total).padStart(2, "0")}
                </span>
                <button
                  type="button"
                  className={styles.productNavBtn}
                  onClick={() => step(1)}
                  aria-label="Next product"
                >
                  <span>Next</span>
                  <Icon name="fi-rr-angle-right" />
                </button>
              </div>
            ) : (
              <span className={styles.counter}>01 / 01</span>
            )}
          </div>
        </div>

        <button
          type="button"
          className={styles.close}
          onClick={onClose}
          aria-label="Close product viewer"
          ref={closeRef}
        >
          <Icon name="fi-rr-cross-small" />
        </button>
      </div>
    </div>,
    document.body,
  );
}
