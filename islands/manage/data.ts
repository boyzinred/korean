/* The banks you can edit on manage-entries.html, loaded the way the review
   loads them (review-banks.js: each page's marked review-bank block, run on
   its own) but before your changes are laid over them, so the page can show
   each entry as the book has it and as you changed it. The grammar bank has
   no block; its bundles come from the page's DATA. */

export type Entry = Record<string, unknown> & { id: string };

export interface Group {
  id: string;
  label: string;
}

export interface Bank {
  id: string;
  title: string;
  href: string;
  spec: BankSpec;
  /** The entries as the bank has them, in its order. */
  base: Entry[];
  /** Each base entry's group. */
  groupOf: Map<string, string>;
  groups: Group[];
}

export interface Row {
  id: string;
  entry: Entry;
  /** What you changed: none, edited, added or removed. */
  state: "base" | "edited" | "added" | "removed";
  group: string;
  title: string;
  sub: string;
}

const GRAMMAR = {
  id: "topik-i-guide-grammar",
  title: "Complete Guide to the TOPIK I · Grammar",
  href: "topik-i-complete-guide-grammar.html",
  private: true,
};

export function getField(entry: Record<string, unknown>, key: string): string {
  const [name, index] = key.split(".");
  const value = entry[name];
  if (index !== undefined) return Array.isArray(value) ? String(value[Number(index)] ?? "") : "";
  return Array.isArray(value) ? value.join("\n") : String(value ?? "");
}

function setField(entry: Record<string, unknown>, field: BankField, value: string) {
  const [name, index] = field.key.split(".");
  if (index !== undefined) {
    const list = Array.isArray(entry[name]) ? [...(entry[name] as unknown[])] : [];
    list[Number(index)] = value;
    entry[name] = list;
  } else if (field.lines) {
    entry[name] = value.split("\n").map((line) => line.trim()).filter(Boolean);
  } else entry[name] = value;
}

/* The banks this browser may edit: every bank with an edit spec, private
   ones only where the private pages show. */
export function editableBanks() {
  const edits = window.KoreanBankEdits;
  const listed = window.ReviewBanks?.ALL ?? [];
  if (!edits) return [];
  const privateOk = window.KoreanCloud?.privateAccess() ?? false;
  const out: { id: string; title: string; href: string; config?: BankConfig }[] = [];
  listed.forEach((config) => {
    if (!edits.SPECS[config.id] || config.hidden) return;
    if (config.private && !privateOk) return;
    out.push({ id: config.id, title: config.title, href: config.href, config });
  });
  if (edits.SPECS[GRAMMAR.id] && privateOk) out.push({ id: GRAMMAR.id, title: GRAMMAR.title, href: GRAMMAR.href });
  return out;
}

/* The page's own `window`, minus the bank edits, so the block yields the
   bank as it is. */
const bare = new Proxy(window, {
  get(target, key) {
    if (key === "KoreanBankEdits") return undefined;
    const value = Reflect.get(target, key);
    return typeof value === "function" && /^[a-z]/.test(String(key)) ? value.bind(target) : value;
  },
});

async function loadScript(src: string) {
  if (document.querySelector(`script[data-bank-script="${src}"]`)) return;
  await new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `./${src}`;
    script.dataset.bankScript = src;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`could not load ${src}`));
    document.head.appendChild(script);
  });
}

export async function loadBank(id: string): Promise<Bank> {
  const listed = editableBanks().find((bank) => bank.id === id);
  if (!listed) throw new Error("That bank can't be edited here.");
  const spec = window.KoreanBankEdits!.SPECS[id];
  const response = await fetch(`./${listed.href}`, { cache: "no-cache" });
  if (!response.ok) throw new Error(`${listed.href}: ${response.status}`);
  const html = await response.text();

  if (!listed.config) {
    /* The grammar page: its DATA, bundles filed by book and unit. */
    const match = html.match(/const DATA = (\{.*\});\n/);
    if (!match) throw new Error("The grammar page's data wasn't found.");
    const data = JSON.parse(match[1]) as { books: { id: string; en: string; units: { n: number; en: string }[]; bundles: Entry[] }[] };
    const base: Entry[] = [];
    const groupOf = new Map<string, string>();
    const groups: Group[] = [];
    data.books.forEach((book) => {
      book.units.forEach((unit) => groups.push({ id: `${book.id}-${unit.n}`, label: `${book.en} · ${unit.n}. ${unit.en}` }));
      book.bundles.forEach((bundle) => {
        base.push(bundle);
        groupOf.set(bundle.id, `${book.id}-${bundle.unit}`);
      });
    });
    return { id, title: listed.title, href: listed.href, spec, base, groupOf, groups: groups.filter((g) => [...groupOf.values()].includes(g.id)) };
  }

  const config = listed.config;
  for (const src of config.scripts ?? []) await loadScript(src);
  const code = window.ReviewBanks!.extract(html);
  if (!code.trim()) throw new Error(`${listed.href} has no review-bank block`);
  const run = new Function("window", `"use strict";\n${code}\nreturn ${config.exports};`);
  const shaped = config.shape(run(bare));
  const base: Entry[] = [];
  const seen = new Set<string>();
  shaped.words.forEach((word) => {
    const entry = word as Entry;
    if (!entry.id || seen.has(entry.id)) return;
    seen.add(entry.id);
    base.push(entry);
  });
  const mode = shaped.modes[0];
  const groupOf = new Map<string, string>();
  const groups: Group[] = [];
  (mode?.groups ?? []).forEach((group) => {
    groups.push({ id: group.id, label: group.label });
    group.words.forEach((word) => {
      const wid = (word as Entry).id;
      if (!groupOf.has(wid)) groupOf.set(wid, group.id);
    });
  });
  return { id, title: listed.title, href: listed.href, spec, base, groupOf, groups };
}

/* The bank as you have it: each entry with your change laid over it,
   removed ones kept (marked) so they can be brought back, and added ones
   filed after the entry they were added beside. */
export function rowsOf(bank: Bank, edits: Record<string, BankChange>): Row[] {
  const spec = bank.spec;
  const titleKey = spec.title || "ko";
  const subKey = spec.sub || "en";
  const make = (entry: Entry, state: Row["state"], group: string): Row => ({
    id: entry.id,
    entry,
    state,
    group,
    title: getField(entry, titleKey),
    sub: getField(entry, subKey),
  });
  const rows: Row[] = bank.base.map((original) => {
    const change = edits[original.id];
    const group = bank.groupOf.get(original.id) ?? "";
    if (change?.op === "remove") return make(original, "removed", group);
    if (change?.op === "edit") {
      const entry = structuredClone(original) as Entry;
      spec.fields.forEach((field) => {
        if (field.key in change.data) setField(entry, field, change.data[field.key]);
      });
      return make(entry, "edited", group);
    }
    return make(original, "base", group);
  });
  Object.entries(edits)
    .filter(([, change]) => change.op === "add")
    .sort(([, a], [, b]) => String(a.at).localeCompare(String(b.at)))
    .forEach(([id, change]) => {
      if (change.op !== "add") return;
      const entry: Entry = { id };
      spec.fields.forEach((field) => setField(entry, field, change.data[field.key] ?? ""));
      let at = rows.findIndex((row) => row.id === change.after);
      const group = at >= 0 ? rows[at].group : (rows.at(-1)?.group ?? "");
      if (at < 0) at = rows.length - 1;
      while (at + 1 < rows.length && rows[at + 1].state === "added" && (edits[rows[at + 1].id] as { after?: string })?.after === change.after) at += 1;
      rows.splice(at + 1, 0, make(entry, "added", group));
    });
  return rows;
}

export function readEdits(bank: string): Record<string, BankChange> {
  return window.KoreanBankEdits?.read(bank) ?? {};
}

export function writeEdits(bank: string, edits: Record<string, BankChange>) {
  const api = window.KoreanBankEdits as unknown as { write(bank: string, edits: Record<string, BankChange>): boolean };
  if (!api.write(bank, edits)) throw new Error("Couldn't save on this browser.");
}

export function newId(): string {
  return (window.KoreanBankEdits as unknown as { newId(): string }).newId();
}
