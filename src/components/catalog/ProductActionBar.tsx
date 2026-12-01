"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Check, PencilLine, ShoppingBag } from "lucide-react";
import { naira } from "@/lib/format";
import { cn } from "@/lib/utils";
import WhatsAppIcon from "./WhatsAppIcon";

/** Height above the safe area, kept in step with the classes below. */
const BAR_HEIGHT = "4.75rem";

/** How long "Added" shows on the cart button. */
const ADDED_MS = 1800;

/**
 * The product page's own bottom bar on phones and tablets, in place of the
 * site-wide tab bar (which hides on /product/*), as in a shopping app.
 *
 * It is a live order summary: the total for the area chosen above, counting
 * to its new value as the area or colour changes, and a chip with the area
 * and unit price that jumps back to the area stepper. WhatsApp is the green
 * icon; Add to cart confirms in place.
 *
 * Publishes its height as `--mobile-bar-offset` so the chat launcher clears it.
 */
export function ProductActionBar({
  unitPrice,
  quantity,
  unit,
  compareAtUnitPrice,
  imageUrl,
  canBuy,
  buyLabel,
  onAddToCart,
  onEditArea,
  whatsAppHref,
}: {
  unitPrice: number | null;
  quantity: number;
  /** "m²", "m", "packs"… */
  unit: string;
  /** The price before an offer, per unit, when there is one. */
  compareAtUnitPrice?: number | null;
  /** The chosen colour's photo. */
  imageUrl?: string | null;
  canBuy: boolean;
  buyLabel: string;
  onAddToCart: () => void;
  onEditArea: () => void;
  whatsAppHref: string;
}) {
  const [added, setAdded] = useState(false);
  const addedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const total = unitPrice !== null ? unitPrice * quantity : null;
  const shown = useCountTo(total);
  const saving =
    compareAtUnitPrice && unitPrice !== null && compareAtUnitPrice > unitPrice
      ? (compareAtUnitPrice - unitPrice) * quantity
      : null;

  useEffect(() => {
    const root = document.documentElement;
    const narrow = window.matchMedia("(max-width: 1023px)");
    const apply = () =>
      root.style.setProperty(
        "--mobile-bar-offset",
        narrow.matches ? `calc(${BAR_HEIGHT} + env(safe-area-inset-bottom))` : "0px",
      );
    // A frame later as well: the site tab bar resets the offset as it hides.
    apply();
    const frame = window.requestAnimationFrame(apply);
    narrow.addEventListener("change", apply);
    return () => {
      window.cancelAnimationFrame(frame);
      narrow.removeEventListener("change", apply);
      root.style.setProperty("--mobile-bar-offset", "0px");
    };
  }, []);

  useEffect(
    () => () => {
      if (addedTimer.current) clearTimeout(addedTimer.current);
    },
    [],
  );

  const add = () => {
    onAddToCart();
    setAdded(true);
    if (addedTimer.current) clearTimeout(addedTimer.current);
    addedTimer.current = setTimeout(() => setAdded(false), ADDED_MS);
  };

  return (
    <div
      role="region"
      aria-label="Buy this product"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background pb-[env(safe-area-inset-bottom)] shadow-[0_-12px_32px_-14px_oklch(0.2_0.01_90/0.25)] lg:hidden"
    >
      <div className="container-fluid flex h-[4.75rem] items-center gap-3">
        {imageUrl && (
          <span className="relative hidden h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-muted ring-1 ring-border min-[420px]:block">
            <Image src={imageUrl} alt="" fill sizes="48px" className="object-cover" />
          </span>
        )}

        <div className="min-w-0 flex-1">
          {total !== null ? (
            <>
              <p className="flex items-baseline gap-1.5 leading-tight">
                <span className="truncate font-mono text-[clamp(15px,4.4vw,18px)] font-semibold tabular-nums">
                  {naira(Math.round(shown ?? total))}
                </span>
                {saving && (
                  <span className="hidden shrink-0 rounded-full bg-gold/15 px-1.5 py-px font-display text-[10px] font-semibold text-[#8a6a12] min-[520px]:inline">
                    Save {naira(Math.round(saving))}
                  </span>
                )}
              </p>
              <button
                type="button"
                onClick={onEditArea}
                aria-label={`Change the area, now ${quantity} ${unit}`}
                className="mt-1 inline-flex max-w-full items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground transition active:bg-border"
              >
                <span className="truncate tabular-nums">
                  {quantity} {unit} · {naira(unitPrice)}/{unit}
                </span>
                <PencilLine className="h-3 w-3 shrink-0" aria-hidden />
              </button>
              {/* Announce the new total without the counting in between. */}
              <span className="sr-only" aria-live="polite">
                Total {naira(total)} for {quantity} {unit}
              </span>
            </>
          ) : (
            <>
              <p className="truncate font-display text-[15px] font-semibold leading-tight">
                Price on request
              </p>
              <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                Ask for today&apos;s price
              </p>
            </>
          )}
        </div>

        <a
          href={whatsAppHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Order on WhatsApp"
          title="Order on WhatsApp"
          className={cn(
            "inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#1DAA53] text-white shadow-[0_6px_16px_-8px_rgb(29_170_83/0.8)] transition active:scale-[0.96] active:bg-[#178F46]",
            canBuy ? "w-12" : "px-5 font-display text-[13px] font-semibold",
          )}
        >
          <WhatsAppIcon className="h-[22px] w-[22px]" aria-hidden />
          {!canBuy && "Ask on WhatsApp"}
        </a>

        {canBuy && (
          <button
            type="button"
            onClick={add}
            className={cn(
              "inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl px-4 font-display text-[13px] font-semibold text-primary-foreground transition-[background-color,transform] duration-300 active:scale-[0.97] min-[380px]:px-5",
              added ? "bg-[#1DAA53]" : "bg-charcoal active:bg-charcoal-dark",
            )}
          >
            {added ? (
              <>
                <Check className="h-4 w-4" aria-hidden />
                Added
              </>
            ) : (
              <>
                <ShoppingBag className="hidden h-4 w-4 min-[380px]:block" aria-hidden />
                {buyLabel}
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * Eases a number to each new value (~0.4s), so a change in the total is
 * noticed. Jumps straight there when the visitor prefers reduced motion.
 */
function useCountTo(target: number | null): number | null {
  const [value, setValue] = useState(target);
  const from = useRef(target);

  useEffect(() => {
    const start = from.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Nothing to count from or to ("price on request"), or no motion wanted.
    const duration = target === null || start === null || reduced ? 0 : 400;
    const began = performance.now();
    let frame = 0;

    const step = (now: number) => {
      const progress = duration ? Math.min(1, (now - began) / duration) : 1;
      const next =
        target === null || start === null
          ? target
          : start + (target - start) * (1 - (1 - progress) ** 3);
      from.current = next;
      setValue(next);
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target]);

  return value;
}
