"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { LayoutGrid, Phone, ShoppingBag, Sparkles } from "lucide-react";
import WhatsAppIcon from "@/components/catalog/WhatsAppIcon";
import { useCart } from "@/lib/cart";
import { whatsAppLink } from "@/lib/format";
import { SHOWROOM_PHONE, WHATSAPP_NUMBER } from "@/lib/site-contact";
import { cn } from "@/lib/utils";

/** Pages with their own controls along the bottom of the screen. */
const HIDDEN_ON = ["/visualizer", "/room-designer", "/cart", "/checkout"];

/** Height of the bar above the safe area, kept in step with its classes. */
const BAR_HEIGHT = "4rem";

/** Scroll distance that counts as a deliberate move, so a jittery thumb does not flicker it. */
const SCROLL_STEP = 8;

/** Near the top or the end of the page the bar always shows. */
const EDGE_PX = 96;

/**
 * Tucks the bar away while the visitor scrolls down to read, and brings it
 * back when they scroll up (looking for something), at the top, and at the
 * end of the page. Also reports whether the page has scrolled at all.
 */
function useScrollTuck(enabled: boolean): { tucked: boolean; scrolled: boolean } {
  const [tucked, setTucked] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (!enabled) return;

    let last = window.scrollY;
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const atEnd = window.innerHeight + y >= document.documentElement.scrollHeight - EDGE_PX;

      setScrolled(y > SCROLL_STEP);

      if (y < EDGE_PX || atEnd) {
        setTucked(false);
        last = y;
        return;
      }

      const moved = y - last;
      if (Math.abs(moved) < SCROLL_STEP) return;
      setTucked(moved > 0);
      last = y;
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [enabled]);

  return { tucked: enabled && tucked, scrolled };
}

/**
 * The phone's tab bar, as in an app: shop, the visualizer, WhatsApp, a call
 * and the cart, one thumb away on every page. A light bar fixed flush to the
 * bottom edge; it slides away while the page is scrolled down and returns on
 * the way back up (see {@link useScrollTuck}).
 *
 * It publishes the room it takes as `--mobile-bar-offset` on <html>, so other
 * floating controls (the chat launcher) sit above it, and follow it down
 * when it tucks away.
 */
export function MobileActionBar() {
  const pathname = usePathname();
  const cart = useCart();

  const hidden = HIDDEN_ON.some((path) => pathname === path || pathname.startsWith(`${path}/`));
  const { tucked, scrolled } = useScrollTuck(!hidden);

  // Let the chat launcher and other floating controls clear the bar.
  useEffect(() => {
    const root = document.documentElement;
    const phone = window.matchMedia("(max-width: 1023px)");
    const apply = () =>
      root.style.setProperty(
        "--mobile-bar-offset",
        !hidden && !tucked && phone.matches
          ? `calc(${BAR_HEIGHT} + env(safe-area-inset-bottom))`
          : "0px",
      );
    apply();
    phone.addEventListener("change", apply);
    return () => {
      phone.removeEventListener("change", apply);
      root.style.setProperty("--mobile-bar-offset", "0px");
    };
  }, [hidden, tucked]);

  if (hidden) return null;

  const isShop = ["/products", "/product", "/categories", "/collections", "/rooms"].some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );

  return (
    <nav
      aria-label="Quick actions"
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background pb-[env(safe-area-inset-bottom)] text-foreground transition-[transform,box-shadow] duration-300 ease-out motion-reduce:transition-none lg:hidden",
        scrolled
          ? "shadow-[0_-10px_30px_-12px_oklch(0.2_0.01_90/0.22)]"
          : "shadow-[0_-1px_0_oklch(0.2_0.01_90/0.04)]",
        // The WhatsApp button rises 1.25rem above the bar: take it out of view too.
        tucked && "translate-y-[calc(100%+1.5rem)]",
      )}
    >
      <ul className="mx-auto grid h-16 max-w-xl grid-cols-5 items-stretch">
        <li>
          <BarLink
            href="/products"
            label="Shop"
            active={isShop}
            icon={<LayoutGrid className="h-5 w-5" aria-hidden />}
          />
        </li>
        <li>
          <BarLink
            href="/visualizer"
            label="Visualizer"
            icon={<Sparkles className="h-5 w-5" aria-hidden />}
          />
        </li>
        <li className="relative">
          <a
            href={whatsAppLink(
              WHATSAPP_NUMBER,
              "Hello Floor Nigeria, I would like a flooring quote.",
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex h-full flex-col items-center justify-end pb-2 text-[11px] font-semibold text-foreground"
          >
            <span className="absolute -top-5 grid h-[3.25rem] w-[3.25rem] place-items-center rounded-full bg-[#1DAA53] text-white shadow-[0_8px_20px_-6px_rgb(29_170_83/0.6)] ring-4 ring-background transition group-active:scale-95">
              <WhatsAppIcon className="h-6 w-6" />
            </span>
            WhatsApp
          </a>
        </li>
        <li>
          <BarLink
            href={`tel:${SHOWROOM_PHONE}`}
            label="Call"
            external
            icon={<Phone className="h-5 w-5" aria-hidden />}
          />
        </li>
        <li>
          <button
            type="button"
            onClick={() => cart.setOpen(true)}
            aria-label={`Cart, ${cart.count} item${cart.count === 1 ? "" : "s"}`}
            className="flex h-full w-full flex-col items-center justify-center gap-1 text-[11px] font-medium text-muted-foreground transition active:text-foreground"
          >
            <span className="relative">
              <ShoppingBag className="h-5 w-5" aria-hidden />
              {cart.ready && cart.count > 0 && (
                <span className="absolute -right-2.5 -top-2 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-gold px-1 text-[10px] font-bold text-charcoal-dark ring-2 ring-background">
                  {cart.count > 99 ? "99+" : cart.count}
                </span>
              )}
            </span>
            Cart
          </button>
        </li>
      </ul>
    </nav>
  );
}

function BarLink({
  href,
  label,
  icon,
  active = false,
  external = false,
}: {
  href: string;
  label: string;
  icon: ReactNode;
  active?: boolean;
  external?: boolean;
}) {
  const className = cn(
    "relative flex h-full flex-col items-center justify-center gap-1 text-[11px] font-medium transition",
    active ? "text-foreground" : "text-muted-foreground active:text-foreground",
  );
  const content = (
    <>
      {active && (
        <span aria-hidden className="absolute inset-x-5 top-0 h-0.5 rounded-full bg-gold" />
      )}
      <span className={cn("relative", active && "text-gold")}>{icon}</span>
      {label}
    </>
  );

  return external ? (
    <a href={href} className={className}>
      {content}
    </a>
  ) : (
    <Link href={href} className={className} aria-current={active ? "page" : undefined}>
      {content}
    </Link>
  );
}
