import ScrollIndex from "@/components/kokonutui/scroll-index";
import { mount } from "./mount";

/* Kokonut's Scroll Index in place of the scroll bar, on every page: a tick
   per heading on a rail at the right edge, to hover, click or drag through
   the page. <main data-ui-scroll-index="<selector>"> picks the headings
   (h2 by default, h2 and h3 on a page with a single h2). The page's own floating ↑ ↓ / "top" buttons are gone
   (shared-vocab/site-design.css); the native scroll bar is hidden while the
   rail is there, which is on screens wide enough for it and on pages with at
   least two headings to mark. */
const WIDE = "(min-width: 760px)";

export function mountScrollRail() {
  const main = document.querySelector<HTMLElement>("main.page-main, main");
  if (!main || main.matches(".manage-card, .settings-card")) return;
  /* The page's sections: its h2s, or its h3s too where it has only one h2. */
  const selector = main.dataset.uiScrollIndex || (main.querySelectorAll("h2").length >= 2 ? "h2" : "h2, h3");
  const wide = window.matchMedia(WIDE);
  const host = document.createElement("div");
  host.className = "ui-scroll-rail";
  document.body.appendChild(host);
  const marks = () => Array.from(main.querySelectorAll<HTMLElement>(selector)).filter((el) => el.getClientRects().length > 0).length;
  const sync = () => document.documentElement.classList.toggle("ui-has-scroll-rail", wide.matches && marks() >= 2);
  sync();
  wide.addEventListener("change", sync);
  /* Headings come and go as the page draws (Today's Tasks, a quiz). */
  let frame = 0;
  new MutationObserver(() => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(sync);
  }).observe(main, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "hidden", "open"] });
  mount(host, <ScrollIndex contentRoot={main} selector={selector} />);
}
