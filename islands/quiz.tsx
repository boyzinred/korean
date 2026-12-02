import { animate } from "motion/react";
import { quizMotion } from "./settings";
import { useEffect, useState } from "react";
import type { Root } from "react-dom/client";
import { AddToCartButton } from "@/components/kokonutui/cart-button";
import HoldButton from "@/components/kokonutui/hold-button";
import ParticleButton from "@/components/kokonutui/particle-button";
import ReceiptPrinter, { type ReceiptLine } from "@/components/kokonutui/receipt-printer";
import SignaturePad from "@/components/kokonutui/signature-pad";
import { mount } from "./mount";

/* The quizzes' Kokonut pieces. The quiz logic stays in each page's own
   script; it reaches these through window.KoreanUI (set up below), and falls
   back to its plain HTML when the bundle isn't there.

     KoreanUI.throwCard(card, dir)      Throw Deck: the answered card flies off
                                        (right if right, left if missed) and
                                        the next rises from the deck (most
                                        pages get this on their own, through
                                        islands/quiz-auto.tsx)
     KoreanUI.signaturePad(host, opts)  Signature Pad (no line) for handwriting
     KoreanUI.receipt(host, props)      Receipt Printer for the results
     KoreanUI.particle(host, props)     Particle Button for saving changes
   Wired on their own, on every page (see islands/quiz-auto.tsx for more):
     [data-ui-deck]                     the ghost cards behind a quiz card
     .end-early                         Hold Button: hold to end the test
     select.menu-passes                 Cart Button stepper for the length */

/* ---- throw deck ------------------------------------------------------------ */

/* The deck's resting slots and its throw, from Kokonut's Throw Deck
   (components/kokonutui/card-stack.tsx): each card under the top one sits
   lower, smaller and turned a little. */
const TILTS = [0, -2, 1.5];
const SLOT_Y = 9;
const SLOT_SCALE = 0.035;
const FLIGHT = { type: "spring", stiffness: 150, damping: 15 } as const;
const HOME = { type: "spring", stiffness: 420, damping: 30 } as const;
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function slotTransform(slot: number) {
  return `translate3d(0, ${slot * SLOT_Y}px, 0) rotate(${TILTS[slot] ?? 0}deg) scale(${1 - slot * SLOT_SCALE})`;
}

function deckUp(card: HTMLElement) {
  if (card.dataset.uiDeckReady || !card.parentElement) return;
  card.dataset.uiDeckReady = "1";
  card.classList.add("ui-deck-card");
  const wrap = document.createElement("div");
  wrap.className = "ui-deck";
  card.parentElement.insertBefore(wrap, card);
  for (const slot of [2, 1]) {
    const ghost = document.createElement("div");
    ghost.className = "ui-deck-ghost";
    ghost.setAttribute("aria-hidden", "true");
    ghost.style.transform = slotTransform(slot);
    wrap.appendChild(ghost);
  }
  wrap.appendChild(card);
}

/* A still copy of the card as it is now, to throw once the page has drawn
   the next question into the card itself. */
export function snapshot(card: HTMLElement): HTMLElement | null {
  if (!card.isConnected || reduced() || card.offsetParent === null) return null;
  const box = card.getBoundingClientRect();
  const snap = card.cloneNode(true) as HTMLElement;
  snap.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
  snap.querySelectorAll(".ui-root").forEach((el) => el.classList.remove("ui-root"));
  const inputs = card.querySelectorAll<HTMLInputElement>("input");
  snap.querySelectorAll<HTMLInputElement>("input").forEach((input, i) => {
    input.value = inputs[i]?.value ?? "";
  });
  const pads = card.querySelectorAll("canvas");
  snap.querySelectorAll("canvas").forEach((canvas, i) => {
    const from = pads[i];
    if (!from || !from.width) return;
    canvas.width = from.width;
    canvas.height = from.height;
    canvas.getContext("2d")?.drawImage(from, 0, 0);
  });
  snap.classList.add("ui-deck-flying");
  snap.setAttribute("aria-hidden", "true");
  snap.inert = true;
  Object.assign(snap.style, {
    position: "fixed",
    left: `${box.left}px`,
    top: `${box.top}px`,
    width: `${box.width}px`,
    height: `${box.height}px`,
    margin: "0",
    zIndex: "60",
    pointerEvents: "none",
  });
  return snap;
}

/* Throws the snapshot off (right if the answer went right, left if not)
   and lets the card, now holding the next question, rise from the deck. */
export function fly(snap: HTMLElement, card: HTMLElement, dir: number) {
  document.body.appendChild(snap);
  const side = dir >= 0 ? 1 : -1;
  const distance = window.innerWidth * 0.75 + snap.offsetWidth;
  animate(snap, { x: side * distance, y: 60, rotate: side * 18, opacity: 0.2 }, { ...FLIGHT, velocity: 1600 }).then(() => snap.remove());
  window.setTimeout(() => snap.remove(), 1600);
  requestAnimationFrame(() => {
    animate(card, { y: [SLOT_Y, 0], scale: [1 - SLOT_SCALE, 1], rotate: [TILTS[1], 0], opacity: [0.6, 1] }, HOME);
  });
}

function throwCard(card: HTMLElement | null, dir: number) {
  if (!card) return;
  deckUp(card);
  if (!quizMotion()) return;
  const snap = snapshot(card);
  if (snap) fly(snap, card, dir);
}

export function wireDecks(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>("[data-ui-deck]").forEach(deckUp);
}

function scoped<T extends HTMLElement>(root: ParentNode, selector: string): T[] {
  return Array.from(root.querySelectorAll<T>(selector));
}

/* ---- hold to end ----------------------------------------------------------- */

/* The page's End test early button stays (its listener runs the end); the
   Hold Button sits over it, and a full hold clicks it marked as already
   confirmed (QuizPopout.confirmEnd skips its Keep going / End test row). */
export function wireHolds(root: ParentNode = document) {
  scoped<HTMLButtonElement>(root, "button.end-early:not([data-ui-held-wired])").forEach((button) => {
    button.dataset.uiHeldWired = "1";
    const host = document.createElement("span");
    host.className = "ui-hold-host";
    button.insertAdjacentElement("afterend", host);
    button.classList.add("ui-hold-source");
    mount(
      host,
      <HoldButton
        className="h-9 text-sm"
        completeLabel="Ending"
        holdDuration={900}
        holdingLabel="Keep holding"
        onHoldComplete={() => {
          button.dataset.held = "1";
          button.click();
          delete button.dataset.held;
        }}
        resetAfter={1200}
        variant="orange"
      >
        Hold to end test
      </HoldButton>
    );
  });
}

/* ---- length stepper -------------------------------------------------------- */

function Length({ select }: { select: HTMLSelectElement }) {
  const read = () => ({ value: Math.max(1, Number(select.value) || 1), disabled: select.disabled });
  const [state, setState] = useState(read);
  useEffect(() => {
    const sync = () => setState(read());
    select.addEventListener("change", sync);
    const watch = new MutationObserver(sync);
    watch.observe(select, { attributes: true, attributeFilter: ["disabled"] });
    return () => {
      select.removeEventListener("change", sync);
      watch.disconnect();
    };
  }, [select]);
  const max = select.options.length;
  return (
    <span className="flex w-full items-center justify-between gap-3">
      <span className="text-sm text-zinc-500 dark:text-zinc-400">
        {state.value === 1 ? "Every word once" : `Every word ${state.value} times`}
      </span>
      <AddToCartButton
        defaultQuantity={1}
        disabled={state.disabled}
        format={(v) => `${v}×`}
        limitText={`Up to ${max} times`}
        max={max}
        min={1}
        name="repeat"
        onQuantityChange={(next) => {
          select.value = String(next);
          select.dispatchEvent(new Event("change", { bubbles: true }));
        }}
        quantity={state.value}
      />
    </span>
  );
}

export function wireLengths(root: ParentNode = document) {
  scoped<HTMLSelectElement>(root, "select.menu-passes:not([data-ui-native])").forEach((select) => {
    select.setAttribute("data-ui-native", "");
    select.classList.add("ui-native-select");
    const host = document.createElement("span");
    host.className = "ui-length d-block";
    select.insertAdjacentElement("afterend", host);
    mount(host, <Length select={select} />);
  });
}

/* ---- imperative pieces for the page scripts -------------------------------- */

interface PadOptions {
  penOnly?: boolean;
  hint?: string;
  onStrokes?: (count: number) => void;
  /** The page's own Undo / Clear buttons drive the pad, so it has no footer. */
  footer?: boolean;
  height?: number;
}

function Pad({ opts, locked, control }: { opts: PadOptions; locked: boolean; control: PadControl }) {
  return (
    <SignaturePad
      className="max-w-none"
      controlRef={control}
      height={opts.height ?? 260}
      showFooter={opts.footer !== false}
      hint={opts.hint ?? "Write here"}
      ink={() => getComputedStyle(document.documentElement).getPropertyValue("--surface-text").trim() || "#000"}
      label="Writing area"
      locked={locked}
      onStrokes={opts.onStrokes}
      penOnly={opts.penOnly}
      showLine={false}
      statusDone="Written"
      statusEmpty="Write the answer"
    />
  );
}

type PadControl = { current: { undo: () => void; clear: () => void } | null };

function signaturePad(host: HTMLElement, opts: PadOptions = {}) {
  let count = 0;
  const control: PadControl = { current: null };
  const options = {
    ...opts,
    onStrokes: (n: number) => {
      count = n;
      opts.onStrokes?.(n);
    },
  };
  const root: Root = mount(host, <Pad control={control} locked={false} opts={options} />);
  return {
    isEmpty: () => count === 0,
    undo: () => control.current?.undo(),
    clear: () => control.current?.clear(),
    lock: () => root.render(<Pad control={control} locked opts={options} />),
    setPenOnly: (on: boolean) => {
      options.penOnly = on;
      root.render(<Pad control={control} locked={false} opts={options} />);
    },
    destroy: () => root.unmount(),
  };
}

interface ReceiptProps {
  title: string;
  subtitle?: string;
  date?: string;
  lines: ReceiptLine[];
  footer?: string;
}

/* Results drawn again (a page repaints its finish panel, say after the star
   changes are saved) show the receipt already printed: the same title and
   lines on this page within a few minutes print only once. */
const printedAt = new Map<string, number>();
const REPRINT_AFTER = 5 * 60 * 1000;

export function receipt(host: HTMLElement, props: ReceiptProps) {
  const key = `${location.pathname}|${props.title}|${props.subtitle ?? ""}|${JSON.stringify(props.lines)}`;
  const seen = printedAt.get(key);
  const printed = (seen !== undefined && Date.now() - seen < REPRINT_AFTER) || !quizMotion();
  printedAt.set(key, seen && printed ? seen : Date.now());
  const wide = Math.min(420, Math.max(300, (host.parentElement?.clientWidth ?? 480) - 60));
  const root = mount(
    host,
    <ReceiptPrinter
      paperWidth={wide}
      printed={printed}
      printerWidth={wide + 80}
      againLabel="Print again"
      className="mx-auto"
      date={props.date ?? new Date().toLocaleString([], { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
      footer={props.footer}
      lines={props.lines}
      merchant={props.title}
      order={props.subtitle ?? ""}
      printLabel="Print results"
    />
  );
  return { destroy: () => root.unmount() };
}

interface ParticleProps {
  label: string;
  pendingLabel?: string;
  successLabel?: string;
  onClick: () => unknown;
  onSuccess?: () => void;
}

export function particle(host: HTMLElement, props: ParticleProps) {
  const root = mount(
    host,
    <ParticleButton onClick={props.onClick} onSuccess={props.onSuccess} pendingLabel={props.pendingLabel ?? "Saving"} successLabel={props.successLabel ?? "Saved"}>
      {props.label}
    </ParticleButton>
  );
  return { destroy: () => root.unmount() };
}

declare global {
  interface Window {
    KoreanUI?: {
      throwCard: typeof throwCard;
      signaturePad: typeof signaturePad;
      receipt: typeof receipt;
      particle: typeof particle;
    };
  }
}

export function setUpQuiz() {
  window.KoreanUI = { throwCard, signaturePad, receipt, particle };
}
