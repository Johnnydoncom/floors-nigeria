"use client";

import { useEffect } from "react";

/**
 * For a page's own fixed bottom bar (product, cart, checkout) below `lg`:
 * publishes its height as `--mobile-bar-offset` so floating controls (the
 * chat launcher) sit above it, and clears it when the page is left.
 */
export function useBottomBarOffset(height: string) {
  useEffect(() => {
    const root = document.documentElement;
    const narrow = window.matchMedia("(max-width: 1023px)");
    const apply = () =>
      root.style.setProperty(
        "--mobile-bar-offset",
        narrow.matches ? `calc(${height} + env(safe-area-inset-bottom))` : "0px",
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
  }, [height]);
}
