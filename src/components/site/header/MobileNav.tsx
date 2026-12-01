"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Calculator,
  ChevronLeft,
  ChevronRight,
  Compass,
  DoorOpen,
  Download,
  Hammer,
  Images,
  Layers,
  Mail,
  MapPin,
  PencilRuler,
  Phone,
  Share,
  Sparkles,
  User,
  X,
} from "lucide-react";
import WhatsAppIcon from "@/components/catalog/WhatsAppIcon";
import { Logo } from "@/components/site/Logo";
import type { NavigationData } from "@/lib/api/navigation";
import { whatsAppLink } from "@/lib/format";
import { NETWORK_STATS } from "@/lib/branches";
import { promptInstall, useInstallState } from "@/lib/pwa";
import { SHOWROOM_PHONE, WHATSAPP_NUMBER } from "@/lib/site-contact";
import { cn } from "@/lib/utils";
import { TOOL_LINKS } from "./HeaderBar";

/** A row the sheet can show: a link, or a list one level deeper. */
type Item = { name: string; href?: string; children?: Level };
/** One screen of the drill-down. */
type Level = { title: string; allHref?: string; items: Item[] };

/** Icons for the planning tools and company pages in `TOOL_LINKS`. */
const TOOL_ICONS: Record<string, ReactNode> = {
  "/floor-finder": <Compass className="h-5 w-5" aria-hidden />,
  "/visualizer": <Sparkles className="h-5 w-5" aria-hidden />,
  "/room-designer": <PencilRuler className="h-5 w-5" aria-hidden />,
  "/calculator": <Calculator className="h-5 w-5" aria-hidden />,
  "/industries": <Hammer className="h-5 w-5" aria-hidden />,
  "/projects": <Images className="h-5 w-5" aria-hidden />,
  "/contact": <Mail className="h-5 w-5" aria-hidden />,
};

const PLAN = ["/floor-finder", "/visualizer", "/room-designer", "/calculator"];

/**
 * The phone menu (§32), built like an app screen rather than a web dropdown:
 * contact one tap away at the top, the floors as tiles, then grouped lists.
 * Anything with children drills in (with a back button) instead of expanding
 * in place, so every level stays one thumb-height tall.
 */
export function MobileNav({
  navigation,
  onClose,
}: {
  navigation: NavigationData;
  onClose: () => void;
}) {
  const [stack, setStack] = useState<Level[]>([]);
  const level = stack.at(-1);
  const scroller = useRef<HTMLDivElement>(null);
  const install = useInstallState();
  const close = useRef(onClose);

  useEffect(() => {
    close.current = onClose;
  });

  // The page behind must not scroll while the sheet is open; Escape closes it.
  useEffect(() => {
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    // The header is a stacking context, so launchers fixed elsewhere on the
    // page would paint over this sheet: they hide while it is open.
    document.documentElement.dataset.sheetOpen = "";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close.current();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      delete document.documentElement.dataset.sheetOpen;
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const go = (next: Level[]) => {
    setStack(next);
    scroller.current?.scrollTo({ top: 0 });
  };

  const materials: Level = {
    title: "All materials",
    allHref: "/products",
    items: navigation.categories.map((category) => ({
      name: category.name,
      href: `/products/${category.slug}`,
      children: category.children?.length
        ? {
            title: category.name,
            allHref: `/products/${category.slug}`,
            items: category.children.map((child) => ({
              name: child.name,
              href: `/products/${child.slug}`,
            })),
          }
        : undefined,
    })),
  };

  const rooms: Level = {
    title: "Shop by room",
    items: navigation.rooms.map((room) => ({ name: room.name, href: `/rooms/${room.slug}` })),
  };

  const plan = TOOL_LINKS.filter((link) => PLAN.includes(link.href));
  const company = TOOL_LINKS.filter((link) => !PLAN.includes(link.href));

  return (
    <div
      className="fixed inset-0 z-[70] flex flex-col bg-surface lg:hidden sheet-in-right"
      role="dialog"
      aria-modal
      aria-label="Menu"
    >
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-border bg-background px-2">
        {level ? (
          <button
            type="button"
            onClick={() => go(stack.slice(0, -1))}
            className="inline-flex h-11 items-center gap-1 rounded-full pl-1 pr-3 font-display text-[15px] font-semibold active:bg-muted"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden />
            {stack.length > 1 ? stack.at(-2)!.title : "Menu"}
          </button>
        ) : (
          <Logo className="ml-2 h-7 w-auto" />
        )}

        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="grid h-11 w-11 place-items-center rounded-full active:bg-muted"
        >
          <X className="h-6 w-6" aria-hidden />
        </button>
      </div>

      <div ref={scroller} className="flex-1 overflow-y-auto overscroll-contain">
        {level ? (
          <div key={level.title} className="fade-in px-4 pb-6 pt-5">
            <h2 className="type-h3 px-1">{level.title}</h2>
            <Group className="mt-4">
              {level.allHref && (
                <Row href={level.allHref} onClose={onClose} strong>
                  View all {level.title.replace(/^All /, "").toLowerCase()}
                </Row>
              )}
              {level.items.map((item) =>
                item.children ? (
                  <Row
                    key={item.name}
                    onClick={() => go([...stack, item.children!])}
                    meta={String(item.children.items.length)}
                  >
                    {item.name}
                  </Row>
                ) : (
                  <Row key={item.name} href={item.href!} onClose={onClose}>
                    {item.name}
                  </Row>
                ),
              )}
            </Group>
          </div>
        ) : (
          <div className="space-y-6 px-4 pb-6 pt-4">
            {/* Talk to us: the three things most visitors want first. */}
            <div className="grid grid-cols-3 gap-2">
              <Tile href={`tel:${SHOWROOM_PHONE}`} icon={<Phone className="h-5 w-5" aria-hidden />}>
                Call
              </Tile>
              <Tile
                href={whatsAppLink(
                  WHATSAPP_NUMBER,
                  "Hello Floor Nigeria, I would like a flooring quote.",
                )}
                external
                icon={<WhatsAppIcon className="h-5 w-5 text-[#1DAA53]" />}
              >
                WhatsApp
              </Tile>
              <Tile
                href="/branches"
                onClose={onClose}
                icon={<MapPin className="h-5 w-5" aria-hidden />}
              >
                Branches
              </Tile>
            </div>

            <section>
              <SectionTitle>Shop floors</SectionTitle>
              <ul className="grid grid-cols-2 gap-2">
                {navigation.floors.map((floor) => (
                  <li key={floor.slug}>
                    {floor.children?.length ? (
                      <button
                        type="button"
                        onClick={() =>
                          go([
                            {
                              title: floor.label,
                              allHref: floor.href,
                              items: floor.children!.map((child) => ({
                                name: child.name,
                                href: child.href,
                              })),
                            },
                          ])
                        }
                        className="flex h-14 w-full items-center justify-between gap-2 rounded-xl bg-background px-3.5 text-left font-display text-sm font-semibold shadow-[0_1px_0_var(--border)] ring-1 ring-border transition active:scale-[0.98] active:bg-muted"
                      >
                        <span className="min-w-0 truncate">{floor.label}</span>
                        <ChevronRight
                          className="h-4 w-4 shrink-0 text-muted-foreground"
                          aria-hidden
                        />
                      </button>
                    ) : (
                      <Link
                        href={floor.href}
                        onClick={onClose}
                        className="flex h-14 items-center rounded-xl bg-background px-3.5 font-display text-sm font-semibold shadow-[0_1px_0_var(--border)] ring-1 ring-border transition active:scale-[0.98] active:bg-muted"
                      >
                        <span className="min-w-0 truncate">{floor.label}</span>
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <SectionTitle>Browse</SectionTitle>
              <Group>
                <Row
                  icon={<Layers className="h-5 w-5" aria-hidden />}
                  onClick={() => go([materials])}
                  meta={String(navigation.categories.length)}
                >
                  All materials A–Z
                </Row>
                <Row
                  icon={<DoorOpen className="h-5 w-5" aria-hidden />}
                  onClick={() => go([rooms])}
                >
                  Shop by room
                </Row>
              </Group>
            </section>

            <section>
              <SectionTitle>Plan your floor</SectionTitle>
              <Group>
                {plan.map((link) => (
                  <Row
                    key={link.href}
                    href={link.href}
                    onClose={onClose}
                    icon={TOOL_ICONS[link.href]}
                  >
                    {link.label}
                  </Row>
                ))}
              </Group>
            </section>

            <section>
              <SectionTitle>Floor Nigeria</SectionTitle>
              <Group>
                {company.map((link) => (
                  <Row
                    key={link.href}
                    href={link.href}
                    onClose={onClose}
                    icon={TOOL_ICONS[link.href]}
                  >
                    {link.label}
                  </Row>
                ))}
                <Row
                  href="/account"
                  onClose={onClose}
                  icon={<User className="h-5 w-5" aria-hidden />}
                >
                  My account
                </Row>
              </Group>
            </section>

            <InstallRow install={install} />

            <p className="px-1 text-xs leading-relaxed text-muted-foreground">
              {NETWORK_STATS.branches} branches across Nigeria, Ghana, Togo &amp; Benin · Free site
              survey across Lagos
            </p>
          </div>
        )}
      </div>

      <div className="shrink-0 border-t border-border bg-background px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3">
        <Link href="/contact" onClick={onClose} className="btn btn-primary h-12 w-full text-sm">
          Get a free quote
        </Link>
      </div>
    </div>
  );
}

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h2 className="mb-2 px-1 font-display text-xs font-semibold text-muted-foreground">
      {children}
    </h2>
  );
}

/** An inset grouped list, as in a phone's settings screen. */
function Group({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <ul
      className={cn(
        "divide-y divide-border overflow-hidden rounded-xl bg-background ring-1 ring-border",
        className,
      )}
    >
      {children}
    </ul>
  );
}

function Row({
  children,
  href,
  onClick,
  onClose,
  icon,
  meta,
  strong = false,
}: {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  onClose?: () => void;
  icon?: ReactNode;
  meta?: string;
  strong?: boolean;
}) {
  const className =
    "flex min-h-[3.25rem] w-full items-center gap-3 px-4 py-3 text-left text-[15px] transition active:bg-muted";
  const body = (
    <>
      {icon && <span className="shrink-0 text-gold">{icon}</span>}
      <span className={cn("min-w-0 flex-1", strong && "font-semibold")}>{children}</span>
      {meta && <span className="font-mono text-xs text-muted-foreground">{meta}</span>}
      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/70" aria-hidden />
    </>
  );

  return (
    <li>
      {href ? (
        <Link href={href} onClick={onClose} className={className}>
          {body}
        </Link>
      ) : (
        <button type="button" onClick={onClick} className={className}>
          {body}
        </button>
      )}
    </li>
  );
}

function Tile({
  href,
  icon,
  children,
  external = false,
  onClose,
}: {
  href: string;
  icon: ReactNode;
  children: ReactNode;
  external?: boolean;
  onClose?: () => void;
}) {
  const className =
    "flex h-[4.5rem] flex-col items-center justify-center gap-1.5 rounded-xl bg-background font-display text-xs font-semibold ring-1 ring-border transition active:scale-[0.97] active:bg-muted";

  if (href.startsWith("/")) {
    return (
      <Link href={href} onClick={onClose} className={className}>
        <span className="text-gold">{icon}</span>
        {children}
      </Link>
    );
  }
  return (
    <a
      href={href}
      className={className}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      <span className="text-gold">{icon}</span>
      {children}
    </a>
  );
}

/** "Install the app" — the browser's dialog where there is one, steps on iOS. */
function InstallRow({ install }: { install: ReturnType<typeof useInstallState> }) {
  const [showSteps, setShowSteps] = useState(false);

  if (install.installed || (!install.canPrompt && !install.ios)) return null;

  return (
    <section className="rounded-xl bg-charcoal-dark p-4 text-primary-foreground">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-white/10 text-gold-light">
          <Download className="h-5 w-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-sm font-semibold">Get the Floors NG app</p>
          <p className="text-xs text-primary-foreground/65">Faster, full screen, one tap away.</p>
        </div>
        <button
          type="button"
          onClick={() => (install.canPrompt ? void promptInstall() : setShowSteps((v) => !v))}
          className="btn btn-gold h-11 shrink-0 px-4 text-xs"
        >
          Install
        </button>
      </div>
      {showSteps && (
        <p className="mt-3 flex flex-wrap items-center gap-1 border-t border-white/10 pt-3 text-xs text-primary-foreground/80">
          Tap <Share className="mx-0.5 inline h-4 w-4 text-gold-light" aria-label="Share" /> in
          Safari, then{" "}
          <strong className="font-semibold text-primary-foreground">Add to Home Screen</strong>.
        </p>
      )}
    </section>
  );
}
