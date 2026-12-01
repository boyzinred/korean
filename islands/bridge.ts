import { useEffect, useState } from "react";

/* How a page's own script hands data to an island: it writes JSON into the
   host's data-ui attribute and fires "ui-data" on the host (see uiData() in
   the pages). The island reads it on mount and again on every event. The
   host keeps the page's own HTML, which is what shows without the bundle. */

export function readData<T>(host: HTMLElement): T | null {
  try {
    return host.dataset.ui ? (JSON.parse(host.dataset.ui) as T) : null;
  } catch {
    return null;
  }
}

export function useHostData<T>(host: HTMLElement): T | null {
  const [data, setData] = useState<T | null>(() => readData<T>(host));
  useEffect(() => {
    const on = () => setData(readData<T>(host));
    host.addEventListener("ui-data", on);
    on();
    return () => host.removeEventListener("ui-data", on);
  }, [host]);
  return data;
}

/* A sibling root just before `host`, which is hidden once the island is up
   (the page goes on writing into it, so its fallback stays current). */
export function siblingRoot(host: HTMLElement, className = "") {
  const root = document.createElement("div");
  if (className) root.className = className;
  host.insertAdjacentElement("beforebegin", root);
  host.classList.add("ui-replaced");
  return root;
}

export function remember(key: string, value?: string) {
  try {
    if (value === undefined) return localStorage.getItem(key) ?? undefined;
    localStorage.setItem(key, value);
  } catch {
    return undefined;
  }
  return undefined;
}
