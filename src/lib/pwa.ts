"use client";

import { useSyncExternalStore } from "react";

/**
 * Installing the storefront as an app.
 *
 * Chrome and Edge (Android, desktop) fire `beforeinstallprompt` once, early,
 * whichever page is open; it is caught here by `PwaManager` and kept until a
 * button asks for it. iOS Safari has no prompt: the visitor adds the site from
 * the Share sheet, so the UI shows those two steps instead.
 */

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export type InstallState = {
  /** Running as an installed app (home screen / dock). */
  installed: boolean;
  /** The browser can show its own install dialog now. */
  canPrompt: boolean;
  /** iOS/iPadOS Safari: install is manual, via Share → Add to Home Screen. */
  ios: boolean;
};

const SERVER_STATE: InstallState = { installed: false, canPrompt: false, ios: false };

let deferred: BeforeInstallPromptEvent | null = null;
let state: InstallState = SERVER_STATE;
const listeners = new Set<() => void>();

function emit(next: Partial<InstallState>) {
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
}

function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function isIos() {
  const ua = navigator.userAgent;
  // iPadOS reports itself as a Mac; touch support gives it away.
  return /iPhone|iPad|iPod/.test(ua) || (ua.includes("Macintosh") && navigator.maxTouchPoints > 1);
}

let started = false;

/** Called once on the client by `PwaManager`. */
export function startInstallTracking() {
  if (started) return;
  started = true;

  emit({ installed: isStandalone(), ios: isIos() && !isStandalone() });

  window.addEventListener("beforeinstallprompt", (event) => {
    // Keep the browser's mini-infobar from appearing: the site offers it
    // where it fits (the menu, and one gentle card) instead.
    event.preventDefault();
    deferred = event as BeforeInstallPromptEvent;
    emit({ canPrompt: true });
  });

  window.addEventListener("appinstalled", () => {
    deferred = null;
    emit({ installed: true, canPrompt: false });
  });
}

/** Shows the browser's install dialog. Resolves true if the visitor accepted. */
export async function promptInstall(): Promise<boolean> {
  if (!deferred) return false;
  const event = deferred;
  deferred = null;
  emit({ canPrompt: false });
  await event.prompt();
  const { outcome } = await event.userChoice;
  return outcome === "accepted";
}

export function useInstallState(): InstallState {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state,
    () => SERVER_STATE,
  );
}
