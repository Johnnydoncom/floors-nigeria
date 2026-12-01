import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { BackButton } from "./BackButton";
import { cn } from "@/lib/utils";

export type Crumb = { name: string; url: string };

/**
 * Where the visitor is, and the way back.
 *
 * Phones get an app's top row instead of a trail that wraps onto three lines:
 * Back, the parent section as a link, and optional page actions on the right
 * (share, save). From `md` it is a one-line trail; the current page truncates
 * rather than wrapping.
 *
 * `trail` runs from Home to the current page (last item).
 */
export function Breadcrumbs({
  trail,
  actions,
  className,
}: {
  trail: Crumb[];
  actions?: ReactNode;
  className?: string;
}) {
  const parent = trail.at(-2) ?? trail[0];

  return (
    <nav aria-label="Breadcrumb" className={className}>
      <div className="flex h-12 items-center gap-1 md:hidden">
        <BackButton fallback={parent.url} />
        {parent.url !== "/" && (
          <>
            <span className="h-4 w-px shrink-0 bg-border" aria-hidden />
            <Link
              href={parent.url}
              className="min-w-0 truncate px-2 text-[13px] text-muted-foreground transition active:text-foreground"
            >
              {parent.name}
            </Link>
          </>
        )}
        {actions && <div className="ml-auto flex shrink-0 items-center gap-1">{actions}</div>}
      </div>

      <ol className="hidden min-w-0 items-center gap-1.5 text-[13px] text-muted-foreground md:flex">
        {trail.map((crumb, index) => {
          const last = index === trail.length - 1;
          return (
            <li
              key={crumb.url}
              className={cn("flex items-center gap-1.5", last ? "min-w-0" : "shrink-0")}
            >
              {index > 0 && <ChevronRight className="h-3.5 w-3.5 opacity-60" aria-hidden />}
              {last ? (
                <span aria-current="page" className="truncate text-foreground">
                  {crumb.name}
                </span>
              ) : (
                <Link href={crumb.url} className="transition hover:text-foreground">
                  {crumb.name}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
