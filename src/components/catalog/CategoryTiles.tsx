import Image from "next/image";
import Link from "next/link";
import { getCategories } from "@/lib/api/catalog";
import { categoryHref } from "@/lib/floor-families";

/**
 * The material families as tiles — the first decision most shoppers make, so
 * it sits above the filters rather than inside them. Small on phones (a row
 * of thumbnails, like an app's category strip) so the products still start
 * on the first screen.
 */
export async function CategoryTiles() {
  const categories = (await getCategories()).filter((category) => !category.parent);

  if (categories.length === 0) return null;

  return (
    <nav aria-label="Shop by material">
      <ul className="-mx-5 flex snap-x scroll-px-5 gap-2.5 overflow-x-auto px-5 pb-1 scrollbar-none sm:mx-0 sm:gap-3 sm:px-0 sm:pb-2 sm:[scrollbar-width:thin]">
        {categories.map((category) => (
          <li key={category.slug} className="w-[4.5rem] shrink-0 snap-start sm:w-40">
            <Link href={categoryHref(category.slug)} className="group block">
              <span className="relative block aspect-square overflow-hidden rounded-2xl bg-muted sm:rounded-xl">
                {category.image_url && (
                  <Image
                    src={category.image_url}
                    alt=""
                    fill
                    sizes="(min-width: 640px) 160px, 72px"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                )}
              </span>
              <span className="mt-1.5 line-clamp-2 text-center font-display text-[11px] font-semibold leading-tight transition group-hover:text-gold sm:mt-2 sm:truncate sm:text-sm">
                {category.name}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
