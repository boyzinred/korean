import { useEffect, useMemo, useState } from "react";
import SectionRail, { type SectionRailItem } from "@/components/section-rail";
import SmoothTab from "@/components/kokonutui/smooth-tab";
import { remember, useHostData } from "./bridge";
import { mount } from "./mount";

/* A Complete Guide word bank (#wordbankGroups, data from the page's
   handOff()): a Swipe Tab per workbook, and in each a SectionRail of that
   workbook's sections (its units, or its parts of speech). Picking a card
   tells the page which one section to show ("ui-select"); switching tab
   shows the section last picked in that workbook. */

interface Book {
  id: string;
  title: string;
  sub: string;
}
interface Group {
  id: string;
  book: string;
  num: string;
  ko: string;
  en: string;
  count: number;
  mastered: number;
}
interface BankData {
  mode: string;
  selected: string;
  books: Book[];
  groups: Group[];
}

function Art({ group }: { group: Group }) {
  const share = group.count ? group.mastered / group.count : 0;
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-muted p-4">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-3 -bottom-6 font-semibold text-[96px] text-foreground/10 leading-none tracking-tighter"
      >
        {group.num || group.ko.slice(0, 2)}
      </span>
      <span className="relative font-medium text-xs text-muted-foreground">{group.num ? `유형 ${group.num}` : group.en}</span>
      <span className="relative line-clamp-2 font-semibold text-xl text-foreground leading-tight tracking-tight" lang="ko">
        {group.ko}
      </span>
      <span aria-hidden="true" className="relative h-1.5 overflow-hidden rounded-full bg-foreground/10">
        <span className="d-block h-full rounded-full bg-fill" style={{ width: `${Math.round(share * 100)}%` }} />
      </span>
    </div>
  );
}

function WordBank({ host }: { host: HTMLElement }) {
  const data = useHostData<BankData>(host);
  const select = (id: string) => host.dispatchEvent(new CustomEvent("ui-select", { detail: id }));
  const byBook = useMemo(() => {
    const map = new Map<string, Group[]>();
    for (const group of data?.groups ?? []) {
      const list = map.get(group.book) ?? [];
      list.push(group);
      map.set(group.book, list);
    }
    return map;
  }, [data?.groups]);
  if (!data || !data.books.length) return null;
  const memoryKey = `korean.topikIGuideWordBankPick:${data.mode}`;
  const picks: Record<string, string> = (() => {
    try {
      return JSON.parse(remember(memoryKey) || "{}") || {};
    } catch {
      return {};
    }
  })();
  const pick = (group: Group) => {
    picks[group.book] = group.id;
    remember(memoryKey, JSON.stringify(picks));
    select(group.id);
    goToSection(host);
  };
  const selectedBook = data.groups.find((g) => g.id === data.selected)?.book ?? data.books[0].id;

  const items = data.books.map((book) => {
    const groups = byBook.get(book.id) ?? [];
    const at = Math.max(0, groups.findIndex((g) => g.id === data.selected));
    const rail: SectionRailItem[] = groups.map((group) => ({
      id: group.id,
      title: group.ko,
      location: group.en || book.sub,
      art: <Art group={group} />,
      meta: `${group.count} words · ${group.mastered} at ★★★`,
      selected: group.id === data.selected,
    }));
    return {
      id: book.id,
      title: book.title,
      content: (
        <SectionRail
          className="py-0"
          eyebrow={book.sub}
          initialIndex={at}
          items={rail}
          key={`${data.mode}-${book.id}`}
          onSelect={(item) => {
            const group = groups.find((g) => g.id === item.id);
            if (group) pick(group);
          }}
          title={data.mode === "pos" ? "Parts of speech" : "Units"}
        />
      ),
    };
  });

  return (
    <SmoothTab
      className="max-w-none"
      defaultTabId={selectedBook}
      items={items}
      key={data.mode}
      label="Workbooks"
      onChange={(id) => {
        const groups = byBook.get(id) ?? [];
        const target = groups.find((g) => g.id === picks[id]) ?? groups[0];
        if (target && target.id !== data.selected) select(target.id);
      }}
      panelClassName="border-0 bg-transparent rounded-none"
      panelInnerClassName="px-0 pt-1 pb-0"
    />
  );
}

export function mountWordBank() {
  const host = document.getElementById("wordbankGroups");
  /* Only the TOPIK I Complete Guide hands its bank over (data-ui); the
     rest go through mountGenericBanks. */
  if (!host || !host.closest("#wordbank") || host.dataset.ui === undefined) return;
  const root = document.createElement("div");
  root.className = "ui-wordbank";
  host.insertAdjacentElement("beforebegin", root);
  host.classList.add("ui-single");
  host.parentElement?.classList.add("ui-bank-scope");
  host.dataset.uiBank = "1";
  mount(root, <WordBank host={host} />);
  /* The page drew before the island was up: show its one section now. */
  host.dispatchEvent(new CustomEvent("ui-select", { detail: "" }));
}

/* ---- every other bank ------------------------------------------------------
   The other pages' banks (#…Groups holding .vocab-category sections) get the
   same view without their scripts handing anything over: the sections are
   read off the page. Sections filed under an outline (GuideOutline) get a
   tab per innermost heading; the rest share one rail. Opening the picked
   section is what makes the page fill its rows (its "toggle" listener). */

interface Found {
  id: string;
  tab: string;
  title: string;
  sub: string;
  count: string;
}

function readSections(host: HTMLElement): Found[] {
  return Array.from(host.querySelectorAll<HTMLDetailsElement>(".vocab-category")).map((section, i) => {
    const summary = section.querySelector(":scope > summary");
    const countEl = summary?.querySelector(".vocab-category-count");
    const count = countEl?.textContent?.trim() ?? "";
    const full = (summary?.textContent ?? "").replace(count, "").trim();
    const [title, ...rest] = full.split(" · ");
    const node = section.closest(".outline-node");
    const head = node?.querySelector(":scope > .outline-head");
    const parentTag = node?.parentElement?.closest(".outline-node")?.querySelector(":scope > .outline-head .outline-tag, :scope > .outline-head");
    const tab = head ? `${(parentTag?.textContent ?? "").trim().split(/\s+/).slice(0, 2).join(" ")} · ${(head.querySelector(".outline-tag")?.textContent ?? head.childNodes[head.childNodes.length - 1]?.textContent ?? head.textContent ?? "").trim()}`.replace(/^ · /, "") : "";
    if (!section.dataset.sectionId) section.dataset.sectionId = `section-${i}`;
    return { id: section.dataset.sectionId, tab, title: title || full, sub: rest.join(" · "), count };
  });
}

function useSections(host: HTMLElement) {
  const [list, setList] = useState(() => readSections(host));
  useEffect(() => {
    let frame = 0;
    const watch = new MutationObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setList(readSections(host)));
    });
    watch.observe(host, { childList: true, subtree: true });
    return () => watch.disconnect();
  }, [host]);
  return list;
}

/* Takes the reader to the picked section once the page has drawn it, the
   way a link to it would. */
function goToSection(host: HTMLElement, id?: string) {
  const jump = () => {
    const section =
      (id ? host.querySelector<HTMLElement>(`.vocab-category[data-section-id="${CSS.escape(id)}"]`) : null) ??
      host.querySelector<HTMLElement>(".vocab-category.is-selected");
    /* At once, not smoothly: a click on a card lands on its section. */
    section?.scrollIntoView({ behavior: "auto", block: "start" });
  };
  jump();
  /* The page may draw the section a frame later (the guide's banks). */
  requestAnimationFrame(jump);
}

/* Shows the picked section, collapsed on first load and opened when a
   card in the rail is clicked; after that its own summary folds and
   unfolds it. */
function showOnly(host: HTMLElement, id: string, open: boolean) {
  host.querySelectorAll<HTMLDetailsElement>(".vocab-category").forEach((section) => {
    const on = section.dataset.sectionId === id;
    section.classList.toggle("is-selected", on);
    if (on) {
      if (open) {
        section.dataset.uiShown = "1";
        section.open = true;
      } else if (section.dataset.uiShown !== "1") {
        section.dataset.uiShown = "1";
        section.open = false;
      }
    } else {
      delete section.dataset.uiShown;
    }
  });
}

function GenericBank({ host }: { host: HTMLElement }) {
  const sections = useSections(host);
  const key = `korean.bankPick:${location.pathname}:${host.id}`;
  const [picked, setPicked] = useState(() => remember(key) ?? "");
  const current = sections.some((s) => s.id === picked) ? picked : (sections[0]?.id ?? "");
  useEffect(() => {
    if (current) showOnly(host, current, false);
  });
  if (!sections.length) return null;
  const pick = (id: string) => {
    remember(key, id);
    setPicked(id);
    showOnly(host, id, true);
    goToSection(host, id);
  };
  const tabs = [...new Set(sections.map((s) => s.tab))];
  const railFor = (list: Found[], name: string) => (
    <SectionRail
      className="py-0"
      eyebrow={name}
      initialIndex={Math.max(0, list.findIndex((s) => s.id === current))}
      items={list.map((s) => ({
        id: s.id,
        title: s.title,
        /* The word count, once, under the title; a subtitle after it.
           meta is always set, or the card falls back to its price line. */
        location: s.count,
        meta: s.sub,
        art: (
          <div className="relative flex h-full w-full flex-col justify-end overflow-hidden bg-muted p-4">
            <span className="relative line-clamp-3 font-semibold text-xl text-foreground leading-tight tracking-tight" lang="ko">
              {s.title}
            </span>
          </div>
        ),
        selected: s.id === current,
      }))}
      key={`${name}-${list.length}-${list[0]?.id ?? ""}`}
      onSelect={(item) => pick(item.id)}
      title="Sections"
    />
  );
  if (tabs.length < 2) return railFor(sections, `${sections.length} ${sections.length === 1 ? "section" : "sections"}`);
  const currentTab = sections.find((s) => s.id === current)?.tab ?? tabs[0];
  return (
    <SmoothTab
      className="max-w-none"
      defaultTabId={currentTab}
      items={tabs.map((tab) => ({ id: tab, title: tab, content: railFor(sections.filter((s) => s.tab === tab), tab) }))}
      label="Groups"
      onChange={(tab) => {
        const first = sections.find((s) => s.tab === tab);
        if (first && sections.find((s) => s.id === current)?.tab !== tab) pick(first.id);
      }}
      panelClassName="border-0 bg-transparent rounded-none"
      panelInnerClassName="px-0 pt-1 pb-0"
    />
  );
}

export function mountGenericBanks() {
  document.querySelectorAll<HTMLElement>('main [id$="Groups"]').forEach((host) => {
    if (host.dataset.ui !== undefined || host.dataset.uiBank || host.classList.contains("ui-single")) return;
    host.dataset.uiBank = "1";
    const root = document.createElement("div");
    root.className = "ui-wordbank";
    host.insertAdjacentElement("beforebegin", root);
    host.classList.add("ui-single");
    host.parentElement?.classList.add("ui-bank-scope");
    mount(root, <GenericBank host={host} />);
  });
}
