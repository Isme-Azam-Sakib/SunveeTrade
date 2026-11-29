"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { Icon } from "@/components/ui/Icon";
import { Media } from "@/components/ui/Media";
import type { ProductLine } from "@/content/types";

import { Lightbox } from "./Lightbox";
import styles from "./ProductCatalogue.module.css";
import type { GalleryItem } from "./types";

interface Props {
  lines: readonly ProductLine[];
  /** Set on `/products/[line]` to lock the catalogue to one product line. */
  lockedLineSlug?: string;
  /** Sync active filters with URL query parameters. */
  syncUrl?: boolean;
}

type SortKey = "featured" | "name-asc" | "name-desc";
type GridDensity = "comfortable" | "compact";

interface CatalogueEntry extends GalleryItem {
  readonly defaultIndex: number;
  readonly lineSlug: string;
  readonly lineName: string;
  readonly searchable: string;
}

const PAGE_SIZE = 36;
const CATEGORY_PREVIEW_LIMIT = 10;

function parseMultiParam(value: string | null): string[] {
  if (!value) return [];
  return value
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
}

export function ProductCatalogue({
  lines,
  lockedLineSlug,
  syncUrl = false,
}: Props) {
  const searchParams = useSearchParams();
  const isLocked = Boolean(lockedLineSlug);

  /* Flatten product lines into a clean list of products (1 primary image each). */
  const allItems = useMemo<CatalogueEntry[]>(() => {
    let idx = 0;
    const out: CatalogueEntry[] = [];
    for (const line of lines) {
      for (const category of line.categories) {
        for (const item of category.items) {
          const searchable = [item.name, category.name, line.name]
            .join(" ")
            .toLowerCase();

          out.push({
            key: `${line.slug}/${category.slug}/${item.slug}`,
            defaultIndex: idx++,
            lineSlug: line.slug,
            lineName: line.name,
            categorySlug: category.slug,
            categoryName: category.name,
            name: item.name,
            image: item.images[0],
            searchable,
          });
        }
      }
    }
    return out;
  }, [lines]);

  const [query, setQuery] = useState(() =>
    syncUrl ? (searchParams.get("q") ?? "") : "",
  );
  const [selectedLines, setSelectedLines] = useState<string[]>(() => {
    if (lockedLineSlug) return [lockedLineSlug];
    if (!syncUrl) return [];
    const valid = new Set(lines.map((l) => l.slug));
    return parseMultiParam(searchParams.get("line")).filter((s) =>
      valid.has(s),
    );
  });
  const [selectedCategories, setSelectedCategories] = useState<string[]>(() =>
    syncUrl ? parseMultiParam(searchParams.get("category")) : [],
  );
  const [sort, setSort] = useState<SortKey>(() => {
    if (!syncUrl) return "featured";
    const s = searchParams.get("sort");
    if (s === "name-asc" || s === "name-desc") return s;
    return "featured";
  });

  const [density, setDensity] = useState<GridDensity>("comfortable");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [openGroups, setOpenGroups] = useState({
    lines: true,
    categories: true,
  });
  const [showAllCategories, setShowAllCategories] = useState(false);

  const drawerCloseRef = useRef<HTMLButtonElement>(null);

  /* Sync filters into the URL without scrolling or triggering a server roundtrip. */
  useEffect(() => {
    if (!syncUrl || typeof window === "undefined") return;
    const params = new URLSearchParams();
    const trimmed = query.trim();
    if (trimmed) params.set("q", trimmed);
    if (!isLocked && selectedLines.length)
      params.set("line", selectedLines.join(","));
    if (selectedCategories.length)
      params.set("category", selectedCategories.join(","));
    if (sort !== "featured") params.set("sort", sort);

    const qs = params.toString();
    const nextUrl = qs
      ? `${window.location.pathname}?${qs}`
      : window.location.pathname;
    window.history.replaceState(null, "", nextUrl);
  }, [syncUrl, isLocked, query, selectedLines, selectedCategories, sort]);

  /* Mobile filter drawer: lock body scroll and handle Escape key. */
  useEffect(() => {
    if (!drawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    drawerCloseRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [drawerOpen]);

  const normalizedQuery = query.trim().toLowerCase();

  const matchesFilters = useCallback(
    (item: CatalogueEntry, ignore?: "line" | "category") => {
      if (normalizedQuery && !item.searchable.includes(normalizedQuery)) {
        return false;
      }
      if (
        ignore !== "line" &&
        selectedLines.length > 0 &&
        !selectedLines.includes(item.lineSlug)
      ) {
        return false;
      }
      if (
        ignore !== "category" &&
        selectedCategories.length > 0 &&
        !selectedCategories.includes(`${item.lineSlug}:${item.categorySlug}`) &&
        !selectedCategories.includes(item.categorySlug)
      ) {
        return false;
      }
      return true;
    },
    [normalizedQuery, selectedLines, selectedCategories],
  );

  const filteredItems = useMemo(() => {
    const matched = allItems.filter((item) => matchesFilters(item));
    if (sort === "featured") return matched;
    const copy = [...matched];
    if (sort === "name-asc") {
      copy.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sort === "name-desc") {
      copy.sort((a, b) => b.name.localeCompare(a.name));
    }
    return copy;
  }, [allItems, matchesFilters, sort]);

  const lineFacets = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of allItems) {
      if (matchesFilters(item, "line")) {
        counts.set(item.lineSlug, (counts.get(item.lineSlug) ?? 0) + 1);
      }
    }
    return lines.map((line) => ({
      slug: line.slug,
      name: line.name,
      count: counts.get(line.slug) ?? 0,
    }));
  }, [allItems, lines, matchesFilters]);

  const categoryFacets = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of allItems) {
      if (matchesFilters(item, "category")) {
        const key = `${item.lineSlug}:${item.categorySlug}`;
        counts.set(key, (counts.get(key) ?? 0) + 1);
      }
    }
    const scopedLines =
      selectedLines.length > 0
        ? lines.filter((l) => selectedLines.includes(l.slug))
        : lines;

    return scopedLines.flatMap((line) =>
      line.categories.map((cat) => {
        const id = `${line.slug}:${cat.slug}`;
        return {
          id,
          slug: cat.slug,
          name: cat.name,
          count: counts.get(id) ?? 0,
        };
      }),
    );
  }, [allItems, lines, selectedLines, matchesFilters]);

  const resetPage = () => setVisibleCount(PAGE_SIZE);

  const toggleLine = (slug: string) => {
    if (isLocked) return;
    resetPage();
    setSelectedLines((prev) => {
      const next = prev.includes(slug)
        ? prev.filter((s) => s !== slug)
        : [...prev, slug];
      if (next.length > 0) {
        setSelectedCategories((cats) =>
          cats.filter((c) => next.some((l) => c.startsWith(`${l}:`))),
        );
      }
      return next;
    });
  };

  const toggleCategory = (id: string) => {
    resetPage();
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id],
    );
  };

  const clearAllFilters = () => {
    resetPage();
    setQuery("");
    if (!isLocked) setSelectedLines([]);
    setSelectedCategories([]);
  };

  const activeChips = useMemo(() => {
    const chips: { id: string; label: string; onRemove: () => void }[] = [];
    if (query.trim()) {
      chips.push({
        id: "q",
        label: `Search: "${query.trim()}"`,
        onRemove: () => {
          resetPage();
          setQuery("");
        },
      });
    }
    if (!isLocked) {
      for (const slug of selectedLines) {
        const line = lines.find((l) => l.slug === slug);
        if (line) {
          chips.push({
            id: `line:${slug}`,
            label: line.name,
            onRemove: () => toggleLine(slug),
          });
        }
      }
    }
    for (const catId of selectedCategories) {
      const match = categoryFacets.find(
        (c) => c.id === catId || c.slug === catId,
      );
      if (match) {
        chips.push({
          id: `cat:${catId}`,
          label: match.name,
          onRemove: () => toggleCategory(catId),
        });
      }
    }
    return chips;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    query,
    isLocked,
    selectedLines,
    selectedCategories,
    lines,
    categoryFacets,
  ]);

  const activeFilterCount = activeChips.length;
  const visibleItems = filteredItems.slice(0, visibleCount);
  const remainingCount = filteredItems.length - visibleItems.length;

  const visibleCategoryFacets = showAllCategories
    ? categoryFacets
    : categoryFacets.slice(0, CATEGORY_PREVIEW_LIMIT);

  const toggleGroup = (key: keyof typeof openGroups) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const renderFilterControls = (idPrefix: string) => (
    <div className={styles.filterGroups}>
      <div className={styles.searchWrap}>
        <label htmlFor={`${idPrefix}-search`} className="sr">
          Search products
        </label>
        <Icon name="fi-rr-search" className={styles.searchIcon} />
        <input
          id={`${idPrefix}-search`}
          type="search"
          value={query}
          onChange={(e) => {
            resetPage();
            setQuery(e.target.value);
          }}
          placeholder="Search products..."
          className={styles.searchInput}
        />
        {query ? (
          <button
            type="button"
            className={styles.searchClear}
            onClick={() => {
              resetPage();
              setQuery("");
            }}
            aria-label="Clear search"
          >
            <Icon name="fi-rr-cross-small" />
          </button>
        ) : null}
      </div>

      {!isLocked && lines.length > 1 ? (
        <div className={styles.facetGroup}>
          <button
            type="button"
            className={styles.facetTrigger}
            aria-expanded={openGroups.lines}
            onClick={() => toggleGroup("lines")}
          >
            <span>Product line</span>
            <Icon
              name="fi-rr-angle-small-down"
              className={styles.facetChevron}
            />
          </button>
          {openGroups.lines ? (
            <ul className={styles.facetList}>
              {lineFacets.map((facet) => {
                const checked = selectedLines.includes(facet.slug);
                return (
                  <li key={facet.slug}>
                    <label
                      className={styles.facetOption}
                      data-empty={facet.count === 0 && !checked}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleLine(facet.slug)}
                        className={styles.checkbox}
                      />
                      <span className={styles.checkboxBox} aria-hidden="true">
                        <Icon name="fi-rr-check" />
                      </span>
                      <span className={styles.facetName}>{facet.name}</span>
                      <span className={styles.facetCount}>{facet.count}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </div>
      ) : null}

      {categoryFacets.length > 1 ? (
        <div className={styles.facetGroup}>
          <button
            type="button"
            className={styles.facetTrigger}
            aria-expanded={openGroups.categories}
            onClick={() => toggleGroup("categories")}
          >
            <span>Category</span>
            <Icon
              name="fi-rr-angle-small-down"
              className={styles.facetChevron}
            />
          </button>
          {openGroups.categories ? (
            <>
              <ul className={styles.facetList}>
                {visibleCategoryFacets.map((cat) => {
                  const checked =
                    selectedCategories.includes(cat.id) ||
                    selectedCategories.includes(cat.slug);
                  return (
                    <li key={cat.id}>
                      <label
                        className={styles.facetOption}
                        data-empty={cat.count === 0 && !checked}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleCategory(cat.id)}
                          className={styles.checkbox}
                        />
                        <span className={styles.checkboxBox} aria-hidden="true">
                          <Icon name="fi-rr-check" />
                        </span>
                        <span className={styles.facetName}>{cat.name}</span>
                        <span className={styles.facetCount}>{cat.count}</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
              {categoryFacets.length > CATEGORY_PREVIEW_LIMIT ? (
                <button
                  type="button"
                  className={styles.showMoreBtn}
                  onClick={() => setShowAllCategories((v) => !v)}
                >
                  {showAllCategories
                    ? "Show fewer categories"
                    : `Show all ${categoryFacets.length} categories`}
                </button>
              ) : null}
            </>
          ) : null}
        </div>
      ) : null}

      {activeFilterCount > 0 ? (
        <button
          type="button"
          className={styles.resetSidebarBtn}
          onClick={clearAllFilters}
        >
          <Icon name="fi-rr-rotate-left" />
          <span>Reset all filters</span>
        </button>
      ) : null}
    </div>
  );

  return (
    <div className={styles.root}>
      <div className={styles.layout}>
        {/* Desktop sticky filter sidebar */}
        <aside className={styles.sidebar} aria-label="Product filters">
          <div className={styles.sidebarHead}>
            <h2 className={styles.sidebarTitle}>
              <Icon name="fi-rr-settings-sliders" />
              <span>Filters</span>
            </h2>
            {isLocked ? (
              <Link href="/products" className={styles.allLinesLink}>
                All lines
              </Link>
            ) : activeFilterCount > 0 ? (
              <button
                type="button"
                className={styles.clearInline}
                onClick={clearAllFilters}
              >
                Clear ({activeFilterCount})
              </button>
            ) : null}
          </div>
          {renderFilterControls("desktop")}
        </aside>

        {/* Main catalogue column */}
        <div className={styles.main}>
          <div className={styles.toolbar}>
            <div className={styles.toolbarLeft}>
              <button
                type="button"
                className={styles.mobileFilterBtn}
                onClick={() => setDrawerOpen(true)}
                aria-expanded={drawerOpen}
                aria-controls="catalogue-filter-drawer"
              >
                <Icon name="fi-rr-settings-sliders" />
                <span>Filters</span>
                {activeFilterCount > 0 ? (
                  <span className={styles.filterBadge}>
                    {activeFilterCount}
                  </span>
                ) : null}
              </button>

              <p className={styles.resultCount} aria-live="polite">
                {filteredItems.length === allItems.length ? (
                  <>
                    Showing <strong>{filteredItems.length}</strong> products
                  </>
                ) : (
                  <>
                    Showing <strong>{filteredItems.length}</strong> of{" "}
                    {allItems.length} products
                  </>
                )}
              </p>
            </div>

            <div className={styles.toolbarRight}>
              <label className={styles.sortWrap}>
                <span className={styles.sortLabel}>Sort</span>
                <select
                  value={sort}
                  onChange={(e) => {
                    resetPage();
                    setSort(e.target.value as SortKey);
                  }}
                  className={styles.sortSelect}
                  aria-label="Sort products"
                >
                  <option value="featured">Featured</option>
                  <option value="name-asc">Name: A to Z</option>
                  <option value="name-desc">Name: Z to A</option>
                </select>
              </label>

              <div
                className={styles.densityToggle}
                role="group"
                aria-label="Grid density"
              >
                <button
                  type="button"
                  className={styles.densityBtn}
                  aria-pressed={density === "comfortable"}
                  onClick={() => setDensity("comfortable")}
                  aria-label="3-column grid"
                  title="3-column grid"
                >
                  <Icon name="fi-rr-apps" />
                </button>
                <button
                  type="button"
                  className={styles.densityBtn}
                  aria-pressed={density === "compact"}
                  onClick={() => setDensity("compact")}
                  aria-label="4-column compact grid"
                  title="4-column compact grid"
                >
                  <Icon name="fi-rr-grid" />
                </button>
              </div>
            </div>
          </div>

          {activeChips.length > 0 ? (
            <div
              className={styles.activeBar}
              role="region"
              aria-label="Active filters"
            >
              {activeChips.map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  className={styles.activeChip}
                  onClick={chip.onRemove}
                  aria-label={`Remove filter: ${chip.label}`}
                >
                  <span>{chip.label}</span>
                  <Icon name="fi-rr-cross-small" />
                </button>
              ))}
              <button
                type="button"
                className={styles.clearAllLink}
                onClick={clearAllFilters}
              >
                Clear all
              </button>
            </div>
          ) : null}

          {visibleItems.length === 0 ? (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>
                <Icon name="fi-rr-search" />
              </div>
              <h3>No matching products</h3>
              <p>
                Try removing a filter or searching for another product name.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={clearAllFilters}
              >
                Reset all filters
              </button>
            </div>
          ) : (
            <>
              <div className={styles.grid} data-density={density}>
                {visibleItems.map((item, i) => (
                  <button
                    type="button"
                    key={item.key}
                    className={styles.card}
                    onClick={() => setLightboxIndex(i)}
                    aria-haspopup="dialog"
                  >
                    <div className={styles.cardMedia}>
                      {item.image ? (
                        <Media
                          media={item.image}
                          className={styles.thumb}
                          imgClassName={styles.thumbImg}
                          sizes="(max-width: 600px) 48vw, (max-width: 1080px) 32vw, 280px"
                          priority={i < 6}
                        />
                      ) : (
                        <div className={styles.noImage}>
                          <Icon name="fi-rr-picture" />
                          <span>Sample on request</span>
                        </div>
                      )}
                    </div>

                    <div className={styles.cardBody}>
                      <p className={styles.cardCategory}>{item.categoryName}</p>
                      <h3 className={styles.cardName}>{item.name}</h3>

                      <div className={styles.cardFoot}>
                        <span className={styles.quickView}>
                          View product
                          <Icon name="fi-rr-eye" />
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              {remainingCount > 0 ? (
                <div className={styles.loadMoreWrap}>
                  <p className={styles.loadMoreMeta}>
                    Showing {visibleItems.length} of {filteredItems.length}{" "}
                    products
                  </p>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() =>
                      setVisibleCount((current) => current + PAGE_SIZE)
                    }
                  >
                    Load more products ({remainingCount} remaining)
                  </button>
                </div>
              ) : null}
            </>
          )}
        </div>
      </div>

      {/* Mobile slide-over filter drawer */}
      {drawerOpen ? (
        <div
          className={styles.drawerBackdrop}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setDrawerOpen(false);
          }}
        >
          <div
            id="catalogue-filter-drawer"
            className={styles.drawer}
            role="dialog"
            aria-modal="true"
            aria-label="Filter products"
          >
            <div className={styles.drawerHead}>
              <h2>Filters</h2>
              <button
                type="button"
                className={styles.drawerClose}
                onClick={() => setDrawerOpen(false)}
                aria-label="Close filters"
                ref={drawerCloseRef}
              >
                <Icon name="fi-rr-cross-small" />
              </button>
            </div>
            <div className={styles.drawerBody}>
              {renderFilterControls("mobile")}
            </div>
            <div className={styles.drawerFoot}>
              {activeFilterCount > 0 ? (
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={clearAllFilters}
                >
                  Reset
                </button>
              ) : null}
              <button
                type="button"
                className={`btn btn-primary ${styles.drawerApply}`}
                onClick={() => setDrawerOpen(false)}
              >
                Show {filteredItems.length}{" "}
                {filteredItems.length === 1 ? "product" : "products"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Product lightbox: walks the currently filtered result set */}
      {lightboxIndex !== null ? (
        <Lightbox
          items={filteredItems}
          index={lightboxIndex}
          onIndexChange={setLightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      ) : null}
    </div>
  );
}
