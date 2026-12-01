"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { consumePopState, markPopState, recordNavigation } from "@/lib/nav-history";

/**
 * A new page starts at the top. Going back or forward does not: the browser
 * returns to where the visitor was, as an app's back button would (a long
 * product list keeps its place).
 */
export function ScrollToTop() {
  const pathname = usePathname();
  const first = useRef(true);

  useEffect(() => {
    window.addEventListener("popstate", markPopState);
    return () => window.removeEventListener("popstate", markPopState);
  }, []);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    recordNavigation();
    if (consumePopState()) return;
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname]);

  return null;
}
