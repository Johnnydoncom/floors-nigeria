import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getProducts } from "@/lib/api/catalog";
import type { ProductCard as ProductCardData } from "@/lib/api/types";
import { categoryHref } from "@/lib/floor-families";
import { ScrollRail } from "@/components/home/ScrollRail";
import { ProductCard } from "./ProductCard";

const LIMIT = 8;

/** One row at every size: two cards and a peek on a phone, four on a desktop. */
const ITEM = "w-[44vw] max-w-[19rem] shrink-0 snap-start sm:w-[34vw] md:w-[28vw] lg:w-[23%]";

/**
 * "Similar products" under a product (§9).
 *
 * Curated `related_products` come first; most imported products have none, so
 * the list is topped up from the product's own category, then its parent,
 * never repeating the product itself. One swipeable row at every size, as in
 * a shopping app, with arrow buttons from `md`.
 */
export async function SimilarProducts({
  productId,
  related,
  categories,
}: {
  productId: number;
  related: ProductCardData[];
  /** The product's categories, most specific first. */
  categories: { name: string; slug: string }[];
}) {
  const picked = new Map<number, ProductCardData>();
  const add = (list: ProductCardData[]) => {
    for (const product of list) {
      if (picked.size >= LIMIT) return;
      if (product.id !== productId && !picked.has(product.id)) picked.set(product.id, product);
    }
  };

  add(related);
  for (const category of categories) {
    if (picked.size >= LIMIT) break;
    const page = await getProducts({ categories: [category.slug], per_page: LIMIT + 1 });
    add(page.data);
  }

  const products = [...picked.values()];
  if (products.length === 0) return null;

  const home = categories[0];

  return (
    <section aria-labelledby="similar-heading" className="border-t border-border py-10 md:py-14">
      <ScrollRail
        label="Similar products"
        className="container-fluid"
        header={
          <div className="flex items-end justify-between gap-4">
            <h2 id="similar-heading" className="type-h3">
              Similar products
            </h2>
            {home && (
              <Link
                href={categoryHref(home.slug)}
                className="group inline-flex shrink-0 items-center gap-1.5 font-display text-sm font-semibold"
              >
                View all
                <ArrowRight
                  className="h-4 w-4 transition group-hover:translate-x-0.5"
                  aria-hidden
                />
              </Link>
            )}
          </div>
        }
      >
        {products.map((product) => (
          <li key={product.id} className={ITEM}>
            <ProductCard product={product} />
          </li>
        ))}
      </ScrollRail>
    </section>
  );
}
