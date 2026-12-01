import type { Metadata } from "next";
import { CartView } from "@/components/commerce/CartView";
import { BackButton } from "@/components/site/BackButton";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Your cart",
  description: "Review your flooring selection, quantities and delivery before checkout.",
  path: "/cart",
  // A cart is personal and changes per visitor; it has nothing to rank for.
  noindex: true,
});

export default function CartPage() {
  return (
    // Bottom room on phones for the fixed checkout bar.
    <div className="pb-32 pt-2 md:pt-8 lg:pb-24">
      <div className="container-fluid">
        <div className="md:hidden">
          <BackButton fallback="/products" label="Continue shopping" />
        </div>
        <h1 className="mt-1 type-h1 md:mt-0">Your cart</h1>

        <CartView />
      </div>
    </div>
  );
}
