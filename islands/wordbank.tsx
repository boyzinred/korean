import { useMemo } from "react";
import CarouselCards, { type RailItem } from "@/components/kokonutui/carousel-cards";
import SmoothTab from "@/components/kokonutui/smooth-tab";
import { remember, useHostData } from "./bridge";
import { mount } from "./mount";

/* A Complete Guide word bank (#wordbankGroups, data from the page's
   handOff()): a Swipe Tab per workbook, and in each a Momentum Rail of that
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
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-zinc-100 p-4 dark:bg-zinc-800">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-3 -bottom-6 font-semibold text-[96px] text-zinc-200 leading-none tracking-tighter dark:text-zinc-700"
      >
        {group.num || group.ko.slice(0, 2)}
      </span>
      <span className="relative font-medium text-xs text-zinc-500 dark:text-zinc-400">{group.num ? `유형 ${group.num}` : group.en}</span>
      <span className="relative line-clamp-2 font-semibold text-xl text-zinc-900 leading-tight tracking-tight dark:text-zinc-50" lang="ko">
        {group.ko}
      </span>
      <span aria-hidden="true" className="relative h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
        <span className="block h-full rounded-full bg-fill" style={{ width: `${Math.round(share * 100)}%` }} />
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
  };
  const selectedBook = data.groups.find((g) => g.id === data.selected)?.book ?? data.books[0].id;

  const items = data.books.map((book) => {
    const groups = byBook.get(book.id) ?? [];
    const at = Math.max(0, groups.findIndex((g) => g.id === data.selected));
    const rail: RailItem[] = groups.map((group) => ({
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
        <CarouselCards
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
  if (!host || !host.closest("#wordbank")) return;
  const root = document.createElement("div");
  root.className = "ui-wordbank";
  host.insertAdjacentElement("beforebegin", root);
  host.classList.add("ui-single");
  mount(root, <WordBank host={host} />);
  /* The page drew before the island was up: show its one section now. */
  host.dispatchEvent(new CustomEvent("ui-select", { detail: "" }));
}
