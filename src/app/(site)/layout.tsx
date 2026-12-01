import { Suspense } from "react";
import { SiteHeader } from "@/components/site/header/SiteHeader";
import { Footer } from "@/components/site/Footer";
import { ChatWidgetLoader } from "@/components/ai-support/ChatWidgetLoader";
import { MobileActionBar } from "@/components/site/MobileActionBar";
import { ImageFallback } from "@/components/site/ImageFallback";
import { PwaManager } from "@/components/site/PwaManager";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense fallback={<div className="h-header" aria-hidden />}>
        <SiteHeader />
      </Suspense>
      <main id="main" className="min-h-screen">
        {children}
      </main>
      <Footer />
      <Suspense fallback={null}>
        <MobileActionBar />
      </Suspense>
      <Suspense fallback={null}>
        <PwaManager />
      </Suspense>
      <ChatWidgetLoader />
      <ImageFallback />
    </>
  );
}
