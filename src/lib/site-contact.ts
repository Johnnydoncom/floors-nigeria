/**
 * Where enquiries go.
 *
 * WhatsApp is the default sales channel for Nigerian flooring buyers (§30), so
 * the number is configured once here rather than repeated across the header,
 * the drawer and every product card.
 */

import { HEAD_OFFICE } from "@/lib/branches";

/** The head office line unless an environment overrides it. */
export const SHOWROOM_PHONE = process.env.NEXT_PUBLIC_SHOWROOM_PHONE ?? HEAD_OFFICE.phones[0];

export const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? SHOWROOM_PHONE;

export const SHOWROOM_EMAIL = process.env.NEXT_PUBLIC_SHOWROOM_EMAIL ?? HEAD_OFFICE.emails[0];

/**
 * Prefill a WhatsApp order enquiry with everything a consultant needs to reply
 * with a price: the product, the chosen finish, and a link back to the page.
 */
export function orderEnquiry({
  productName,
  variantName,
  areaSqm,
  url,
}: {
  productName: string;
  variantName?: string | null;
  /** The area the shopper entered on the product page, when they did. */
  areaSqm?: number | null;
  url?: string;
}): string {
  const finish = variantName ? ` in ${variantName}` : "";
  const area = areaSqm ? ` for about ${areaSqm} m²` : "";
  const link = url ? `\n${url}` : "";

  return `Hello Floor Nigeria, I would like to order ${productName}${finish}${area}. Please send me a price and delivery details.${link}`;
}

/**
 * The whole cart as a WhatsApp order: one line per item with its quantity,
 * then the materials total, so a consultant can price delivery and reply.
 */
export function cartEnquiry(
  lines: { name: string; variant?: string | null; quantity: string }[],
  total: string,
): string {
  const items = lines
    .map((line) => `• ${line.name}${line.variant ? ` (${line.variant})` : ""} — ${line.quantity}`)
    .join("\n");
  return `Hello Floor Nigeria, I would like to order:\n${items}\nMaterials total: ${total}\nPlease confirm delivery and payment.`;
}

/**
 * A general enquiry that says which page the visitor was reading, so the
 * consultant answering on WhatsApp starts with the same context.
 */
export function pageEnquiry(url: string): string {
  return `Hello Floor Nigeria, I would like a flooring quote.\nI'm looking at: ${url}`;
}

/**
 * Social profiles, shown in the footer only when configured: a link to "#"
 * is a broken link, and a guessed account may not be ours.
 */
export const SOCIAL_LINKS = [
  { label: "Instagram", href: process.env.NEXT_PUBLIC_INSTAGRAM_URL },
  { label: "Facebook", href: process.env.NEXT_PUBLIC_FACEBOOK_URL },
  { label: "LinkedIn", href: process.env.NEXT_PUBLIC_LINKEDIN_URL },
  { label: "YouTube", href: process.env.NEXT_PUBLIC_YOUTUBE_URL },
].filter((link): link is { label: string; href: string } => Boolean(link.href));

/** The CAC registration number, printed in the footer when set. */
export const COMPANY_RC = process.env.NEXT_PUBLIC_COMPANY_RC || null;
