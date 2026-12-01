"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  FileText,
  Loader2,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
} from "lucide-react";
import WhatsAppIcon from "@/components/catalog/WhatsAppIcon";
import { CartLineImage } from "@/components/site/CartLineImage";
import { QuantityStepper } from "@/components/commerce/QuantityStepper";
import { useCart, unitSymbol } from "@/lib/cart";
import { useCartSummary } from "@/lib/commerce/use-cart-summary";
import { naira, number, whatsAppLink } from "@/lib/format";
import { cartEnquiry, WHATSAPP_NUMBER } from "@/lib/site-contact";
import { useBottomBarOffset } from "@/lib/use-bottom-bar";
import { cn } from "@/lib/utils";

/** Height of the phone checkout bar above the safe area. */
const BAR_HEIGHT = "4.75rem";

/**
 * The cart's lines and totals, priced by the server as they change. A client
 * island because the cart lives in the browser; the page around it is a
 * Server Component.
 *
 * On a phone it reads like a shopping app: compact item cards, progress to
 * free delivery, and a fixed bar with the subtotal, a WhatsApp order of the
 * whole cart, and checkout — never more than a thumb away.
 */
export function CartView() {
  const cart = useCart();
  const { summary, config, error, loading } = useCartSummary();
  const lines = new Map(summary?.lines.map((line) => [line.variant_id, line]) ?? []);
  // Blocked only when the server says so: while prices load (slow on a
  // phone connection) checkout stays open, and it re-prices everything anyway.
  const blocked = summary !== null && !summary.is_purchasable;
  const checkoutOff = config !== null && !config.enabled;
  const subtotal = summary?.subtotal ?? cart.subtotal;
  const count = cart.items.length;

  const whatsAppHref = whatsAppLink(
    WHATSAPP_NUMBER,
    cartEnquiry(
      cart.items.map((item) => ({
        name: item.name,
        variant: item.variant && item.variant !== item.name ? item.variant : null,
        quantity: `${number(item.qty)} ${unitSymbol(item.unit)}`,
      })),
      naira(subtotal),
    ),
  );

  if (!cart.ready) {
    return <div className="mt-6 h-64 animate-pulse rounded-2xl bg-muted" aria-hidden />;
  }

  if (count === 0) {
    return (
      <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-border px-6 py-14 text-center md:py-20">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-muted">
          <ShoppingBag className="h-7 w-7 text-muted-foreground" aria-hidden />
        </span>
        <p className="mt-5 type-h3">Your cart is empty</p>
        <p className="mt-2 max-w-sm text-[15px] text-muted-foreground">
          Choose a floor, set the area you need and add it here.
        </p>
        <div className="mt-7 flex w-full max-w-sm flex-col gap-3 sm:w-auto sm:max-w-none sm:flex-row">
          <Link href="/products" className="btn btn-primary">
            Browse floors <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
          <Link href="/calculator" className="btn btn-outline">
            Measure a room first
          </Link>
        </div>
      </div>
    );
  }

  const primary = checkoutOff ? (
    <Link href="/contact?enquiry=quote" className="btn btn-primary w-full">
      <FileText className="h-4 w-4" aria-hidden /> Request a quote
    </Link>
  ) : (
    <Link
      href="/checkout"
      aria-disabled={blocked}
      tabIndex={blocked ? -1 : undefined}
      className={cn("btn btn-primary w-full", blocked && "pointer-events-none opacity-50")}
    >
      Checkout <ArrowRight className="h-4 w-4" aria-hidden />
    </Link>
  );

  return (
    <>
      <div className="mt-6 grid items-start gap-6 md:mt-8 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-8">
          {error && (
            <p
              role="alert"
              className="mb-4 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
            >
              {error}
            </p>
          )}

          <FreeDelivery threshold={config?.free_delivery_threshold ?? 0} subtotal={subtotal} />

          <ul className="space-y-3">
            {cart.items.map((item) => {
              const priced = lines.get(item.variantId);
              const lineTotal = priced?.line_total ?? item.price * item.qty;
              const variant = item.variant && item.variant !== item.name ? item.variant : null;

              return (
                <li
                  key={item.variantId}
                  className={cn(
                    "relative flex gap-3 rounded-2xl border bg-card p-3 sm:gap-5 sm:p-4",
                    priced?.issue ? "border-orange-500/40" : "border-border",
                  )}
                >
                  <Link href={`/product/${item.slug}`} className="shrink-0">
                    <CartLineImage
                      src={priced?.image_url ?? item.img}
                      alt={item.name}
                      sizes="(min-width: 640px) 112px, 88px"
                      className="h-[5.5rem] w-[5.5rem] rounded-xl sm:h-28 sm:w-28"
                    />
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="pr-9">
                      <Link
                        href={`/product/${item.slug}`}
                        className="line-clamp-2 font-display text-[15px] font-semibold leading-snug transition hover:text-gold sm:text-base"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {variant ? `${variant} · ` : ""}
                        {naira(priced?.unit_price ?? item.price)} {item.unitLabel}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => cart.remove(item.variantId)}
                      aria-label={`Remove ${item.name}${variant ? ` — ${variant}` : ""}`}
                      className="absolute right-2 top-2 grid h-10 w-10 place-items-center rounded-full text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive active:bg-destructive/10"
                    >
                      <Trash2 className="h-[18px] w-[18px]" aria-hidden />
                    </button>

                    {priced?.issue && (
                      <p className="mt-2 flex items-start gap-1.5 rounded-lg bg-orange-500/10 px-2.5 py-1.5 text-xs text-orange-800 dark:text-orange-300">
                        <AlertTriangle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden />
                        {priced.issue}
                      </p>
                    )}

                    <div className="mt-auto flex flex-wrap items-end justify-between gap-x-3 gap-y-2 pt-3">
                      <QuantityStepper
                        value={item.qty}
                        unit={item.unit}
                        size="sm"
                        label={`${item.name}${variant ? ` — ${variant}` : ""}`}
                        onChange={(qty) => cart.setQty(item.variantId, qty)}
                      />
                      <span className="font-mono text-[15px] font-semibold tabular-nums sm:text-base">
                        {naira(lineTotal)}
                      </span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="mt-4 flex items-center justify-between gap-4">
            <Link
              href="/products"
              className="text-sm font-medium text-foreground underline-offset-4 hover:underline"
            >
              Continue shopping
            </Link>
            <button
              type="button"
              onClick={cart.clear}
              className="text-sm text-muted-foreground underline-offset-4 transition hover:text-destructive hover:underline"
            >
              Empty cart
            </button>
          </div>
        </div>

        <aside className="rounded-2xl border border-border bg-surface p-5 md:p-6 lg:sticky lg:top-[calc(var(--header-height)+1.5rem)] lg:col-span-4">
          <h2 className="flex items-center justify-between font-display text-lg font-semibold">
            Order summary
            {loading && (
              <Loader2
                className="h-4 w-4 animate-spin text-muted-foreground"
                aria-label="Updating"
              />
            )}
          </h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">
                Materials ({count} item{count === 1 ? "" : "s"})
              </dt>
              <dd className="font-mono tabular-nums">{naira(subtotal)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Delivery</dt>
              <dd className="text-right">
                {summary && summary.delivery_fee === 0 ? "Free" : "At checkout"}
              </dd>
            </div>
            {config && config.vat_rate > 0 && (
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">VAT ({number(config.vat_rate)}%)</dt>
                <dd className="text-right">At checkout</dd>
              </div>
            )}
            <div className="flex items-baseline justify-between gap-4 border-t border-border pt-3">
              <dt className="font-medium">Subtotal</dt>
              <dd className="font-mono text-xl font-semibold tabular-nums">{naira(subtotal)}</dd>
            </div>
          </dl>

          {/* Phones have these in the bottom bar. */}
          <div className="mt-5 hidden space-y-3 lg:block">
            {primary}
            <a
              href={whatsAppHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn h-12 w-full bg-[#1DAA53] text-white hover:bg-[#178F46]"
            >
              <WhatsAppIcon className="h-5 w-5" aria-hidden /> Order on WhatsApp
            </a>
          </div>

          {checkoutOff ? (
            <p className="mt-4 rounded-lg bg-background p-3 text-xs leading-relaxed text-muted-foreground">
              Online ordering is paused right now. Send us your list on WhatsApp or request a quote,
              and a consultant will confirm prices, delivery and installation.
            </p>
          ) : (
            <>
              {summary && !summary.is_purchasable && (
                <p className="mt-3 text-xs text-muted-foreground">
                  Remove or adjust the highlighted items to continue.
                </p>
              )}
              <Link
                href="/contact?enquiry=quote"
                className="mt-3 block text-center text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                Prefer a formal quotation? Request one
              </Link>
            </>
          )}

          <div className="mt-5 space-y-2.5 border-t border-border pt-4 text-xs text-muted-foreground">
            <p className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-gold" aria-hidden /> Secure payment by
              card, transfer or USSD
            </p>
            <p className="flex items-center gap-2">
              <Truck className="h-4 w-4 shrink-0 text-gold" aria-hidden /> Delivery and installation
              nationwide
            </p>
          </div>
        </aside>
      </div>

      <CheckoutBar subtotal={subtotal} count={count} whatsAppHref={whatsAppHref}>
        {primary}
      </CheckoutBar>
    </>
  );
}

/** Progress towards free delivery, when the store offers it. */
function FreeDelivery({ threshold, subtotal }: { threshold: number; subtotal: number }) {
  if (threshold <= 0) return null;
  const remaining = Math.max(0, threshold - subtotal);
  const progress = Math.min(100, (subtotal / threshold) * 100);

  return (
    <div className="mb-4 rounded-2xl border border-border bg-card p-4">
      <p className="flex items-center gap-2 text-sm">
        <Truck className="h-4 w-4 shrink-0 text-gold" aria-hidden />
        {remaining > 0 ? (
          <span>
            Add <strong className="font-semibold">{naira(remaining)}</strong> more for free delivery
          </span>
        ) : (
          <span className="font-medium">Your order qualifies for free delivery</span>
        )}
      </p>
      <div
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-label="Progress to free delivery"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress)}
      >
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-500",
            remaining > 0 ? "bg-gold" : "bg-[#1DAA53]",
          )}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

/** The phone's fixed bar: subtotal, WhatsApp order, checkout. */
function CheckoutBar({
  subtotal,
  count,
  whatsAppHref,
  children,
}: {
  subtotal: number;
  count: number;
  whatsAppHref: string;
  children: React.ReactNode;
}) {
  useBottomBarOffset(BAR_HEIGHT);

  return (
    <div
      role="region"
      aria-label="Checkout"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background pb-[env(safe-area-inset-bottom)] shadow-[0_-12px_32px_-14px_oklch(0.2_0.01_90/0.25)] lg:hidden"
    >
      <div className="container-fluid flex h-[4.75rem] items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] leading-tight text-muted-foreground">
            Subtotal · {count} item{count === 1 ? "" : "s"}
          </p>
          <p className="truncate font-mono text-[clamp(15px,4.4vw,18px)] font-semibold leading-tight tabular-nums">
            {naira(subtotal)}
          </p>
        </div>
        <a
          href={whatsAppHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Order this cart on WhatsApp"
          title="Order on WhatsApp"
          className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#1DAA53] text-white shadow-[0_6px_16px_-8px_rgb(29_170_83/0.8)] transition active:scale-[0.96] active:bg-[#178F46]"
        >
          <WhatsAppIcon className="h-[22px] w-[22px]" aria-hidden />
        </a>
        <div className="w-[9.5rem] shrink-0 [&_.btn]:h-12 [&_.btn]:rounded-xl [&_.btn]:px-4">
          {children}
        </div>
      </div>
    </div>
  );
}

/** "20 m²", "3 packs" — a quantity with its unit. */
export function quantityLabel(quantity: number, unit: string): string {
  return `${number(quantity)} ${unitSymbol(unit)}`;
}
