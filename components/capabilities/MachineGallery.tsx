"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { Icon } from "@/components/ui/Icon";
import { Media } from "@/components/ui/Media";
import { machineGallery } from "@/content/machines";

import styles from "./MachineGallery.module.css";

export function MachineGallery() {
  const [index, setIndex] = useState<number | null>(null);

  return (
    <>
      <div className={styles.wall} role="list">
        {machineGallery.map((shot, i) => (
          <button
            key={shot.name}
            type="button"
            className={styles.cell}
            role="listitem"
            onClick={() => setIndex(i)}
            aria-label={`View ${shot.name}`}
          >
            <Media
              media={shot.image}
              sizes="(max-width: 720px) 50vw, (max-width: 1080px) 33vw, 25vw"
              className={styles.frame}
              imgClassName={styles.img}
            />
          </button>
        ))}
      </div>

      {index !== null ? (
        <MachineLightbox
          index={index}
          onIndexChange={setIndex}
          onClose={() => setIndex(null)}
        />
      ) : null}
    </>
  );
}

function MachineLightbox({
  index,
  onIndexChange,
  onClose,
}: {
  index: number;
  onIndexChange: (next: number) => void;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const total = machineGallery.length;
  const shot = machineGallery[index];

  const step = useCallback(
    (delta: number) => onIndexChange((index + delta + total) % total),
    [index, total, onIndexChange],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        step(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        step(1);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, step]);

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

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    return () => opener?.focus?.();
  }, []);

  if (typeof document === "undefined" || !shot) return null;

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
        <p className={styles.caption} id={titleId}>
          {shot.name}
        </p>

        <Media
          media={shot.image}
          className={styles.stage}
          sizes="100vw"
          priority
          imgClassName={styles.stageImg}
        />

        <div className={styles.bar}>
          <button
            type="button"
            className={styles.navBtn}
            onClick={() => step(-1)}
            aria-label="Previous machine"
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
            className={styles.navBtn}
            onClick={() => step(1)}
            aria-label="Next machine"
          >
            <span>Next</span>
            <Icon name="fi-rr-angle-right" />
          </button>
        </div>

        <button
          type="button"
          className={styles.close}
          onClick={onClose}
          aria-label="Close gallery"
          ref={closeRef}
        >
          <Icon name="fi-rr-cross-small" />
        </button>
      </div>
    </div>,
    document.body,
  );
}
