import type { Metadata } from "next";
import { Lock } from "lucide-react";
import { CheckoutView } from "@/components/commerce/CheckoutView";
import { BackButton } from "@/components/site/BackButton";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Secure checkout",
  description: "Confirm delivery, installation and payment for your Floor Nigeria order.",
  path: "/checkout",
  noindex: true,
  follow: false,
});

export default function CheckoutPage() {
  return (
    // Bottom room on phones for the fixed pay bar.
    <div className="pb-32 pt-2 md:pt-8 lg:pb-24">
      <div className="container-fluid">
        <div className="md:hidden">
          <BackButton fallback="/cart" label="Cart" />
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 md:mt-0">
          <h1 className="type-h1">Checkout</h1>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#1DAA53]/10 px-2.5 py-1 text-xs font-semibold text-[#137a3b]">
            <Lock className="h-3 w-3" aria-hidden /> Secure
          </span>
        </div>
        <CheckoutView />
      </div>
    </div>
  );
}
