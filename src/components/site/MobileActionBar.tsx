"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { LayoutGrid, Phone, ShoppingBag, Sparkles } from "lucide-react";
import WhatsAppIcon from "@/components/catalog/WhatsAppIcon";
import { useCart } from "@/lib/cart";
import { whatsAppLink } from "@/lib/format";
import { SHOWROOM_PHONE, WHATSAPP_NUMBER } from "@/lib/site-contact";
import { cn } from "@/lib/utils";

/** Pages with their own controls along the bottom of the screen. */
const HIDDEN_ON = ["/visualizer", "/room-designer", "/cart", "/checkout"];

/**
 * Room the floating bar takes above the safe area: its 4rem height plus the
 * 0.75rem gap below it, kept in step with its classes.
 */
const BAR_SPACE = "4.75rem";

/**
 * The phone's tab bar, as in an app: shop, the visualizer, WhatsApp, a call
 * and the cart, one thumb away and always in the same place on every page.
 * It floats as a dark dock inset from the screen's edges, so it reads as a
 * control rather than as part of the page, on light sections and dark alike.
 *
 * It publishes its height as `--mobile-bar-offset` on <html>, so other
 * floating controls (the chat launcher) sit above it.
 */
export function MobileActionBar() {
  const pathname = usePathname();
  const cart = useCart();

  const hidden = HIDDEN_ON.some((path) => pathname === path || pathname.startsWith(`${path}/`));

  // Let the chat launcher and other floating controls clear the bar.
  useEffect(() => {
    const root = document.documentElement;
    const phone = window.matchMedia("(max-width: 1023px)");
    const apply = () =>
      root.style.setProperty(
        "--mobile-bar-offset",
        !hidden && phone.matches ? `calc(${BAR_SPACE} + env(safe-area-inset-bottom))` : "0px",
      );
    apply();
    phone.addEventListener("change", apply);
    return () => {
      phone.removeEventListener("change", apply);
      root.style.setProperty("--mobile-bar-offset", "0px");
    };
  }, [hidden]);

  if (hidden) return null;

  const isShop = ["/products", "/product", "/categories", "/collections", "/rooms"].some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );

  return (
    <nav
      aria-label="Quick actions"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] lg:hidden"
    >
      <ul className="pointer-events-auto mx-auto grid h-16 max-w-md grid-cols-5 items-stretch rounded-2xl bg-charcoal-dark/95 text-primary-foreground shadow-[0_18px_40px_-12px_oklch(0_0_0/0.55),0_2px_8px_oklch(0_0_0/0.25)] ring-1 ring-white/10 backdrop-blur-md">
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
            className="group flex h-full flex-col items-center justify-end pb-2 text-[11px] font-semibold text-primary-foreground"
          >
            <span className="absolute -top-4 grid h-[3.25rem] w-[3.25rem] place-items-center rounded-full bg-[#1DAA53] text-white shadow-[0_10px_24px_-6px_rgb(29_170_83/0.65)] ring-4 ring-charcoal-dark transition group-active:scale-95">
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
            className="flex h-full w-full flex-col items-center justify-center gap-1 text-[11px] font-medium text-primary-foreground/65 transition active:text-primary-foreground"
          >
            <span className="relative">
              <ShoppingBag className="h-5 w-5" aria-hidden />
              {cart.ready && cart.count > 0 && (
                <span className="absolute -right-2.5 -top-2 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-gold px-1 text-[10px] font-bold text-charcoal-dark ring-2 ring-charcoal-dark">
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
    active ? "text-gold-light" : "text-primary-foreground/65 active:text-primary-foreground",
  );
  const content = (
    <>
      {active && (
        <span aria-hidden className="absolute top-1.5 h-1 w-1 rounded-full bg-gold-light" />
      )}
      <span className="relative">{icon}</span>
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
