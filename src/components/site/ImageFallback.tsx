"use client";

import { useEffect } from "react";

/** Shown in place of any photograph that fails to load. */
export const IMAGE_PLACEHOLDER = "/images/placeholder-floor.svg";

/**
 * The storefront's safety net for photographs: any `<img>` that fails to load
 * — a media host refusing the file, a product photo deleted upstream — is
 * swapped for a neutral plank placeholder instead of the browser's broken
 * image icon and a stray alt text.
 *
 * One listener for the whole page rather than an `onError` on every image:
 * catalogue images are rendered by ~40 components, most of them server
 * components that cannot take an event handler. `error` does not bubble, so
 * it is caught on the way down (capture). Images that failed before this
 * hydrated are found by a sweep on mount.
 */
export function ImageFallback() {
  useEffect(() => {
    const replace = (image: HTMLImageElement) => {
      // Never loop on a placeholder that itself fails.
      if (image.dataset.fallback !== undefined) return;
      image.dataset.fallback = "";
      image.removeAttribute("srcset");
      image.removeAttribute("sizes");
      image.src = IMAGE_PLACEHOLDER;
      image.style.objectFit = "cover";
    };

    const onError = (event: Event) => {
      if (event.target instanceof HTMLImageElement) replace(event.target);
    };

    document.addEventListener("error", onError, true);
    for (const image of Array.from(document.images)) {
      if (image.complete && image.naturalWidth === 0 && (image.currentSrc || image.src)) {
        replace(image);
      }
    }
    return () => document.removeEventListener("error", onError, true);
  }, []);

  return null;
}
