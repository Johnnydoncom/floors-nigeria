import Link from "next/link";
import {
  ArrowRight,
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
import { SampleRequestForm } from "./SampleRequestForm";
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

/** What a buyer is promised, in the footer's assurance row. */
const ASSURANCES: { icon: LucideIcon; title: string; note: string }[] = [
  { icon: ShieldCheck, title: "25-year warranty", note: "On selected ranges" },
  { icon: BadgeCheck, title: "ISO 9001 certified", note: "Quality-managed supply" },
  { icon: Leaf, title: "FSC® sourced timber", note: "Responsibly harvested" },
  { icon: Truck, title: "Nationwide delivery", note: "And installation" },
  { icon: CreditCard, title: "Secure payment", note: "Paystack · Flutterwave" },
];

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
        ...floors.slice(0, 7).map((floor): [string, string] => [floor.name, floor.href]),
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

  const help = [
    {
      title: "Chat on WhatsApp",
      note: "Prices, stock and delivery",
      href: whatsAppLink(WHATSAPP_NUMBER, "Hello Floor Nigeria, I would like a flooring quote."),
      external: true,
      icon: <WhatsAppIcon className="h-5 w-5" />,
    },
    {
      title: `Call ${formatPhone(SHOWROOM_PHONE)}`,
      note: "Talk to a flooring specialist",
      href: `tel:${SHOWROOM_PHONE}`,
      external: false,
      icon: <Phone className="h-5 w-5" aria-hidden />,
    },
    {
      title: "Visit a showroom",
      note: `${NETWORK_STATS.branches} branches in ${HUBS.length} cities`,
      href: "/branches",
      external: false,
      icon: <MapPin className="h-5 w-5" aria-hidden />,
    },
  ];

  return (
    <footer className="relative overflow-hidden bg-charcoal-dark text-primary-foreground">
      {/* Conversion band: the next step, then the ways to reach a person. */}
      <div className="relative border-b border-white/10">
        {/* Faint boards, so the band reads as a floor rather than a flat slab. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.05] [background-image:repeating-linear-gradient(0deg,transparent_0,transparent_47px,white_47px,white_48px),repeating-linear-gradient(90deg,transparent_0,transparent_239px,white_239px,white_240px)] [mask-image:linear-gradient(180deg,black,transparent)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[48rem] -translate-x-1/2 rounded-full bg-gold/10 blur-3xl"
        />
        <div className="container-fluid relative grid grid-cols-1 gap-8 py-12 lg:grid-cols-12 lg:items-center lg:gap-12 lg:py-16">
          <div className="lg:col-span-5">
            <p className="eyebrow text-gold-light">Free, no-obligation</p>
            <h2 className="mt-3 text-balance font-display text-[1.75rem] font-semibold leading-[1.1] tracking-tight md:text-4xl">
              Get your floor measured and quoted
            </h2>
            <p className="mt-3 max-w-md text-pretty text-sm leading-relaxed text-primary-foreground/65 md:text-base">
              A specialist visits, measures and prices the job, from one room to a whole building.
              Our crews then install it.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link href="/contact?enquiry=survey" className="btn btn-gold max-sm:w-full">
                Book a free site survey <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link href="/floor-finder" className="btn btn-outline-light max-sm:w-full">
                Find my floor
              </Link>
            </div>
          </div>

          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:col-span-7 lg:grid-cols-1 xl:grid-cols-3">
            {help.map((item) => (
              <li key={item.title}>
                <a
                  href={item.href}
                  {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group flex h-full items-center gap-4 rounded-xl border border-white/10 bg-white/[0.04] p-4 transition hover:-translate-y-0.5 hover:border-gold/50 hover:bg-white/[0.07] xl:flex-col xl:items-start xl:p-5"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gold/15 text-gold-light transition group-hover:bg-gold group-hover:text-charcoal-dark">
                    {item.icon}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-display text-sm font-semibold">
                      {item.title}
                    </span>
                    <span className="block truncate text-xs text-primary-foreground/55">
                      {item.note}
                    </span>
                  </span>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-primary-foreground/40 transition group-hover:translate-x-0.5 group-hover:text-gold-light xl:hidden"
                    aria-hidden
                  />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Where to walk in: the branch network, one tap from any page. */}
      <div className="border-b border-white/10">
        <div className="container-fluid flex flex-col gap-4 py-6 lg:flex-row lg:items-center lg:gap-8">
          <p className="flex shrink-0 items-center gap-2 font-display text-sm font-semibold">
            <MapPin className="h-4 w-4 text-gold-light" aria-hidden />
            Showrooms &amp; warehouses
          </p>
          <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0 lg:pb-0 [&::-webkit-scrollbar]:hidden">
            {HUBS.map((hub) => (
              <li key={hub.id} className="shrink-0">
                <Link
                  href="/branches"
                  className="inline-flex items-center rounded-full border border-white/12 px-3.5 py-1.5 text-xs font-medium text-primary-foreground/75 transition hover:border-gold hover:text-gold-light"
                >
                  {hub.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href="/branches"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-gold-light underline-offset-4 hover:underline lg:ml-auto"
          >
            All {NETWORK_STATS.locations} locations <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </div>

      <div className="container-fluid pt-12 lg:pt-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Who we are, where, and the sample request. */}
          <div className="space-y-7 lg:col-span-4">
            <Link href="/" aria-label="Floor Nigeria home" className="inline-block">
              <Logo invert className="h-9 w-auto" />
            </Link>
            <p className="max-w-sm text-pretty text-sm leading-relaxed text-primary-foreground/60">
              Vinyl, SPC, laminate, wood, carpets, artificial grass and gym floors, supplied from
              our own warehouses and installed by our own crews across Nigeria.
            </p>
            <address className="space-y-3 text-sm not-italic text-primary-foreground/70">
              <p className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-light" aria-hidden />
                <span>{HEAD_OFFICE.address.join(", ")}</span>
              </p>
              <p className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-gold-light" aria-hidden />
                <a href={`tel:${SHOWROOM_PHONE}`} className="transition hover:text-gold-light">
                  {formatPhone(SHOWROOM_PHONE)}
                </a>
              </p>
              <p className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-gold-light" aria-hidden />
                <a
                  href={`mailto:${SHOWROOM_EMAIL}`}
                  className="break-all transition hover:text-gold-light"
                >
                  {SHOWROOM_EMAIL}
                </a>
              </p>
            </address>

            <div className="max-w-md rounded-xl border border-white/10 bg-white/[0.03] p-5">
              <p className="font-display text-sm font-semibold">Samples and datasheets</p>
              <p className="mb-4 mt-1 text-xs text-primary-foreground/55">
                Start with your email, then tell us which floors and where to send them.
              </p>
              <SampleRequestForm />
            </div>

            {SOCIAL_LINKS.length > 0 && (
              <ul className="flex items-center gap-2" aria-label="Floor Nigeria on social media">
                {SOCIAL_LINKS.map(({ label, href }) => {
                  const Icon = SOCIAL_ICONS[label];
                  return (
                    <li key={label}>
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={label}
                        className="grid h-10 w-10 place-items-center rounded-full border border-white/15 transition hover:border-gold hover:bg-gold hover:text-charcoal-dark"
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
                  <h3 className="mb-5 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-gold-light">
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
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between py-4 font-display text-[0.95rem] font-semibold [&::-webkit-details-marker]:hidden">
                    {column.title}
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-white/[0.06] transition group-open:bg-gold group-open:text-charcoal-dark">
                      <ChevronDown
                        className="h-4 w-4 transition-transform duration-200 group-open:rotate-180"
                        aria-hidden
                      />
                    </span>
                  </summary>
                  <div className="pb-5">
                    <FooterLinks links={column.links} columns />
                  </div>
                </details>
              ))}
            </div>

            <Link
              href="/products"
              className="group mt-8 inline-flex items-center gap-2 font-display text-sm font-semibold text-gold-light lg:mt-12"
            >
              Browse the full catalogue
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-1"
                aria-hidden
              />
            </Link>
          </nav>
        </div>

        {/* What every order comes with. */}
        <ul className="mt-12 grid grid-cols-2 gap-3 border-t border-white/10 pt-8 sm:grid-cols-3 lg:mt-14 lg:grid-cols-5 lg:gap-6">
          {ASSURANCES.map(({ icon: Icon, title, note }) => (
            <li
              key={title}
              className="flex items-center gap-3 rounded-lg bg-white/[0.03] p-3 last:col-span-2 sm:last:col-span-1 lg:bg-transparent lg:p-0"
            >
              <Icon className="h-6 w-6 shrink-0 text-gold-light" strokeWidth={1.5} aria-hidden />
              <span className="min-w-0">
                <span className="block text-xs font-semibold leading-tight sm:text-sm">
                  {title}
                </span>
                <span className="block text-[11px] leading-tight text-primary-foreground/50 sm:text-xs">
                  {note}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Legal line. On phones it clears the floating action bar. */}
      <div className="mt-10 border-t border-white/10 bg-black/30">
        <div className="container-fluid flex flex-col gap-4 py-6 pb-[calc(6.5rem+env(safe-area-inset-bottom))] text-xs text-primary-foreground/50 lg:flex-row lg:items-center lg:justify-between lg:pb-6">
          <p>
            © {COPYRIGHT_YEAR} Floors Nigeria Limited{COMPANY_RC ? `, RC ${COMPANY_RC}` : ""}. All
            rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            {legalPages.length > 0 && (
              <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
                {legalPages.map((page) => (
                  <li key={page.slug}>
                    <Link href={`/${page.slug}`} className="transition hover:text-gold-light">
                      {page.title}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <a
              href="#main"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 font-semibold text-primary-foreground/80 transition hover:border-gold hover:text-gold-light"
            >
              <ArrowUp className="h-3.5 w-3.5" aria-hidden /> Back to top
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterLinks({ links, columns = false }: { links: Column["links"]; columns?: boolean }) {
  return (
    <ul className={columns ? "grid grid-cols-2 gap-x-6 gap-y-1" : "space-y-3"}>
      {links.map(([label, href]) => (
        <li key={label}>
          <Link
            href={href}
            className={
              columns
                ? "block py-1.5 text-sm text-primary-foreground/65 transition active:text-gold-light"
                : "group inline-flex items-center gap-1.5 text-sm text-primary-foreground/60 transition hover:text-primary-foreground"
            }
          >
            {!columns && (
              <span
                aria-hidden
                className="h-px w-0 bg-gold-light transition-all duration-200 group-hover:w-3"
              />
            )}
            {label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
