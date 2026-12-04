"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { Icon } from "@/components/ui/Icon";
import { easeInCubic, easeOutCubic, map } from "@/lib/scroll-frame";
import { useBuild, useScrollFrame } from "@/lib/use-scroll-frame";

import styles from "./MaskReveal.module.css";

const CUT_TEXT = "Made to spec";

/**
 * Muted, looping, chromeless — a moving backdrop, not a video to watch.
 * `loop=1` only works on a single video when `playlist` repeats its own id.
 */
const BG_VIDEO_ID = "PrOY8nDKEE8";
const BG_VIDEO_SRC =
  `https://www.youtube-nocookie.com/embed/${BG_VIDEO_ID}` +
  `?autoplay=1&mute=1&loop=1&playlist=${BG_VIDEO_ID}` +
  `&controls=0&fs=0&disablekb=1&modestbranding=1&rel=0` +
  `&iv_load_policy=3&playsinline=1&cc_load_policy=0`;

/** Watchable player: native controls, sound on. */
const WATCH_VIDEO_SRC =
  `https://www.youtube-nocookie.com/embed/${BG_VIDEO_ID}` +
  `?autoplay=1&mute=0&controls=1&modestbranding=1&rel=0&playsinline=0` +
  `&iv_load_policy=3&cc_load_policy=0`;

export function MaskReveal() {
  const wrapRef = useRef<HTMLElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const textRef = useRef<SVGTextElement>(null);
  const dotRef = useRef<SVGCircleElement>(null);
  const groupRef = useRef<SVGGElement>(null);
  const paperRef = useRef<SVGRectElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const capRef = useRef<HTMLParagraphElement>(null);
  const finalRef = useRef<HTMLDivElement>(null);
  const [watching, setWatching] = useState(false);

  /** Where the full stop sits, and how far it has to scale to clear the screen. */
  const dot = useRef({ x: 0, y: 0, r: 10 });
  const maxScale = useRef(60);

  useBuild((vw, vh) => {
    const svg = svgRef.current;
    const text = textRef.current;
    const circle = dotRef.current;
    if (!svg || !text || !circle) return;

    svg.setAttribute("viewBox", `0 0 ${vw} ${vh}`);

    let fontSize = 200;
    text.setAttribute("font-size", String(fontSize));
    text.setAttribute("x", "0");
    text.setAttribute("y", "0");

    let length = text.getComputedTextLength() || fontSize * 5.2;
    const r0 = fontSize * 0.085;
    let gap = fontSize * 0.07;
    fontSize *= Math.min(
      (vw * 0.86) / (length + gap + r0 * 2),
      (vh * 0.34) / 200,
    );

    text.setAttribute("font-size", String(fontSize));
    length = text.getComputedTextLength() || fontSize * 5.2;

    const r = fontSize * 0.085;
    gap = fontSize * 0.07;
    const total = length + gap + r * 2;
    const x0 = (vw - total) / 2;
    const baseline = vh * 0.46 + fontSize * 0.34;

    text.setAttribute("x", String(x0));
    text.setAttribute("y", String(baseline));

    dot.current = { x: x0 + length + gap + r, y: baseline - r, r };
    circle.setAttribute("cx", String(dot.current.x));
    circle.setAttribute("cy", String(dot.current.y));
    circle.setAttribute("r", String(r));

    maxScale.current = (Math.hypot(vw, vh) / r) * 1.15;
  });

  useScrollFrame(({ vh }) => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    const rect = wrap.getBoundingClientRect();
    if (rect.bottom <= 0 || rect.top >= vh) return;

    const progress = map(-rect.top, 0, rect.height - vh);

    // Mask opens through the middle of the track.
    const zoom = map(progress, 0.08, 0.68);
    const scale = 1 + (maxScale.current - 1) * easeInCubic(zoom);
    const { x, y } = dot.current;

    if (paperRef.current) {
      paperRef.current.style.opacity = (1 - map(zoom, 0.9, 1)).toFixed(3);
    }
    groupRef.current?.setAttribute(
      "transform",
      `translate(${x} ${y}) scale(${scale.toFixed(3)}) translate(${-x} ${-y})`,
    );

    // Headline + play fade in, then out as the frame settles.
    const finalIn = map(progress, 0.66, 0.78);
    const finalOut = map(progress, 0.84, 0.94);
    const fo = finalIn * (1 - finalOut);

    const final = finalRef.current;
    if (final) {
      final.style.setProperty("--fo", fo.toFixed(3));
      final.style.setProperty(
        "--fy",
        `${30 * (1 - easeOutCubic(finalIn)) - 18 * finalOut}px`,
      );
      final.toggleAttribute("data-ready", fo > 0.55);
    }

    const settle = easeOutCubic(map(progress, 0.84, 1));
    const bg = bgRef.current;
    if (bg) {
      bg.style.setProperty("--settle", settle.toFixed(4));
      // Scrim for the headline beat, then clear for the clean player.
      const scrimIn = map(progress, 0.58, 0.74);
      const scrimOut = map(progress, 0.86, 0.96);
      bg.style.setProperty(
        "--scrim",
        (scrimIn * (1 - scrimOut)).toFixed(3),
      );
    }

    const frame = frameRef.current;
    if (frame) {
      frame.toggleAttribute("data-settled", settle > 0.92);
    }

    const cap = capRef.current;
    if (cap) {
      const fade = map(progress, 0.04, 0.16);
      cap.style.setProperty("--co", (1 - fade).toFixed(3));
      cap.style.setProperty("--cy", `${-fade * 20}px`);
    }
  });

  return (
    <section className={styles.wrap} aria-labelledby="mask-title" ref={wrapRef}>
      <div className={styles.stick}>
        <div className={styles.bg} ref={bgRef}>
          <div className={styles.frame} ref={frameRef}>
            <iframe
              className={styles.player}
              src={BG_VIDEO_SRC}
              title="Background video"
              tabIndex={-1}
              allow="autoplay; encrypted-media"
            />
            <span className={styles.bgShield} aria-hidden="true" />
            <button
              type="button"
              className={styles.frameHit}
              aria-label="Play the film"
              aria-haspopup="dialog"
              onClick={() => setWatching(true)}
            />
          </div>
        </div>

        <svg className={styles.svg} aria-hidden="true" ref={svgRef}>
          <defs>
            <mask id="cut" maskUnits="userSpaceOnUse">
              <rect x="0" y="0" width="100%" height="100%" fill="#fff" />
              <g ref={groupRef}>
                <text ref={textRef} fill="#000">
                  {CUT_TEXT}
                </text>
                <circle ref={dotRef} fill="#000" r="10" />
              </g>
            </mask>
          </defs>
          <rect
            ref={paperRef}
            x="0"
            y="0"
            width="100%"
            height="100%"
            fill="#faf8f4"
            mask="url(#cut)"
          />
        </svg>

        <p className={styles.cap} ref={capRef}>
          Every trim starts from your spec sheet.
        </p>

        <div className={styles.final} ref={finalRef}>
          <div>
            <h2 id="mask-title">
              Six product lines, <em>one origin.</em>
            </h2>
            <p>
              Sampled before bulk, then delivered on the dates in your order.
            </p>
            <button
              type="button"
              className={styles.play}
              onClick={() => setWatching(true)}
              aria-haspopup="dialog"
            >
              <span className={styles.playPulse} aria-hidden="true" />
              <span className={styles.playPulse} aria-hidden="true" />
              <span className={styles.playCore} aria-hidden="true">
                <Icon name="fi-rr-play" className={styles.playIcon} />
              </span>
              <span className={styles.playLabel}>Play the film</span>
            </button>
          </div>
        </div>
      </div>

      {watching ? <VideoWatch onClose={() => setWatching(false)} /> : null}
    </section>
  );
}

function VideoWatch({ onClose }: { onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  const exit = useCallback(() => {
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => undefined);
    }
    onClose();
  }, [onClose]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        exit();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [exit]);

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

    const stage = stageRef.current;
    if (stage?.requestFullscreen) {
      void stage.requestFullscreen().catch(() => undefined);
    }

    const onFsChange = () => {
      if (!document.fullscreenElement) onClose();
    };
    document.addEventListener("fullscreenchange", onFsChange);

    return () => {
      document.removeEventListener("fullscreenchange", onFsChange);
      opener?.focus?.();
    };
  }, [onClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className={styles.watchBackdrop}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) exit();
      }}
    >
      <div
        className={styles.watchPanel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        ref={panelRef}
      >
        <p className={styles.watchCaption} id={titleId}>
          Sunvee Trade International
        </p>

        <div className={styles.watchStage} ref={stageRef}>
          <iframe
            className={styles.watchPlayer}
            src={WATCH_VIDEO_SRC}
            title="Sunvee factory film"
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            allowFullScreen
          />
        </div>

        <button
          type="button"
          className={styles.watchClose}
          onClick={exit}
          aria-label="Close video"
          ref={closeRef}
        >
          <Icon name="fi-rr-cross-small" />
        </button>
      </div>
    </div>,
    document.body,
  );
}
