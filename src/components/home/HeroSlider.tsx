"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import {
  HERO_INTERVAL,
  heroFallbackSrc,
  heroSrcSet,
  type HeroImage,
  type HeroSlide,
} from "@/lib/home/hero-slides";
import { cn } from "@/lib/utils";

export type HeroSlideView = HeroSlide & {
  /** One line under the tab: a "from" price, or what the projects add up to. */
  note?: string | null;
};

/**
 * A new slide is laid in boards: the photograph arrives in horizontal strips,
 * staggered like planks going down, rather than as a crossfade.
 */
const BOARDS = 7;
const BOARD_DELAYS = [0, 170, 60, 250, 110, 320, 30];
const BOARD_MS = 900;
const LAID_AFTER = BOARD_MS + Math.max(...BOARD_DELAYS);

const SWIPE_PX = 48;

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

/** A quick link under the copy to one of the headline floors. */
export type HeroFloorLink = { label: string; href: string };

export function HeroSlider({
  slides,
  heading,
  floors = [],
}: {
  slides: HeroSlideView[];
  heading: string;
  floors?: HeroFloorLink[];
}) {
  const baseId = useId();
  const count = slides.length;
  const reducedMotion = usePrefersReducedMotion();

  const [index, setIndex] = useState(0);
  const [previous, setPrevious] = useState<number | null>(null);
  // Bumped on every change so the boards and the copy animate again.
  const [run, setRun] = useState(0);
  // Slides whose photographs may load: the current one and the next.
  const [loaded, setLoaded] = useState<ReadonlySet<number>>(() => new Set([0]));
  const [stopped, setStopped] = useState(false);
  const [held, setHeld] = useState(false);
  const [offscreen, setOffscreen] = useState(false);

  const rootRef = useRef<HTMLElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const swipeFrom = useRef<{ x: number; y: number } | null>(null);

  const go = useCallback(
    (next: number) => {
      const target = (next + count) % count;
      if (target === index) return;
      setPrevious(index);
      setIndex(target);
      setRun((value) => value + 1);
      setLoaded((current) => new Set(current).add(target).add((target + 1) % count));
    },
    [count, index],
  );

  // The old slide stays underneath until the last board is down.
  useEffect(() => {
    if (previous === null) return;
    const timer = window.setTimeout(() => setPrevious(null), reducedMotion ? 400 : LAID_AFTER);
    return () => window.clearTimeout(timer);
  }, [previous, run, reducedMotion]);

  // Fetch the other photographs once the first has had the network to itself,
  // so a board is never laid before its picture has arrived.
  useEffect(() => {
    const preload = () => setLoaded(new Set(Array.from({ length: count }, (_, i) => i)));
    if ("requestIdleCallback" in window) {
      const handle = window.requestIdleCallback(preload, { timeout: 3000 });
      return () => window.cancelIdleCallback(handle);
    }
    const timer = setTimeout(preload, 2000);
    return () => clearTimeout(timer);
  }, [count]);

  // No rotation while the hero is scrolled away or the tab is in the background.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const observer = new IntersectionObserver(([entry]) => setOffscreen(!entry.isIntersecting), {
      threshold: 0.25,
    });
    observer.observe(root);
    const onVisibility = () => setOffscreen(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const rotating = !reducedMotion && !stopped && !held && !offscreen;

  function onTabKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const moves: Record<string, number> = {
      ArrowRight: index + 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: count - 1,
    };
    const next = moves[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const target = (next + count) % count;
    go(target);
    tabRefs.current[target]?.focus();
  }

  function onPointerDown(event: PointerEvent) {
    if (event.pointerType !== "touch") return;
    swipeFrom.current = { x: event.clientX, y: event.clientY };
  }

  function onPointerUp(event: PointerEvent) {
    const from = swipeFrom.current;
    swipeFrom.current = null;
    if (!from) return;
    const dx = event.clientX - from.x;
    const dy = event.clientY - from.y;
    if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    go(dx < 0 ? index + 1 : index - 1);
  }

  const slide = slides[index];

  return (
    // A column: the copy takes the room left above the slide controls, so the
    // two can never overlap whatever the screen or the slide. Up to a full
    // screen under the header. Tablets keep 5rem clear for the action bar;
    // phones are shorter still (at most 38rem), so the hero never fills the
    // whole phone and the next section shows under it.
    <section
      ref={rootRef}
      aria-roledescription="carousel"
      aria-label="Featured floors"
      className="relative isolate flex h-[calc(100svh-var(--header-height))] max-h-[52rem] min-h-[34rem] flex-col overflow-hidden bg-charcoal-dark text-primary-foreground max-lg:h-[calc(100svh-var(--header-height)-5rem)] max-lg:max-h-[46rem] max-lg:min-h-[28rem] max-md:h-[calc(100svh-var(--header-height)-7rem)] max-md:max-h-[38rem] max-md:min-h-[27rem]"
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setHeld(false);
      }}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => (swipeFrom.current = null)}
    >
      {/* Photographs */}
      {slides.map((item, position) => {
        const isCurrent = position === index;
        const isPrevious = position === previous;
        const hasPicture = loaded.has(position) || isCurrent;

        const laying = isCurrent && previous !== null && !reducedMotion;

        return (
          <div
            key={position}
            id={`${baseId}-slide-${position}`}
            role="tabpanel"
            aria-roledescription="slide"
            aria-label={`${position + 1} of ${count}: ${item.label}`}
            aria-hidden={!isCurrent}
            className={cn(
              "absolute inset-0",
              isCurrent ? "z-20" : isPrevious ? "z-10" : "invisible z-0",
              isCurrent && previous !== null && reducedMotion && "hero-fade-in",
            )}
          >
            <div
              key={isCurrent ? run : "rest"}
              className={cn("absolute inset-0", isCurrent && "hero-settle")}
            >
              {!hasPicture ? null : laying ? (
                Array.from({ length: BOARDS }, (_, board) => (
                  <div
                    key={board}
                    className="hero-board absolute inset-x-0 overflow-hidden"
                    style={{
                      top: `${(board * 100) / BOARDS}%`,
                      // A hair taller than its share so boards never leave a seam.
                      height: `calc(${100 / BOARDS}% + 1px)`,
                      animationDelay: `${BOARD_DELAYS[board % BOARD_DELAYS.length]}ms`,
                      animationDuration: `${BOARD_MS}ms`,
                    }}
                  >
                    <div
                      className="absolute inset-x-0"
                      style={{ top: `-${board * 100}%`, height: `${BOARDS * 100}%` }}
                    >
                      <SlidePicture slide={item} priority={position === 0} />
                    </div>
                  </div>
                ))
              ) : (
                <SlidePicture slide={item} priority={position === 0} />
              )}
            </div>
          </div>
        );
      })}

      {/* Legibility: on desktop dark from the left, under the copy; on tablets and
          phones, where the copy spans the photo, dark from the bottom up. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-30 bg-[linear-gradient(90deg,oklch(0.145_0.002_85/0.8)_0%,oklch(0.145_0.002_85/0.45)_45%,transparent_72%)] max-lg:bg-[linear-gradient(0deg,oklch(0.145_0.002_85/0.94)_0%,oklch(0.145_0.002_85/0.72)_42%,oklch(0.145_0.002_85/0.18)_78%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-48 bg-gradient-to-t from-charcoal-dark/85 to-transparent"
      />

      {/* Copy. The headline scales with the screen's width and its height. */}
      <div className="container-fluid relative z-40 flex min-h-0 flex-1 flex-col justify-end pb-4 pt-8 lg:justify-center lg:py-10">
        <div className="max-w-[40rem] lg:max-w-[44rem]">
          <h1 className="flex items-center gap-3 font-display text-xs font-medium text-primary-foreground/80 sm:text-[0.7rem] sm:font-semibold sm:uppercase sm:tracking-[0.2em] md:text-xs">
            <span aria-hidden className="hidden h-px w-8 shrink-0 bg-gold sm:block" />
            {heading}
          </h1>
          <div key={run}>
            <h2
              className="hero-copy-in mt-3 text-balance font-display text-[clamp(2rem,min(5.4vw,6.6svh),3.75rem)] leading-[1.06] tracking-[-0.02em] [text-shadow:0_2px_28px_oklch(0_0_0/0.35)] sm:mt-4"
              style={{ animationDelay: "100ms" }}
            >
              {slide.title}
            </h2>
            <p
              className="hero-copy-in mt-4 line-clamp-3 max-w-[34rem] text-pretty text-[0.95rem] leading-relaxed text-primary-foreground/85 md:mt-5 md:text-[1.05rem] [@media(max-height:700px)]:line-clamp-2"
              style={{ animationDelay: "220ms" }}
            >
              {slide.copy}
            </p>
            <p
              className="hero-copy-in mt-3 font-display text-sm font-semibold text-gold-light lg:hidden [@media(max-height:700px)]:hidden"
              style={{ animationDelay: "300ms" }}
            >
              {slide.note ?? slide.hint}
            </p>
            <div
              className="hero-copy-in mt-6 flex flex-wrap gap-3 md:mt-8"
              style={{ animationDelay: "380ms" }}
            >
              <Link
                href={slide.primary.href}
                className="btn btn-gold shadow-[0_12px_30px_-10px_oklch(0.7_0.12_80/0.7)] max-sm:w-full"
              >
                {slide.primary.label} <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link href={slide.secondary.href} className="btn btn-outline-light max-sm:hidden">
                {slide.secondary.label}
              </Link>
            </div>
          </div>

          {/* Straight into the catalogue, whatever the slide is about. */}
          {floors.length > 0 && (
            <nav
              aria-label="Shop by floor"
              className="mt-8 hidden items-center gap-3 lg:flex [@media(max-height:720px)]:!hidden"
            >
              <span className="shrink-0 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-primary-foreground/60">
                Shop by floor
              </span>
              <ul className="flex flex-wrap gap-2">
                {floors.map((floor) => (
                  <li key={floor.href}>
                    <Link
                      href={floor.href}
                      className="inline-flex rounded-full border border-white/25 bg-white/[0.06] px-3.5 py-1.5 text-xs font-semibold text-primary-foreground/90 transition hover:border-white hover:bg-white hover:text-charcoal-dark"
                    >
                      {floor.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </div>

      {/* Controls, in the column under the copy: a progress tab per slide. */}
      <div className="relative z-40 shrink-0">
        <div className="container-fluid flex items-end gap-3 pb-5 pt-2 md:gap-6 md:pb-7">
          <button
            type="button"
            onClick={() => setStopped((value) => !value)}
            aria-label={stopped ? "Play slides" : "Pause slides"}
            className={cn(
              "grid h-9 w-9 shrink-0 place-items-center rounded-full border border-primary-foreground/30 text-primary-foreground/90 transition hover:border-primary-foreground hover:bg-primary-foreground/10",
              reducedMotion && "hidden",
            )}
          >
            {stopped ? (
              <Play className="h-3.5 w-3.5" aria-hidden />
            ) : (
              <Pause className="h-3.5 w-3.5" aria-hidden />
            )}
          </button>

          {/* Clears the chat launcher on the right (on wider screens the arrows do). */}
          <div
            role="tablist"
            aria-label="Choose a slide"
            className="grid flex-1 grid-cols-4 gap-2 max-md:mr-16 md:gap-4 lg:gap-6"
          >
            {slides.map((item, position) => {
              const selected = position === index;
              return (
                <button
                  key={item.id}
                  ref={(element) => {
                    tabRefs.current[position] = element;
                  }}
                  type="button"
                  role="tab"
                  id={`${baseId}-tab-${position}`}
                  aria-selected={selected}
                  aria-controls={`${baseId}-slide-${position}`}
                  aria-label={item.label}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => go(position)}
                  onKeyDown={onTabKeyDown}
                  className="group min-w-0 py-3 text-left"
                >
                  <span className="relative block h-[3px] overflow-hidden rounded-full bg-primary-foreground/25">
                    <span
                      key={selected ? run : "idle"}
                      className={cn(
                        "absolute inset-y-0 left-0 rounded-full bg-gold",
                        selected ? (reducedMotion ? "w-full" : "hero-progress") : "w-0",
                      )}
                      style={
                        selected && !reducedMotion
                          ? {
                              animationDuration: `${HERO_INTERVAL}ms`,
                              animationPlayState: rotating ? "running" : "paused",
                            }
                          : undefined
                      }
                      onAnimationEnd={selected ? () => go(index + 1) : undefined}
                    />
                  </span>
                  {/* Labels only where four of them fit whole. */}
                  <span
                    className={cn(
                      "mt-3 hidden truncate font-display text-sm font-semibold transition-colors lg:block",
                      selected
                        ? "text-primary-foreground"
                        : "text-primary-foreground/60 group-hover:text-primary-foreground/90",
                    )}
                  >
                    {item.label}
                  </span>
                  <span className="mt-0.5 hidden truncate text-xs text-primary-foreground/55 xl:block">
                    {item.note ?? item.hint}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mr-16 hidden shrink-0 items-center gap-3 md:flex">
            <p className="font-display text-sm tabular-nums text-primary-foreground/60" aria-hidden>
              <span className="text-primary-foreground">{String(index + 1).padStart(2, "0")}</span>
              {" / "}
              {String(count).padStart(2, "0")}
            </p>
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label="Previous slide"
              className="grid h-10 w-10 place-items-center rounded-full border border-primary-foreground/30 transition hover:border-primary-foreground hover:bg-primary-foreground hover:text-charcoal-dark"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label="Next slide"
              className="grid h-10 w-10 place-items-center rounded-full border border-primary-foreground/30 transition hover:border-primary-foreground hover:bg-primary-foreground hover:text-charcoal-dark"
            >
              <ArrowRight className="h-4 w-4" aria-hidden />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function SlidePicture({ slide, priority }: { slide: HeroSlide; priority: boolean }) {
  const position = slide.image.position ?? "50% 50%";
  const mirror = slide.mirror ? "scaleX(-1)" : undefined;

  return (
    <>
      <Photo
        image={slide.image}
        alt={slide.after ? "" : slide.image.alt}
        priority={priority}
        style={{ objectPosition: position, transform: mirror }}
      />
      {slide.after && (
        // Before on the left, after on the right, with the line sweeping between them.
        <div
          className="hero-wipe absolute inset-0"
          role="img"
          aria-label={`${slide.image.alt}, beside ${slide.after.alt.toLowerCase()}`}
        >
          {/* Clipped on a wrapper: a clip on the flipped image would flip too. */}
          <div className="hero-wipe-after absolute inset-0">
            <Photo
              image={slide.after}
              alt=""
              style={{ objectPosition: position, transform: mirror }}
            />
          </div>
          <span
            aria-hidden
            className="hero-wipe-line absolute inset-y-0 w-0.5 bg-primary-foreground/90 shadow-[0_0_24px_oklch(0_0_0/0.35)]"
          />
          <span
            aria-hidden
            className="hero-wipe-before absolute top-5 rounded-full bg-charcoal-dark/60 px-3 py-1 font-display text-xs font-semibold md:top-8"
          >
            Before
          </span>
          <span
            aria-hidden
            className="hero-wipe-label absolute top-5 rounded-full bg-gold px-3 py-1 font-display text-xs font-semibold text-charcoal-dark md:top-8"
          >
            After
          </span>
        </div>
      )}
    </>
  );
}

/**
 * Image optimisation is off site-wide (next.config.ts), so the hero's
 * photographs are pre-sized WebP files and the browser picks a width.
 * Pictures mount only when wanted (see `loaded`), so they load at once.
 */
function Photo({
  image,
  alt,
  priority = false,
  style,
}: {
  image: HeroImage;
  alt: string;
  priority?: boolean;
  style?: React.CSSProperties;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- pre-sized srcset; next/image is unoptimized here
    <img
      src={heroFallbackSrc(image)}
      srcSet={heroSrcSet(image)}
      sizes="100vw"
      alt={alt}
      fetchPriority={priority ? "high" : "auto"}
      decoding={priority ? "sync" : "async"}
      className="absolute inset-0 h-full w-full object-cover"
      style={style}
    />
  );
}
