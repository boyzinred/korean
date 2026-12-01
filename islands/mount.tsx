import { StrictMode, type ReactNode } from "react";
import { createRoot } from "react-dom/client";

/* Renders an island into `host`, marked so the islands' own base styles
   (islands/index.css) apply inside it and nowhere else. */
export function mount(host: Element, node: ReactNode) {
  host.classList.add("ui-root");
  const root = createRoot(host);
  root.render(<StrictMode>{node}</StrictMode>);
  return root;
}

/* Runs `fn` once the page is parsed. */
export function ready(fn: () => void) {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", fn, { once: true });
  } else {
    fn();
  }
}
