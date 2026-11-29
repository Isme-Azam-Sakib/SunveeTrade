import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PageShell } from "@/components/layout/PageShell";
import { ProductCatalogue } from "@/components/products/ProductCatalogue";
import { StitchLink } from "@/components/ui/StitchLink";
import { getProductLine, productLines } from "@/content/products";

import styles from "../products.module.css";

/** Pre-render every product line at build time (technical spec §2). */
export function generateStaticParams() {
  return productLines.map((line) => ({ line: line.slug }));
}

/** Catalog edits go live on the next revalidation, no redeploy needed. */
export const revalidate = 86_400;

/** Slugs come from the repo, so anything else is a genuine 404. */
export const dynamicParams = false;

export async function generateMetadata(
  props: PageProps<"/products/[line]">,
): Promise<Metadata> {
  const { line: slug } = await props.params;
  const line = getProductLine(slug);
  if (!line) return {};

  return {
    title: line.name,
    description: line.tagline,
    alternates: { canonical: `/products/${line.slug}` },
    openGraph: {
      title: line.name,
      description: line.tagline,
      type: "website",
    },
  };
}

export default async function ProductLinePage(
  props: PageProps<"/products/[line]">,
) {
  const { line: slug } = await props.params;
  const line = getProductLine(slug);
  if (!line) notFound();

  const productCount = line.categories.reduce(
    (total, category) => total + category.items.length,
    0,
  );

  return (
    <PageShell>
      <section className={`wrap ${styles.head}`}>
        <div className={styles.headRow}>
          <div>
            <p className={styles.crumbs}>
              <Link href="/">Home</Link> /{" "}
              <Link href="/products">Products</Link> / {line.name}
            </p>
            <h1 className={styles.title}>{line.name}</h1>
            <p className="lede">{line.intro}</p>
          </div>

          <dl className={styles.summaryStats}>
            <div>
              <dt>Products</dt>
              <dd>{String(productCount).padStart(2, "0")}</dd>
            </div>
            <div>
              <dt>Categories</dt>
              <dd>{String(line.categories.length).padStart(2, "0")}</dd>
            </div>
            {line.headlineFigure ? (
              <div>
                <dt>Capacity</dt>
                <dd>{line.headlineFigure}</dd>
              </div>
            ) : null}
          </dl>
        </div>
      </section>

      <section
        className={`wrap ${styles.catalogueSection}`}
        aria-label={`${line.name} catalogue`}
      >
        <Suspense fallback={<div className={styles.loadingFallback} />}>
          <ProductCatalogue lines={[line]} lockedLineSlug={line.slug} syncUrl />
        </Suspense>

        <p className={styles.close}>
          <StitchLink href="/#contact">
            Request a quote for {line.name.toLowerCase()}
          </StitchLink>
        </p>
      </section>
    </PageShell>
  );
}
