import type { Metadata } from "next";
import { CartView } from "@/components/commerce/CartView";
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
    <div className="pt-header pb-24">
      <div className="container-fluid">
        <p className="eyebrow">Cart</p>
        <h1 className="mt-3 type-h1">Your cart</h1>

        <CartView />
      </div>
    </div>
  );
}
