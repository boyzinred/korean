import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

/* A floating panel anchored to an element, in the same spirit as Kokonut's
   menus: springs out of its trigger, closes on Escape or a press outside,
   and stays on screen (it flips above the trigger when there is no room
   below). Rendered into <body> so a card's overflow cannot clip it. */

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const GAP = 6;
const MARGIN = 12;

interface Place {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
  above: boolean;
}

function placeFor(anchor: Element, width: number | "anchor", align: "start" | "end", wanted: number): Place {
  const r = anchor.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const w = Math.min(width === "anchor" ? Math.max(r.width, 240) : width, vw - 2 * MARGIN);
  let left = align === "end" ? r.right - w : r.left;
  left = Math.max(MARGIN, Math.min(left, vw - w - MARGIN));
  const below = vh - r.bottom - GAP - MARGIN;
  const aboveRoom = r.top - GAP - MARGIN;
  const above = below < Math.min(wanted, 240) && aboveRoom > below;
  const maxHeight = Math.max(120, above ? aboveRoom : below);
  const top = above ? r.top - GAP : r.bottom + GAP;
  return { top, left, width: w, maxHeight, above };
}

export interface PopoverProps {
  anchor: HTMLElement | null;
  open: boolean;
  onClose: (reason: "escape" | "outside" | "tab") => void;
  children: ReactNode;
  /** A number of px, or "anchor" to match the trigger (at least 180px). */
  width?: number | "anchor";
  align?: "start" | "end";
  className?: string;
  label?: string;
  role?: string;
  id?: string;
  /** Tab out of a menu closes it; a settings panel keeps Tab for its own controls. */
  closeOnTab?: boolean;
}

export function Popover({ anchor, open, onClose, children, width = "anchor", align = "start", className, label, role = "dialog", id, closeOnTab = true }: PopoverProps) {
  const reduced = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<Place | null>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useLayoutEffect(() => {
    if (!open || !anchor) {
      return;
    }
    const update = () => {
      const wanted = panelRef.current?.scrollHeight ?? 320;
      setPlace(placeFor(anchor, width, align, wanted));
    };
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    const vv = window.visualViewport;
    vv?.addEventListener("resize", update);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
      vv?.removeEventListener("resize", update);
    };
  }, [open, anchor, width, align]);

  useEffect(() => {
    if (!open) {
      return;
    }
    const onDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (panelRef.current?.contains(target) || anchor?.contains(target)) {
        return;
      }
      closeRef.current("outside");
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        closeRef.current("escape");
      }
    };
    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("keydown", onKey, true);
    };
  }, [open, anchor]);

  return createPortal(
    <AnimatePresence>
      {open && place ? (
        <motion.div
          animate={{ opacity: 1, scale: 1, y: 0 }}
          aria-label={label}
          className={cn(
            "ui-portal fixed z-[2147483000] overflow-auto overscroll-contain rounded-2xl border border-border bg-background p-1.5 text-foreground shadow-[0_16px_40px_-12px_rgb(0_0_0/0.28)] outline-none",
            className
          )}
          exit={{ opacity: 0, scale: 0.97, y: place.above ? 4 : -4, transition: { duration: 0.12, ease: EASE_OUT } }}
          id={id}
          initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: place.above ? 6 : -6 }}
          onKeyDown={(event) => {
            if (event.key === "Tab" && closeOnTab) {
              closeRef.current("tab");
            }
          }}
          ref={panelRef}
          role={role}
          style={{
            top: place.above ? undefined : place.top,
            bottom: place.above ? window.innerHeight - place.top : undefined,
            left: place.left,
            width: place.width,
            maxHeight: place.maxHeight,
            transformOrigin: `${align === "end" ? "right" : "left"} ${place.above ? "bottom" : "top"}`,
            fontFamily: "var(--font, inherit)",
          }}
          transition={reduced ? { duration: 0 } : { type: "spring", duration: 0.28, bounce: 0 }}
        >
          {children}
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body
  );
}

/* Moves focus up and down a list of [data-option] rows inside `root`. */
export function moveFocus(root: HTMLElement | null, key: string) {
  if (!root) {
    return false;
  }
  const rows = Array.from(root.querySelectorAll<HTMLElement>("[data-option]:not([aria-disabled=true])"));
  if (!rows.length) {
    return false;
  }
  const at = rows.indexOf(document.activeElement as HTMLElement);
  let next = -1;
  if (key === "ArrowDown") next = at < 0 ? 0 : Math.min(rows.length - 1, at + 1);
  else if (key === "ArrowUp") next = at < 0 ? rows.length - 1 : Math.max(0, at - 1);
  else if (key === "Home") next = 0;
  else if (key === "End") next = rows.length - 1;
  else return false;
  rows[next].focus({ preventScroll: false });
  return true;
}
