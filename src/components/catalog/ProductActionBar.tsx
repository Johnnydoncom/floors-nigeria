"use client";

import { useEffect } from "react";
import { ShoppingBag } from "lucide-react";
import { naira } from "@/lib/format";
import WhatsAppIcon from "./WhatsAppIcon";

/** Height above the safe area, kept in step with the classes below. */
const BAR_HEIGHT = "4.25rem";

/**
 * The product page's own bottom bar on phones and tablets, in place of the
 * site-wide tab bar (which hides on /product/*): the price, and the two ways
 * to buy — WhatsApp and the cart — always under the thumb, however far down
 * the specifications the shopper has read.
 *
 * Publishes its height as `--mobile-bar-offset` so the chat launcher clears it.
 */
export function ProductActionBar({
  price,
  unitLabel,
  canBuy,
  buyLabel,
  onAddToCart,
  whatsAppHref,
}: {
  price: number | null;
  unitLabel: string | null;
  canBuy: boolean;
  buyLabel: string;
  onAddToCart: () => void;
  whatsAppHref: string;
}) {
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

  return (
    <div
      role="region"
      aria-label="Buy this product"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/[0.98] pb-[env(safe-area-inset-bottom)] shadow-[0_-10px_30px_-12px_oklch(0.2_0.01_90/0.22)] lg:hidden"
    >
      <div className="container-fluid flex h-[4.25rem] items-center gap-2.5">
        <div className="min-w-0 shrink-0">
          <p className="font-mono text-base font-semibold leading-tight tabular-nums">
            {price !== null ? naira(price) : "On request"}
          </p>
          {unitLabel && price !== null && (
            <p className="text-[11px] leading-tight text-muted-foreground">{unitLabel}</p>
          )}
        </div>

        <div className="ml-auto flex min-w-0 flex-1 items-center justify-end gap-2 sm:max-w-md">
          <a
            href={whatsAppHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Order on WhatsApp"
            className="inline-flex h-11 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-md bg-[#1DAA53] px-3 font-display text-[13px] font-semibold text-white transition active:scale-[0.98] active:bg-[#178F46]"
          >
            <WhatsAppIcon className="h-5 w-5 shrink-0" aria-hidden />
            <span className="truncate">
              {canBuy ? (
                <>
                  Order<span className="hidden min-[400px]:inline"> on WhatsApp</span>
                </>
              ) : (
                "Order on WhatsApp"
              )}
            </span>
          </a>

          {canBuy && (
            <button
              type="button"
              onClick={onAddToCart}
              className="inline-flex h-11 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-md bg-charcoal px-3 font-display text-[13px] font-semibold text-primary-foreground transition active:scale-[0.98] active:bg-charcoal-dark"
            >
              <ShoppingBag className="hidden h-4 w-4 shrink-0 min-[380px]:block" aria-hidden />
              <span className="truncate">{buyLabel}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
