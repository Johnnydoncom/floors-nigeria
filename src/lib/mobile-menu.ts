/**
 * The phone's menu lives in the header (`HeaderBar` owns its state), but the
 * bottom tab bar has a Menu tab too. They talk through one window event rather
 * than a shared context, so neither has to wrap the other.
 */
export const OPEN_MOBILE_MENU_EVENT = "floorsng:open-menu";

export function openMobileMenu() {
  window.dispatchEvent(new Event(OPEN_MOBILE_MENU_EVENT));
}
