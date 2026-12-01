"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Calculator,
  Minus,
  Package,
  Plus,
  Ruler,
  ShoppingBag,
  Sparkles,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCart, unitSymbol } from "@/lib/cart";
import { naira, number, whatsAppLink } from "@/lib/format";
import { cn } from "@/lib/utils";
import { orderEnquiry, WHATSAPP_NUMBER } from "@/lib/site-contact";
import { absoluteUrl } from "@/lib/structured-data";
import type { Product } from "@/lib/api/types";
import { ProductGallery } from "./ProductGallery";
import { leadImage, productGallery } from "./gallery/items";
import { FavoriteButton } from "./FavoriteButton";
import WhatsAppIcon from "./WhatsAppIcon";
import { ProductActionBar } from "./ProductActionBar";
import { OptionPicker } from "./OptionPicker";
import { useVariantSelection } from "./useVariantSelection";
import { VisualizerQrButton } from "@/components/visualizer/VisualizerQrButton";
import { RoomPreview } from "@/components/visualizer/RoomPreview";
import { choicesForProduct, isFloorCategory } from "@/lib/room/materials";
import type { TextureChoice } from "@/lib/visualizer/types";

/** Only fetched when a sample or quote is asked for. */
const LeadDialog = dynamic(
  () => import("@/components/visualizer/LeadDialog").then((module) => module.LeadDialog),
  { ssr: false },
);

const MINIMUM_QUANTITY = 1;

/**
 * The interactive half of the product detail page (§9): gallery, option
 * picker, quantity, price transparency and the conversion CTAs.
 *
 * Everything static — description, specifications, documents, related products
 * — stays in the server component so this island stays small.
 */
export function ProductPurchasePanel({ product }: { product: Product }) {
  const { selection, selectedVariant, select, isTermAvailable } = useVariantSelection(product);
  const [quantity, setQuantity] = useState(20);
  const cart = useCart();

  const variant = selectedVariant;
  const media = useMemo(() => productGallery(product, variant), [product, variant]);
  const [isSampleOpen, setIsSampleOpen] = useState(false);

  // The product as visualizer materials: one per colour. Floors only — a trim
  // or an adhesive has nothing to show in a room.
  const choices = useMemo(() => {
    const isFloor = [product.name, product.category?.name ?? ""].every(isFloorCategory);
    return isFloor ? choicesForProduct(product).choices : [];
  }, [product]);
  const labels = new Set(variant?.options.map((option) => option.label) ?? []);
  // The chosen colour/size for an enquiry. A single-variant product names its
  // variant after itself, which would only repeat the product name.
  const optionLabels = variant?.options.map((option) => option.label).join(" / ");
  const variantLabel = optionLabels && optionLabels !== product.name ? optionLabels : null;
  const selectedChoice: TextureChoice | null =
    choices.find((choice) => choice.variantName && labels.has(choice.variantName)) ??
    choices[0] ??
    null;
  const visualizerHref = `/visualizer?product=${product.slug}${variant ? `&variant=${variant.sku}` : ""}`;

  /** A colour chosen in the room preview, chosen in the option picker too. */
  const selectChoice = (choice: TextureChoice) => {
    for (const option of product.options) {
      const term = option.terms.find((candidate) => candidate.label === choice.variantName);
      if (term) {
        select(option.attribute_id, term.id);
        return;
      }
    }
  };
  const price = variant?.pricing.effective_price ?? product.price_from;
  const coverage = variant?.packaging.coverage_per_pack_sqm ?? null;
  const packs = coverage
    ? Math.ceil((quantity * (1 + product.waste_percentage / 100)) / coverage)
    : null;

  const canBuy = Boolean(variant?.availability.is_orderable && variant.pricing.effective_price);
  const buyLabel = !variant?.availability.is_orderable
    ? "Currently unavailable"
    : variant.pricing.effective_price
      ? "Add to cart"
      : "Price on request";

  const addToCart = () => {
    if (!variant) return;
    cart.add({
      variantId: variant.id,
      slug: product.slug,
      name: product.name,
      variant: variant.name,
      sku: variant.sku,
      img: leadImage(media)?.url ?? product.image_url ?? "",
      unit: variant.pricing.unit,
      unitLabel: variant.pricing.unit_label,
      price: variant.pricing.effective_price ?? 0,
      qty: quantity,
    });
    toast.success(`${product.name}${variantLabel ? ` — ${variantLabel}` : ""} added to your cart`, {
      description: `${quantity} ${unitSymbol(variant.pricing.unit)}.`,
      action: { label: "View cart", onClick: () => cart.setOpen(true) },
    });
  };

  const whatsAppHref = whatsAppLink(
    WHATSAPP_NUMBER,
    orderEnquiry({
      productName: product.name,
      variantName: variantLabel,
      areaSqm: quantity,
      url: absoluteUrl(`/product/${product.slug}`),
    }),
  );

  return (
    <>
      <div className="grid gap-6 lg:grid-cols-12 lg:gap-10">
        {/* Edge to edge on a phone, as in a shopping app. */}
        <div className="min-w-0 max-sm:-mx-4 lg:col-span-7">
          {/* Keyed by variation: a new selection starts on its own lead photo. */}
          <ProductGallery
            key={variant?.id ?? "product"}
            items={media}
            title={product.name}
            badge={variant?.pricing.is_on_sale ? "On offer" : null}
          />
        </div>

        <div className="min-w-0 lg:col-span-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
            {product.brand?.name ?? product.category?.name}
            {variant && <span className="ml-2 text-foreground/60">SKU {variant.sku}</span>}
          </p>

          <h1 className="mt-2 type-title">{product.name}</h1>

          {product.short_description && (
            <p className="mt-2 text-[15px] text-muted-foreground">{product.short_description}</p>
          )}

          <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="font-mono text-[1.375rem] font-semibold sm:text-[1.75rem]">
              {naira(price)}
            </span>
            {variant?.pricing.is_on_sale && variant.pricing.price !== null && (
              <span className="font-mono text-base text-muted-foreground line-through">
                {naira(variant.pricing.price)}
              </span>
            )}
            {variant && (
              <span className="text-sm text-muted-foreground">{variant.pricing.unit_label}</span>
            )}
          </div>

          {variant && (
            <p className="mt-1 text-xs text-muted-foreground">
              {coverage
                ? `${number(coverage)} m² per pack · ${variant.packaging.pieces_per_pack ?? "—"} pieces`
                : "Sold per square metre"}
              {" · "}
              {variant.availability.label}
              {variant.availability.lead_time_days
                ? ` · ships in ~${variant.availability.lead_time_days} days`
                : ""}
            </p>
          )}

          {product.options.length > 0 && (
            <div className="mt-8">
              <OptionPicker
                options={product.options}
                selection={selection}
                onSelect={select}
                isTermAvailable={isTermAvailable}
              />
            </div>
          )}

          <div className="mt-8">
            <label
              htmlFor="quantity"
              className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground"
            >
              Area required (m²)
            </label>
            <div className="mt-2 flex items-center gap-3">
              <div className="flex h-12 items-center overflow-hidden rounded-md border border-border">
                <button
                  type="button"
                  onClick={() => setQuantity((current) => Math.max(MINIMUM_QUANTITY, current - 5))}
                  className="grid h-full w-11 place-items-center transition hover:text-gold"
                  aria-label="Decrease area by 5 square metres"
                >
                  <Minus className="h-4 w-4" aria-hidden />
                </button>
                <input
                  id="quantity"
                  type="number"
                  min={MINIMUM_QUANTITY}
                  value={quantity}
                  onChange={(event) =>
                    setQuantity(
                      Math.max(MINIMUM_QUANTITY, Number(event.target.value) || MINIMUM_QUANTITY),
                    )
                  }
                  className="h-full w-16 bg-transparent text-center font-mono outline-none"
                />
                <button
                  type="button"
                  onClick={() => setQuantity((current) => current + 5)}
                  className="grid h-full w-11 place-items-center transition hover:text-gold"
                  aria-label="Increase area by 5 square metres"
                >
                  <Plus className="h-4 w-4" aria-hidden />
                </button>
              </div>

              {price !== null && (
                <div className="text-sm">
                  <div className="font-mono text-lg">{naira(price * quantity)}</div>
                  <div className="text-xs text-muted-foreground">
                    {packs !== null
                      ? `${packs} packs incl. ${number(product.waste_percentage)}% waste`
                      : "Excludes installation"}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="mt-8 space-y-3">
            {/*
              Desktop: the two ways to buy side by side. Phones and tablets
              buy from the bottom bar (ProductActionBar). Without a cart
              price, WhatsApp takes the row rather than sit by a dead button.
            */}
            <div className={cn("hidden gap-3 lg:grid", canBuy && "lg:grid-cols-2")}>
              {canBuy && (
                <Button
                  size="lg"
                  className="h-12 w-full rounded-md font-display text-sm font-semibold"
                  onClick={addToCart}
                >
                  <ShoppingBag className="h-4 w-4" aria-hidden />
                  {buyLabel}
                </Button>
              )}

              {/* Most buyers order by WhatsApp: the colour, area and link go with it. */}
              <a
                href={whatsAppHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-12 w-full items-center justify-center gap-2 rounded-md bg-[#1DAA53] font-display text-sm font-semibold text-white transition hover:bg-[#178F46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1DAA53] focus-visible:ring-offset-2"
              >
                <WhatsAppIcon className="h-5 w-5" aria-hidden />
                Order on WhatsApp
              </a>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex gap-2">
                <Button asChild variant="outline" className="h-12 min-w-0 flex-1 rounded-md">
                  <Link href={visualizerHref}>
                    <Sparkles className="h-4 w-4" aria-hidden />
                    See it in your room
                  </Link>
                </Button>
                <VisualizerQrButton
                  className="hidden lg:inline-flex"
                  productSlug={product.slug}
                  productName={product.name}
                  variantSku={variant?.sku}
                />
              </div>
              <Button asChild variant="outline" className="h-12 rounded-md">
                <Link
                  href={`/calculator?product=${product.slug}${variant ? `&variant=${variant.sku}` : ""}`}
                >
                  <Calculator className="h-4 w-4" aria-hidden />
                  Calculate quantity
                </Link>
              </Button>
            </div>

            {selectedChoice && product.samples_enabled && (
              <Button
                variant="outline"
                className="h-12 w-full rounded-md border-gold/60 bg-gold/5 hover:bg-gold/10"
                onClick={() => setIsSampleOpen(true)}
              >
                <Package className="h-4 w-4" aria-hidden />
                Order a sample{selectedChoice.variantName ? ` — ${selectedChoice.variantName}` : ""}
              </Button>
            )}

            <div className="grid gap-3 md:grid-cols-2">
              <Button asChild variant="ghost" className="h-11 rounded-md">
                <Link href={`/contact?product=${product.slug}`}>
                  <Ruler className="h-4 w-4" aria-hidden />
                  Book a site survey
                </Link>
              </Button>
              <div className="hidden md:grid">
                <FavoriteButton
                  productId={product.id}
                  productSlug={product.slug}
                  variantId={variant?.id}
                />
              </div>
            </div>
          </div>

          <ul className="mt-8 space-y-2 border-t border-border pt-6 text-sm text-muted-foreground">
            {product.warranty && (
              <li className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-gold" aria-hidden />
                {product.warranty}
              </li>
            )}
            <li className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-gold" aria-hidden />
              Delivery and professional installation available nationwide
            </li>
          </ul>
        </div>
      </div>

      {selectedChoice && (
        <div className="mt-14">
          <RoomPreview
            choices={choices}
            selected={selectedChoice}
            onSelect={selectChoice}
            visualizerHref={visualizerHref}
            productName={product.name}
          />
        </div>
      )}

      {isSampleOpen && selectedChoice && (
        <LeadDialog
          kind="sample"
          open={isSampleOpen}
          onOpenChange={setIsSampleOpen}
          material={selectedChoice}
          areaSqm={null}
          render={noRender}
          shareUrl={null}
          designNote=""
        />
      )}

      <ProductActionBar
        unitPrice={price}
        quantity={quantity}
        unit={variant ? unitSymbol(variant.pricing.unit) : "m²"}
        compareAtUnitPrice={variant?.pricing.is_on_sale ? variant.pricing.price : null}
        imageUrl={leadImage(media)?.url ?? product.image_url}
        canBuy={canBuy}
        buyLabel={buyLabel}
        onAddToCart={addToCart}
        onEditArea={() => {
          const input = document.getElementById("quantity");
          input?.scrollIntoView({ behavior: "smooth", block: "center" });
          input?.focus({ preventScroll: true });
        }}
        whatsAppHref={whatsAppHref}
      />
    </>
  );
}

function noRender(): Promise<Blob | null> {
  return Promise.resolve(null);
}
