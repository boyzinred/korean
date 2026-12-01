import ScrollIndex from "@/components/kokonutui/scroll-index";
import { mount } from "./mount";

/* Kokonut's Scroll Index in place of the scroll bar, on pages whose <main>
   carries data-ui-scroll-index="<heading selector>": a tick per heading on
   a rail at the right edge, to hover, click or drag through the page. Wide
   screens only; the native scroll bar is hidden while it is there, and so
   are the page's own ↑ ↓ section buttons. */
export function mountScrollRail() {
  const main = document.querySelector<HTMLElement>("main[data-ui-scroll-index]");
  if (!main) return;
  const wide = window.matchMedia("(min-width: 1100px)");
  const host = document.createElement("div");
  host.className = "ui-scroll-rail";
  document.body.appendChild(host);
  const sync = () => document.documentElement.classList.toggle("ui-has-scroll-rail", wide.matches);
  sync();
  wide.addEventListener("change", sync);
  mount(host, <ScrollIndex contentRoot={main} selector={main.dataset.uiScrollIndex || "h2"} />);
}
