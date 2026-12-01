"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { hasInAppHistory } from "@/lib/nav-history";
import { cn } from "@/lib/utils";

/**
 * An app's back button: the previous page when the visitor came from within
 * the site, otherwise `fallback` (the parent section) — never off the site.
 */
export function BackButton({
  fallback,
  label = "Back",
  className,
}: {
  fallback: string;
  label?: string;
  className?: string;
}) {
  const router = useRouter();

  return (
    <button
      type="button"
      onClick={() => (hasInAppHistory() ? router.back() : router.push(fallback))}
      className={cn(
        "-ml-2 inline-flex h-10 shrink-0 items-center gap-0.5 rounded-full pl-1 pr-3 font-display text-sm font-semibold transition active:bg-muted",
        className,
      )}
    >
      <ChevronLeft className="h-5 w-5" aria-hidden />
      {label}
    </button>
  );
}
