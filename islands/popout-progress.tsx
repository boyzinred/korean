import { useEffect, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import LiquidSlider from "@/components/kokonutui/liquid-slider";

/* While a quiz is popped out (shared-vocab/quiz-popout.js puts .is-popout on
   its card), its progress bar becomes Kokonut's Liquid Slider, read-only: a
   small glass that fills as the quiz goes on, beside the question. The bar
   stays in the card, hidden, and the glass follows the width the page's
   script gives it. */

function percentOf(bar: HTMLElement) {
  /* The fill's width is what every page keeps up to date; aria-valuenow
     only some do. */
  const fill = bar.firstElementChild as HTMLElement | null;
  const inline = fill?.style.width ?? "";
  if (inline.endsWith("%")) return Math.max(0, Math.min(100, parseFloat(inline) || 0));
  const aria = bar.getAttribute("aria-valuenow");
  if (aria !== null && aria !== "") {
    const max = Number(bar.getAttribute("aria-valuemax") || 100) || 100;
    return Math.max(0, Math.min(100, (Number(aria) / max) * 100));
  }
  if (!fill) return 0;
  const total = bar.clientWidth || 1;
  return Math.max(0, Math.min(100, (fill.getBoundingClientRect().width / total) * 100));
}

function Glass({ bar }: { bar: HTMLElement }) {
  const [value, setValue] = useState(() => percentOf(bar));
  const [small, setSmall] = useState(() => window.innerWidth < 1000);
  useEffect(() => {
    const read = () => setValue(percentOf(bar));
    const observer = new MutationObserver(read);
    observer.observe(bar, { attributes: true, subtree: true, attributeFilter: ["style", "aria-valuenow"] });
    const size = () => setSmall(window.innerWidth < 1000);
    window.addEventListener("resize", size);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", size);
    };
  }, [bar]);
  return (
    <div className="ui-popout-glass" title={`${Math.round(value)}% done`}>
      <LiquidSlider
        className="rounded-none border-0 bg-transparent"
        formatValue={(v) => String(Math.round(v))}
        hideReadout
        label="Quiz progress"
        max={100}
        min={0}
        readOnly
        scale={small ? 0.17 : 0.5}
        step={1}
        unit="%"
        value={value}
      />
      <span className="ui-popout-glass-label">{Math.round(value)}%</span>
    </div>
  );
}

const mounted = new Map<HTMLElement, { root: Root; host: HTMLElement; bar: HTMLElement }>();

function sync() {
  document.querySelectorAll<HTMLElement>(".is-popout").forEach((card) => {
    if (mounted.has(card)) return;
    const bar = card.querySelector<HTMLElement>(".progress");
    if (!bar) return;
    const host = document.createElement("div");
    host.className = "ui-root ui-popout-progress";
    bar.insertAdjacentElement("afterend", host);
    bar.classList.add("ui-popout-hidden");
    const root = createRoot(host);
    root.render(<Glass bar={bar} />);
    mounted.set(card, { root, host, bar });
  });
  mounted.forEach((entry, card) => {
    if (card.classList.contains("is-popout") && document.contains(card)) return;
    entry.root.unmount();
    entry.host.remove();
    entry.bar.classList.remove("ui-popout-hidden");
    mounted.delete(card);
  });
}

export function watchPopouts() {
  new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ["class"], subtree: true });
  sync();
}
