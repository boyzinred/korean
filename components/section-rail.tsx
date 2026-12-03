import { ChevronLeft, ChevronRight } from "lucide-react";
import { type KeyboardEvent, type ReactNode, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/* A row of section cards for the word banks, written for this site in
   place of Kokonut's Momentum Rail. It is a plain scrolling list: the
   browser scrolls it (trackpad, touch, Shift+wheel, the arrow buttons), and
   each card is a button, so a click picks it at once. No drag handling,
   springs or scroll-driven effects to get between a click and the card. */

export interface SectionRailItem {
  id: string;
  title: string;
  /** The line under the title (the word count). */
  location?: string;
  /** A second, quieter line. */
  meta?: string;
  /** Drawn in the card's picture area. */
  art?: ReactNode;
  /** The card whose section is showing. */
  selected?: boolean;
}

export interface SectionRailProps {
  items: SectionRailItem[];
  title: string;
  eyebrow?: string;
  onSelect: (item: SectionRailItem) => void;
  className?: string;
  /** The card to start scrolled to. */
  initialIndex?: number;
}

/* Scrolls the rail, never the page, so a card is in view. */
function reveal(scroller: HTMLElement, card: HTMLElement, center: boolean, smooth: boolean) {
  const left = card.offsetLeft - scroller.offsetLeft;
  const right = left + card.offsetWidth;
  const view = scroller.scrollLeft;
  let to: number | null = null;
  if (center) to = left + card.offsetWidth / 2 - scroller.clientWidth / 2;
  else if (left < view) to = left - 16;
  else if (right > view + scroller.clientWidth) to = right - scroller.clientWidth + 16;
  if (to === null) return;
  scroller.scrollTo({ left: Math.max(0, to), behavior: smooth ? "smooth" : "auto" });
}

export default function SectionRail({ items, title, eyebrow, onSelect, className, initialIndex = 0 }: SectionRailProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const measure = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const start = el.scrollLeft <= 2;
    const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2;
    setEdges((prev) => (prev.start === start && prev.end === end ? prev : { start, end }));
  }, []);

  /* Start on the picked card, without animating or moving the page. */
  // biome-ignore lint/correctness/useExhaustiveDependencies: once, on mount
  useLayoutEffect(() => {
    const el = scrollerRef.current;
    const card = el?.children[initialIndex] as HTMLElement | undefined;
    if (el && card && initialIndex > 0) reveal(el, card, true, false);
    measure();
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const onResize = () => measure();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [measure]);

  /* A card picked elsewhere (a tab, the page) is brought into view. */
  const selectedId = items.find((item) => item.selected)?.id;
  useEffect(() => {
    const el = scrollerRef.current;
    const at = items.findIndex((item) => item.id === selectedId);
    const card = el?.children[at] as HTMLElement | undefined;
    if (el && card) reveal(el, card, false, false);
    measure();
    // biome-ignore lint/correctness/useExhaustiveDependencies: on a new pick only
  }, [selectedId]);

  const page = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * Math.max(200, el.clientWidth * 0.8), behavior: reduce ? "auto" : "smooth" });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight" && event.key !== "Home" && event.key !== "End") return;
    const el = scrollerRef.current;
    if (!el) return;
    const cards = Array.from(el.children) as HTMLElement[];
    const at = cards.indexOf(document.activeElement as HTMLElement);
    const next =
      event.key === "Home" ? 0 : event.key === "End" ? cards.length - 1 : Math.min(cards.length - 1, Math.max(0, (at < 0 ? 0 : at) + (event.key === "ArrowRight" ? 1 : -1)));
    event.preventDefault();
    cards[next]?.focus({ preventScroll: true });
    if (cards[next]) reveal(el, cards[next], false, true);
  };

  const arrow =
    "grid size-8 cursor-pointer place-items-center rounded-full border border-border bg-background text-foreground transition-[background-color,opacity] duration-150 hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-default disabled:opacity-40";

  return (
    <section aria-label={title} className={cn("w-full min-w-0 max-w-full py-2", className)}>
      <div className="mb-2 flex items-end justify-between gap-3 px-0.5">
        <div className="min-w-0">
          {eyebrow ? <p className="text-muted-foreground text-xs">{eyebrow}</p> : null}
          <h3 className="font-semibold text-foreground text-sm tracking-tight">{title}</h3>
        </div>
        <div className="flex shrink-0 gap-2">
          <button aria-label="Scroll back" className={arrow} disabled={edges.start} onClick={() => page(-1)} type="button">
            <ChevronLeft aria-hidden="true" className="size-4" />
          </button>
          <button aria-label="Scroll on" className={arrow} disabled={edges.end} onClick={() => page(1)} type="button">
            <ChevronRight aria-hidden="true" className="size-4" />
          </button>
        </div>
      </div>
      <div
        className="flex w-full min-w-0 max-w-full snap-x snap-proximity gap-3 overflow-x-auto overscroll-x-contain scroll-px-1 px-1 pt-1 pb-3 [scrollbar-width:thin]"
        onKeyDown={onKeyDown}
        onScroll={measure}
        ref={scrollerRef}
        role="list"
      >
        {items.map((item) => (
          <button
            aria-current={item.selected ? "true" : undefined}
            className={cn(
              "group w-[200px] shrink-0 snap-start rounded-xl border bg-background p-2 text-left outline-none transition-[border-color,box-shadow,transform] duration-100 sm:w-[220px]",
              "hover:border-fill/60 focus-visible:ring-2 focus-visible:ring-ring active:scale-[.98]",
              item.selected ? "border-fill ring-2 ring-fill" : "border-border"
            )}
            key={item.id}
            onClick={() => onSelect(item)}
            role="listitem"
            type="button"
          >
            <div className="aspect-[16/10] overflow-hidden rounded-lg bg-muted">{item.art}</div>
            <div className="px-1 pt-2">
              <p className="truncate font-medium text-foreground text-sm tracking-tight" lang="ko">
                {item.title}
              </p>
              {item.location ? <p className="truncate text-muted-foreground text-xs">{item.location}</p> : null}
              {item.meta ? <p className="truncate text-muted-foreground text-xs">{item.meta}</p> : null}
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
