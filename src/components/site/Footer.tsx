import Link from "next/link";
import {
  ArrowUp,
  BadgeCheck,
  ChevronDown,
  CreditCard,
  Facebook,
  Instagram,
  Leaf,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Truck,
  Youtube,
  type LucideIcon,
} from "lucide-react";
import WhatsAppIcon from "@/components/catalog/WhatsAppIcon";
import { Logo } from "./Logo";
import { getNavigation } from "@/lib/api/navigation";
import { getPages } from "@/lib/api/content";
import { HEAD_OFFICE, HUBS, NETWORK_STATS, formatPhone } from "@/lib/branches";
import { whatsAppLink } from "@/lib/format";
import {
  COMPANY_RC,
  SHOWROOM_EMAIL,
  SHOWROOM_PHONE,
  SOCIAL_LINKS,
  WHATSAPP_NUMBER,
} from "@/lib/site-contact";

/**
 * Evaluated once when the server module loads, so the copyright line never
 * forces the layout out of the prerendered shell.
 */
const COPYRIGHT_YEAR = new Date().getFullYear();

type Column = { title: string; links: [label: string, href: string][] };

/**
 * Static columns. The products column is built from the live catalogue in
 * {@link Footer} so it never drifts from what is actually for sale.
 */
const COLUMNS: Column[] = [
  {
    title: "Plan your floor",
    links: [
      ["Find My Floor", "/floor-finder"],
      ["Room Visualizer", "/visualizer"],
      ["Room Designer", "/room-designer"],
      ["Floor Calculator", "/calculator"],
      ["Order samples", "/contact?enquiry=samples"],
      ["Buying guides", "/blog"],
    ],
  },
  {
    title: "Who we floor",
    links: [
      ["Homes", "/industries#residential"],
      ["Offices", "/industries#commercial"],
      ["Hotels", "/industries#hospitality"],
      ["Hospitals", "/industries#healthcare"],
      ["Schools", "/industries#education"],
      ["Shops", "/industries#retail"],
    ],
  },
  {
    title: "Company",
    links: [
      ["About us", "/about"],
      ["Branches & showrooms", "/branches"],
      ["Projects", "/projects"],
      ["Trade accounts", "/contact?enquiry=trade"],
      ["Contact", "/contact"],
    ],
  },
];

/** Pages shown in the bottom bar rather than a column. */
const LEGAL_SLUGS = new Set(["terms", "privacy-policy", "cookie-policy", "returns"]);

const SOCIAL_ICONS: Record<string, LucideIcon> = {
  Instagram,
  Facebook,
  LinkedIn: Linkedin,
  YouTube: Youtube,
};

/** What a buyer is promised, in one slim row. */
const ASSURANCES: { icon: LucideIcon; label: string }[] = [
  { icon: ShieldCheck, label: "25-year warranty on selected ranges" },
  { icon: BadgeCheck, label: "ISO 9001 certified" },
  { icon: Leaf, label: "FSC® sourced timber" },
  { icon: Truck, label: "Nationwide delivery & installation" },
  { icon: CreditCard, label: "Secure payment by Paystack & Flutterwave" },
];

/**
 * The site footer, kept compact: who we are and how to reach us, the link
 * columns, what every order comes with, and the legal line.
 */
export async function Footer() {
  // A catalogue outage should not take the footer down with it.
  const [floors, pages] = await Promise.all([
    getNavigation()
      .then((navigation) => navigation.floors)
      .catch(() => []),
    getPages().catch(() => []),
  ]);
  const footerPages = pages.filter((page) => page.show_in_footer);
  const legalPages = footerPages.filter((page) => LEGAL_SLUGS.has(page.slug));

  const columns: Column[] = [
    {
      title: "Shop flooring",
      links: [
        ...floors.slice(0, 6).map((floor): [string, string] => [floor.name, floor.href]),
        ["All categories", "/categories"],
      ],
    },
    ...COLUMNS.map((column) =>
      column.title === "Company"
        ? {
            ...column,
            // Help pages editors flag for the footer (FAQs, delivery…), except
            // legal pages, which sit in the bottom bar.
            links: [
              ...column.links,
              ...footerPages
                .filter((page) => !LEGAL_SLUGS.has(page.slug))
                .map((page): [string, string] => [page.title, `/${page.slug}`]),
            ],
          }
        : column,
    ),
  ];

  const contacts = [
    {
      label: formatPhone(SHOWROOM_PHONE),
      href: `tel:${SHOWROOM_PHONE}`,
      icon: <Phone className="h-4 w-4" aria-hidden />,
      external: false,
    },
    {
      label: "Chat on WhatsApp",
      href: whatsAppLink(WHATSAPP_NUMBER, "Hello Floor Nigeria, I would like a flooring quote."),
      icon: <WhatsAppIcon className="h-4 w-4" />,
      external: true,
    },
    {
      label: SHOWROOM_EMAIL,
      href: `mailto:${SHOWROOM_EMAIL}`,
      icon: <Mail className="h-4 w-4" aria-hidden />,
      external: false,
    },
    {
      label: `${NETWORK_STATS.branches} branches in ${HUBS.length} cities`,
      href: "/branches",
      icon: <MapPin className="h-4 w-4" aria-hidden />,
      external: false,
    },
  ];

  return (
    <footer className="bg-charcoal-dark text-primary-foreground">
      <div className="container-fluid py-10 lg:py-14">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Who we are and how to reach us. */}
          <div className="lg:col-span-4">
            <Link href="/" aria-label="Floor Nigeria home" className="inline-block">
              <Logo invert className="h-8 w-auto" />
            </Link>
            <p className="mt-4 max-w-sm text-pretty text-sm leading-relaxed text-primary-foreground/60">
              Flooring supplied from our own warehouses and installed by our own crews across
              Nigeria. Head office: {HEAD_OFFICE.address.join(", ")}.
            </p>

            <ul className="mt-5 grid grid-cols-1 gap-x-6 gap-y-2.5 text-sm sm:grid-cols-2 lg:grid-cols-1">
              {contacts.map((contact) => (
                <li key={contact.href}>
                  <a
                    href={contact.href}
                    {...(contact.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="inline-flex min-w-0 items-center gap-2.5 text-primary-foreground/80 transition hover:text-gold-light"
                  >
                    <span className="shrink-0 text-gold-light">{contact.icon}</span>
                    <span className="truncate">{contact.label}</span>
                  </a>
                </li>
              ))}
            </ul>

            {SOCIAL_LINKS.length > 0 && (
              <ul
                className="mt-5 flex items-center gap-2"
                aria-label="Floor Nigeria on social media"
              >
                {SOCIAL_LINKS.map(({ label, href }) => {
                  const Icon = SOCIAL_ICONS[label];
                  return (
                    <li key={label}>
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={label}
                        className="grid h-9 w-9 place-items-center rounded-full border border-white/15 transition hover:border-gold hover:bg-gold hover:text-charcoal-dark"
                      >
                        <Icon className="h-4 w-4" aria-hidden />
                      </a>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <nav aria-label="Footer" className="lg:col-span-8">
            {/* Wide screens: every column open. */}
            <div className="hidden grid-cols-4 gap-8 lg:grid">
              {columns.map((column) => (
                <div key={column.title}>
                  <h3 className="mb-4 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-gold-light">
                    {column.title}
                  </h3>
                  <FooterLinks links={column.links} />
                </div>
              ))}
            </div>

            {/* Phones and tablets: one tap to open a column, so the page ends sooner. */}
            <div className="divide-y divide-white/10 border-y border-white/10 lg:hidden">
              {columns.map((column) => (
                <details key={column.title} className="group">
                  <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between py-3 font-display text-sm font-semibold [&::-webkit-details-marker]:hidden">
                    {column.title}
                    <ChevronDown
                      className="h-4 w-4 text-primary-foreground/60 transition-transform duration-200 group-open:rotate-180 group-open:text-gold-light"
                      aria-hidden
                    />
                  </summary>
                  <div className="pb-4">
                    <FooterLinks links={column.links} columns />
                  </div>
                </details>
              ))}
            </div>
          </nav>
        </div>

        {/* What every order comes with. */}
        <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2.5 border-t border-white/10 pt-6 text-xs text-primary-foreground/60 lg:mt-12 lg:justify-between">
          {ASSURANCES.map(({ icon: Icon, label }) => (
            <li key={label} className="flex items-center gap-2">
              <Icon className="h-4 w-4 shrink-0 text-gold-light" strokeWidth={1.75} aria-hidden />
              {label}
            </li>
          ))}
        </ul>
      </div>

      {/* Legal line. On phones it clears the floating action bar. */}
      <div className="border-t border-white/10">
        <div className="container-fluid flex flex-col gap-3 py-5 pb-[calc(6.25rem+env(safe-area-inset-bottom))] text-xs text-primary-foreground/50 sm:flex-row sm:items-center sm:justify-between lg:pb-5">
          <p>
            © {COPYRIGHT_YEAR} Floors Nigeria Limited{COMPANY_RC ? `, RC ${COMPANY_RC}` : ""}. All
            rights reserved.
          </p>
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {legalPages.map((page) => (
              <li key={page.slug}>
                <Link href={`/${page.slug}`} className="transition hover:text-gold-light">
                  {page.title}
                </Link>
              </li>
            ))}
            <li>
              <a
                href="#main"
                className="inline-flex items-center gap-1 font-semibold text-primary-foreground/75 transition hover:text-gold-light"
              >
                <ArrowUp className="h-3.5 w-3.5" aria-hidden /> Top
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}

function FooterLinks({ links, columns = false }: { links: Column["links"]; columns?: boolean }) {
  return (
    <ul className={columns ? "grid grid-cols-2 gap-x-6" : "space-y-2.5"}>
      {links.map(([label, href]) => (
        <li key={label}>
          <Link
            href={href}
            className={
              columns
                ? "block py-1.5 text-sm text-primary-foreground/65 transition active:text-gold-light"
                : "text-sm text-primary-foreground/60 transition hover:text-gold-light"
            }
          >
            {label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
