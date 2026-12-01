import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Suspense } from "react";
import { CatalogBrowser } from "@/components/catalog/CatalogBrowser";
import { CategoryTiles } from "@/components/catalog/CategoryTiles";
import { hasRefinements, type SearchParamsRecord } from "@/lib/catalog-filters";

type PageProps = {
  searchParams: Promise<SearchParamsRecord>;
};

const DESCRIPTION =
  "Browse every floor Floor Nigeria supplies — SPC and vinyl, engineered wood, artificial grass, epoxy, mats and wall panels. Filter by room, look, finish, thickness and price.";

/**
 * A filtered catalogue is a refinement of this page, not a page of its own, so
 * refined views stay out of the index and point back here (§18).
 */
export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const params = await searchParams;
  const isRefined = hasRefinements(params);

  return pageMetadata({
    title: isRefined && params.q ? `Search: ${params.q}` : "Flooring Catalogue — Shop All Floors",
    description: DESCRIPTION,
    path: "/products",
    // Filtered and searched views point back to the full catalogue.
    noindex: isRefined,
  });
}

export default async function ProductsPage({ searchParams }: PageProps) {
  const params = await searchParams;

  return (
    <>
      {/*
        A short masthead — the title and the material families — so the
        products start within the first screen on a phone.
      */}
      <section className="border-b border-border bg-surface/50 pt-2 sm:pt-header">
        <div className="container-fluid space-y-4 py-4 sm:space-y-6 sm:py-6 lg:py-8">
          <div className="max-w-3xl">
            <p className="font-display text-[11px] font-semibold uppercase tracking-[0.24em] text-gold">
              Catalogue
            </p>
            <h1 className="mt-1 type-h1">Every floor we supply, in one place.</h1>
            <p className="mt-2 hidden text-muted-foreground sm:block">
              Filter by room, look, finish and budget — then see your choice in your own space.
            </p>
          </div>

          <Suspense fallback={<div className="h-[104px] sm:h-[188px]" aria-hidden />}>
            <CategoryTiles />
          </Suspense>
        </div>
      </section>

      <div id="catalogue" className="scroll-mt-24">
        <CatalogBrowser basePath="/products" searchParams={Promise.resolve(params)} />
      </div>
    </>
  );
}
