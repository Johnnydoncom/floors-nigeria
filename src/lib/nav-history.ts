/**
 * Whether "Back" can return to a page of this site.
 *
 * `ScrollToTop` records each in-app navigation here. A visitor who landed on
 * a page from Google or a WhatsApp link has nothing of ours to go back to, so
 * Back takes them up a level instead (see components/site/BackButton).
 */

let inAppNavigations = 0;
let poppedState = false;

export function recordNavigation() {
  inAppNavigations += 1;
}

export function hasInAppHistory(): boolean {
  if (inAppNavigations > 0) return true;
  try {
    return Boolean(document.referrer) && new URL(document.referrer).origin === location.origin;
  } catch {
    return false;
  }
}

/** Set by the browser's back/forward; the next route change keeps its scroll. */
export function markPopState() {
  poppedState = true;
}

export function consumePopState(): boolean {
  const popped = poppedState;
  poppedState = false;
  return popped;
}
