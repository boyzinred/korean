import SmoothTab from "@/components/kokonutui/smooth-tab";
import { mount } from "./mount";

/* A [data-ui-tabs] block's [data-tab] sections become Kokonut's Swipe Tabs:
   one tab each, named by data-tab-title. The sections themselves are moved
   into the panels, not copied, so the page's own script goes on drawing
   into them by id. The tab last open is remembered on this browser. */


function remember(key: string, value?: string) {
  try {
    if (value === undefined) return localStorage.getItem(key) || undefined;
    localStorage.setItem(key, value);
  } catch {
    return undefined;
  }
  return undefined;
}

export function mountTabs(host: HTMLElement) {
  const sections = Array.from(host.querySelectorAll<HTMLElement>(":scope > [data-tab]"));
  if (sections.length < 2) return;
  const key = `korean.tabs.${host.dataset.uiTabs || "tabs"}`;
  const saved = remember(key);
  const items = sections.map((section) => ({
    id: section.dataset.tab || "",
    title: section.dataset.tabTitle || section.dataset.tab || "",
    content: (
      <div
        className="ui-page-content"
        ref={(el) => {
          if (el && section.parentElement !== el) el.appendChild(section);
        }}
      />
    ),
  }));
  const root = document.createElement("div");
  host.insertAdjacentElement("beforebegin", root);
  host.classList.add("ui-tabs-ready");
  root.classList.add("ui-tabs-ready");
  mount(
    root,
    <SmoothTab
      className="max-w-none"
      defaultTabId={items.some((item) => item.id === saved) ? saved : items[0].id}
      items={items}
      label={host.dataset.uiTabsLabel || "Sections"}
      onChange={(id) => remember(key, id)}
      panelClassName="border-0 bg-transparent rounded-none"
      panelInnerClassName="pl-8 pr-1 pt-3 pb-1"
    />
  );
  host.hidden = true;
}
