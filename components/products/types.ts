import type { MediaRef } from "@/content/types";

/** One product item flattened for the catalogue grid and lightbox viewer. */
export interface GalleryItem {
  /** Unique across the catalogue: `<line slug>/<category slug>/<item slug>`. */
  readonly key: string;
  readonly lineSlug?: string;
  readonly lineName?: string;
  readonly categorySlug: string;
  readonly categoryName: string;
  readonly name: string;
  readonly image?: MediaRef;
}
