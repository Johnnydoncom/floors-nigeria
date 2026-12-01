"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Download, Share, X } from "lucide-react";
import { promptInstall, startInstallTracking, useInstallState } from "@/lib/pwa";

const DISMISSED_KEY = "floorsng:install-dismissed";
const VISITS_KEY = "floorsng:visits";
/** Asked again this long after "Not now". */
const SNOOZE_MS = 30 * 24 * 60 * 60 * 1000;
/** Only offered from a visitor's second visit: a first visit is for the floors. */
const MIN_VISITS = 2;
/** Pages where a card over the bottom of the screen would be in the way. */
const QUIET_ON = ["/visualizer", "/room-designer", "/cart", "/checkout", "/product"];

/**
 * Turns the storefront into an installable app: registers the service worker
 * (production only — in development it would cache files mid-edit), listens
 * for the browser's install offer, and on phones shows one small card that
 * offers the app. "Not now" puts it away for a month; the menu keeps an
 * "Install" row for anyone who changes their mind.
 */
export function PwaManager() {
  const pathname = usePathname();
  const install = useInstallState();
  const [eligible, setEligible] = useState(false);
  const [closed, setClosed] = useState(false);
  const [steps, setSteps] = useState(false);

  useEffect(() => {
    startInstallTracking();

    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .catch(() => {
          // Without the worker the site still works, just without offline pages.
        });
    }

    try {
      if (!sessionStorage.getItem(VISITS_KEY)) {
        const visits = Number(localStorage.getItem(VISITS_KEY) ?? 0) + 1;
        localStorage.setItem(VISITS_KEY, String(visits));
        sessionStorage.setItem(VISITS_KEY, "1");
      }
      const visits = Number(localStorage.getItem(VISITS_KEY) ?? 0);
      const dismissedAt = Number(localStorage.getItem(DISMISSED_KEY) ?? 0);
      // Deciding from storage after mount, so the server render never shows it.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setEligible(visits >= MIN_VISITS && Date.now() - dismissedAt > SNOOZE_MS);
    } catch {
      // Storage blocked (private mode): just don't offer.
    }
  }, []);

  const quiet = QUIET_ON.some((path) => pathname === path || pathname.startsWith(`${path}/`));
  const show =
    eligible && !closed && !quiet && !install.installed && (install.canPrompt || install.ios);

  // The chat launcher floats where the card sits; it steps aside meanwhile.
  useEffect(() => {
    if (!show) return;
    document.documentElement.dataset.installCard = "";
    return () => {
      delete document.documentElement.dataset.installCard;
    };
  }, [show]);

  if (!show) return null;

  const dismiss = () => {
    setClosed(true);
    try {
      localStorage.setItem(DISMISSED_KEY, String(Date.now()));
    } catch {}
  };

  const accept = async () => {
    if (install.canPrompt) {
      await promptInstall();
      setClosed(true);
    } else {
      setSteps(true);
    }
  };

  return (
    <div
      role="dialog"
      aria-label="Install the Floors NG app"
      data-floating
      className="sheet-up fixed inset-x-3 bottom-[calc(var(--mobile-bar-offset,0px)+0.75rem)] z-[45] mx-auto max-w-md rounded-2xl bg-charcoal-dark p-4 text-primary-foreground shadow-[0_18px_40px_-12px_oklch(0_0_0/0.55)] ring-1 ring-white/10 transition-[bottom] duration-300 lg:hidden"
    >
      <div className="flex items-start gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icons/icon-192.png" alt="" className="h-11 w-11 shrink-0 rounded-xl" />
        <div className="min-w-0 flex-1">
          <p className="font-display text-[15px] font-semibold leading-snug">
            Get the Floors NG app
          </p>
          <p className="mt-0.5 text-[13px] leading-snug text-primary-foreground/70">
            {steps ? (
              <>
                Tap{" "}
                <Share
                  className="mx-0.5 inline h-4 w-4 -translate-y-px text-gold-light"
                  aria-label="Share"
                />{" "}
                below, then{" "}
                <strong className="font-semibold text-primary-foreground">
                  Add to Home Screen
                </strong>
                .
              </>
            ) : (
              "Browse floors and try them in your room, full screen and a tap away."
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Close"
          className="-mr-1 -mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-full text-primary-foreground/60 active:bg-white/10"
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>

      {!steps && (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button type="button" onClick={dismiss} className="btn btn-outline-light h-10 text-xs">
            Not now
          </button>
          <button type="button" onClick={accept} className="btn btn-gold h-10 text-xs">
            <Download className="h-4 w-4" aria-hidden />
            Install
          </button>
        </div>
      )}
    </div>
  );
}
