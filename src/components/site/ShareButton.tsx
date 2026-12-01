"use client";

import { Share2 } from "lucide-react";
import { toast } from "sonner";
import { absoluteUrl } from "@/lib/structured-data";
import { cn } from "@/lib/utils";

/**
 * The phone's own share sheet (WhatsApp, Instagram, messages) where there is
 * one; otherwise the link is copied.
 */
export function ShareButton({
  title,
  path,
  className,
}: {
  title: string;
  path: string;
  className?: string;
}) {
  const share = async () => {
    const url = absoluteUrl(path);
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {
        /* Dismissed. */
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied");
    } catch {
      toast.error("Couldn't copy the link");
    }
  };

  return (
    <button
      type="button"
      onClick={share}
      aria-label={`Share ${title}`}
      className={cn(
        "grid h-10 w-10 place-items-center rounded-full transition active:bg-muted",
        className,
      )}
    >
      <Share2 className="h-[18px] w-[18px]" aria-hidden />
    </button>
  );
}
