import type { Metadata } from "next";
import Link from "next/link";

import { PageShell } from "@/components/layout/PageShell";
import { Arrow } from "@/components/ui/Arrow";
import { Media } from "@/components/ui/Media";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { productLines } from "@/content/products";

import styles from "./products.module.css";

export const revalidate = 86_400;

export const metadata: Metadata = {
  title: "Products",
  description:
    "Six product lines: narrow fabrics and elastics, lingerie elastic, ribbon and embossed elastic, rhinestones and studs, bra cups and padding, gum tape and packaging.",
  alternates: { canonical: "/products" },
};

export default function ProductsIndexPage() {
  return (
    <PageShell>
      <section className={`wrap ${styles.head}`}>
        <p className={styles.crumbs}>
          <Link href="/">Home</Link> / Products
        </p>
        <h1 className={styles.title}>
          Six product lines, <em>one origin.</em>
        </h1>
        <p className="lede">
          Each business unit runs its own machines and QA, so a single order can
          cover waistband, strap, trim and packing tape.
        </p>
      </section>

      <section
        className={`wrap ${styles.catalogueSection}`}
        aria-label="Product lines"
      >
        <div className={styles.grid}>
          {productLines.map((line, i) => {
            const productCount = line.categories.reduce(
              (sum, category) => sum + category.items.length,
              0,
            );
            return (
              <Link
                href={`/products/${line.slug}`}
                className={styles.card}
                key={line.slug}
                data-rise
                style={{ "--i": i % 3 } as React.CSSProperties}
              >
                <Media
                  media={line.cover}
                  sizes="(max-width: 720px) 100vw, (max-width: 1080px) 50vw, 33vw"
                  imgClassName={styles.cardImg}
                  priority={i < 3}
                />
                <div className={styles.cardContent}>
                  <p className={styles.cardMeta}>
                    {productCount} {productCount === 1 ? "product" : "products"}{" "}
                    / {line.categories.length}{" "}
                    {line.categories.length === 1 ? "category" : "categories"}
                  </p>
                  <h2>{line.name}</h2>
                  <p className={styles.cardTagline}>{line.tagline}</p>
                  <span className={styles.cardCta}>
                    Browse catalogue <Arrow />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
      <ScrollReveal />
    </PageShell>
  );
}
