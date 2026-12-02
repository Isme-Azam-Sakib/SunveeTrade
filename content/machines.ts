import type { MediaRef } from "./types";

/**
 * Machine-park photos for the capabilities page.
 * Only types with a clear, identifiable machine shot from the factory set.
 * Names match `machinery` in `content/about.ts`.
 */
export interface MachineParkShot {
  readonly name: string;
  readonly image: MediaRef;
}

export const machineGallery: readonly MachineParkShot[] = [
  {
    name: "Needle loom machine",
    image: {
      key: "capabilities/machines/needle-loom.webp",
      alt: "ZHENG TAI needle loom weaving white narrow tapes",
    },
  },
  {
    name: "Crochet machine",
    image: {
      key: "capabilities/machines/crochet.webp",
      alt: "Crochet machine producing white elastic tapes",
    },
  },
  {
    name: "Braiding / drawstring machine",
    image: {
      key: "capabilities/machines/braiding-drawstring.webp",
      alt: "Circular braiding machine with white yarn carriers",
    },
  },
  {
    name: "Jacquard machine",
    image: {
      key: "capabilities/machines/jacquard.webp",
      alt: "Jacquard needle loom with dense orange warp yarns",
    },
  },
  {
    name: "Yarn covering machine",
    image: {
      key: "capabilities/machines/yarn-covering.webp",
      alt: "Yarn covering spindles with dark packages on a red rail",
    },
  },
  {
    name: "Warping machine",
    image: {
      key: "capabilities/machines/warping.webp",
      alt: "Warping machine with beam take-up and yarn creel",
    },
  },
  {
    name: "Laser cutting machine",
    image: {
      key: "capabilities/machines/laser-cutting.webp",
      alt: "Laser cutting machines in the laser cutting area",
    },
  },
  {
    name: "Hot-fix motif machine",
    image: {
      key: "capabilities/machines/hot-fix-motif.webp",
      alt: "HT-D hot-fix rhinestone motif machine",
    },
  },
] as const;
