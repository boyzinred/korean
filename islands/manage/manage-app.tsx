import { ExternalLink, FilePlus2, Pencil, Plus, RotateCcw, Search, Trash2, Undo2 } from "lucide-react";
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import ActionSearchBar, { type CommandItem } from "@/components/kokonutui/action-search-bar";
import HoldButton from "@/components/kokonutui/hold-button";
import Loader from "@/components/kokonutui/loader";
import { Toaster, usePromiseToast } from "@/components/kokonutui/promise-toast";
import UndoButton from "@/components/kokonutui/undo-button";
import { Drawer, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { cn } from "@/lib/utils";
import { moveFocus, Popover } from "../popover";
import { type Bank, editableBanks, getField, loadBank, newId, readEdits, type Row, rowsOf, writeEdits } from "./data";

/* manage-entries.html: every change you make to a word or grammar bank —
   add, edit, remove, undo — in one place, for the signed-in learner. The
   changes are stored exactly as the bank pages read them
   (shared-vocab/bank-edits.js) and sync like the stars. */

type Filter = "all" | "changed" | "added" | "removed";
const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "changed", label: "Edited" },
  { id: "added", label: "Added" },
  { id: "removed", label: "Removed" },
];
const BANK_KEY = "korean.manageEntries.bank";

const STATE_LABEL: Record<Row["state"], string> = { base: "", edited: "Edited", added: "Added", removed: "Removed" };

function stamp() {
  return new Date().toISOString();
}

/* ---- a small dropdown (Kokonut has none) -------------------------------- */
function Dropdown({ value, options, onChange, label }: { value: string; options: { id: string; label: string; count?: number }[]; onChange: (id: string) => void; label: string }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const current = options.find((o) => o.id === value) ?? options[0];
  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => list.current?.querySelector<HTMLElement>("[aria-selected=true]")?.focus());
    return () => cancelAnimationFrame(frame);
  }, [open]);
  return (
    <>
      <button
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={label}
        className="flex h-10 min-w-0 max-w-full items-center gap-2 rounded-xl border border-border bg-background px-3 text-left text-sm outline-none transition-colors hover:border-input focus-visible:ring-2 focus-visible:ring-ring"
        onClick={() => setOpen((o) => !o)}
        ref={trigger}
        type="button"
      >
        <span className="min-w-0 flex-1 truncate">{current?.label}</span>
        <span aria-hidden="true" className="text-muted-foreground">▾</span>
      </button>
      <Popover anchor={trigger.current} label={label} onClose={() => { setOpen(false); trigger.current?.focus(); }} open={open} width={320}>
        <div onKeyDown={(event) => { if (moveFocus(list.current, event.key)) event.preventDefault(); }} ref={list} role="listbox">
          {options.map((option) => (
            <div
              aria-selected={option.id === value}
              className="flex cursor-default items-center gap-2 rounded-[10px] px-2.5 py-2 text-sm outline-none hover:bg-muted focus:bg-muted aria-selected:font-semibold"
              data-option=""
              key={option.id}
              onClick={() => { onChange(option.id); setOpen(false); trigger.current?.focus(); }}
              onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onChange(option.id); setOpen(false); trigger.current?.focus(); } }}
              role="option"
              tabIndex={-1}
            >
              <span className="min-w-0 flex-1 truncate">{option.label}</span>
              {option.count !== undefined ? <span className="text-xs text-muted-foreground tabular-nums">{option.count}</span> : null}
            </div>
          ))}
        </div>
      </Popover>
    </>
  );
}

/* ---- the editor ------------------------------------------------------------ */
interface Editing {
  row: Row | null;
  /** For a new entry: the entry it is filed after. */
  after: string | null;
  group: string;
}

function EntryDrawer({ bank, editing, onClose, onSave, onRemove }: {
  bank: Bank;
  editing: Editing | null;
  onClose: () => void;
  onSave: (data: Record<string, string>) => void;
  onRemove: () => void;
}) {
  const spec = bank.spec;
  const [values, setValues] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [desktop, setDesktop] = useState(() => window.matchMedia("(min-width: 760px)").matches);
  useEffect(() => {
    const query = window.matchMedia("(min-width: 760px)");
    const on = () => setDesktop(query.matches);
    query.addEventListener("change", on);
    return () => query.removeEventListener("change", on);
  }, []);
  useEffect(() => {
    if (!editing) return;
    const next: Record<string, string> = {};
    spec.fields.forEach((field) => { next[field.key] = editing.row ? getField(editing.row.entry, field.key) : ""; });
    setValues(next);
    setError("");
  }, [editing, spec]);

  const adding = Boolean(editing && !editing.row);
  const groupLabel = bank.groups.find((g) => g.id === editing?.group)?.label ?? "";
  const submit = () => {
    const data: Record<string, string> = {};
    spec.fields.forEach((field) => { data[field.key] = (values[field.key] ?? "").trim(); });
    const missing = spec.fields.find((field) => field.required && !data[field.key]);
    if (missing) { setError(`${missing.label} can't be empty.`); return; }
    onSave(data);
  };

  return (
    <Drawer direction={desktop ? "right" : "bottom"} onOpenChange={(open) => { if (!open) onClose(); }} open={Boolean(editing)}>
      <DrawerContent className={cn("ui-portal bg-background text-foreground", desktop ? "data-[vaul-drawer-direction=right]:w-[min(480px,100vw)] data-[vaul-drawer-direction=right]:sm:max-w-[480px]" : "max-h-[92dvh]")} style={{ fontFamily: "var(--font, inherit)" }}>
        <form className="flex min-h-0 flex-1 flex-col" onSubmit={(event) => { event.preventDefault(); submit(); }}>
          <DrawerHeader>
            <DrawerTitle className="text-lg">{adding ? `Add a ${spec.noun}` : `Edit ${editing?.row?.title ?? ""}`}</DrawerTitle>
            <DrawerDescription>
              {adding
                ? `Filed in ${groupLabel || "the same group"}, and asked in quizzes and reviews over this bank.`
                : editing?.row?.state === "added"
                  ? "You added this one. Changes show on its page, in the review and in Today's Tasks."
                  : "Your change shows on its page, in the review and in Today's Tasks. Its stars stay with it."}
            </DrawerDescription>
          </DrawerHeader>
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 pb-2">
            {spec.fields.map((field) => {
              const common = {
                className: "w-full rounded-xl border border-input bg-muted/60 px-3 py-2.5 text-base text-foreground outline-none transition-colors focus:border-fill focus:bg-background",
                id: `field-${field.key}`,
                lang: field.lang,
                "data-answer-lang": field.lang,
                onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setValues((v) => ({ ...v, [field.key]: event.target.value })),
                spellCheck: false,
                value: values[field.key] ?? "",
                autoComplete: "off",
              };
              return (
                <label className="d-block space-y-1.5" htmlFor={`field-${field.key}`} key={field.key}>
                  <span className="flex items-baseline justify-between font-semibold text-sm">
                    {field.label}
                    {field.required ? <span className="font-normal text-muted-foreground text-xs">required</span> : null}
                  </span>
                  {field.long || field.lines ? <textarea {...common} rows={field.lines ? 4 : 3} /> : <input {...common} type="text" />}
                </label>
              );
            })}
            <p aria-live="polite" className="min-h-5 text-sm text-warn">{error}</p>
          </div>
          <DrawerFooter className="flex-row flex-wrap items-center justify-between gap-2 border-t border-border">
            {adding || !editing?.row || editing.row.state === "removed" ? <span /> : (
              <HoldButton completeLabel={editing.row.state === "added" ? "Deleted" : "Removed"} holdDuration={900} onHoldComplete={onRemove} variant="red">
                {editing.row.state === "added" ? "Hold to delete" : "Hold to remove"}
              </HoldButton>
            )}
            <span className="flex gap-2">
              <button className="h-10 rounded-lg border border-border px-4 font-medium text-sm hover:bg-muted" onClick={onClose} type="button">Cancel</button>
              <button className="h-10 rounded-lg bg-fill px-5 font-semibold text-on-fill text-sm hover:opacity-90" type="submit">{adding ? "Add" : "Save"}</button>
            </span>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  );
}

/* ---- signed out: changes made before editing needed a sign-in ---------------
   The bank pages used to edit in place, signed out too. Those changes still
   apply wherever the bank is read, so they are listed here to revert. */
function LeftoverChanges() {
  const read = () => editableBanks()
    .map((b) => ({ bank: b, edits: readEdits(b.id) }))
    .filter((entry) => Object.keys(entry.edits).length);
  const [list, setList] = useState(read);
  if (!list.length) return null;
  const revert = (bank: string, id: string) => {
    const next = { ...readEdits(bank) };
    delete next[id];
    writeEdits(bank, next);
    setList(read());
  };
  return (
    <section className="rounded-2xl border border-border p-4">
      <h2 className="m-0 font-bold text-lg">Changes on this browser</h2>
      <p className="m-0 mt-1 text-sm text-muted-foreground">Made before editing needed a sign-in. They still apply wherever the bank is quizzed; revert any you don't want.</p>
      {list.map(({ bank, edits }) => (
        <div className="mt-4" key={bank.id}>
          <h3 className="m-0 mb-2 font-semibold text-sm">{bank.title}</h3>
          <ul className="space-y-2">
            {Object.entries(edits).map(([id, change]) => {
              const what = change.op === "add" ? "Added" : change.op === "remove" ? "Removed" : "Edited";
              const title = change.op !== "remove" ? Object.values(change.data)[0] || id : id;
              return (
                <li className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted/50 px-3 py-2" key={id}>
                  <span className="min-w-0"><strong lang="ko">{title}</strong> <span className="text-muted-foreground text-sm">· {what}</span></span>
                  <UndoButton
                    doneLabel={change.op === "add" ? "Deleted" : "Reverted"}
                    duration={4000}
                    icon={change.op === "add" ? Trash2 : Undo2}
                    label={change.op === "add" ? "Delete" : change.op === "remove" ? "Bring back" : "Revert"}
                    onCommit={() => revert(bank.id, id)}
                  />
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </section>
  );
}

/* ---- the page -------------------------------------------------------------- */
export function ManageApp() {
  const signedIn = Boolean(window.KoreanCloud?.configured && window.KoreanCloud.hasSavedSession());
  const banks = useMemo(() => (signedIn ? editableBanks() : []), [signedIn]);
  const initialBank = (() => {
    const asked = new URLSearchParams(location.search).get("bank");
    let saved = "";
    try { saved = localStorage.getItem(BANK_KEY) || ""; } catch { saved = ""; }
    return banks.find((b) => b.id === asked)?.id ?? banks.find((b) => b.id === saved)?.id ?? banks[0]?.id ?? "";
  })();
  const [bankId, setBankId] = useState(initialBank);
  const [bank, setBank] = useState<Bank | null>(null);
  const [loadError, setLoadError] = useState("");
  const [edits, setEdits] = useState<Record<string, BankChange>>(() => (initialBank ? readEdits(initialBank) : {}));
  const [filter, setFilter] = useState<Filter>("all");
  const [group, setGroup] = useState("all");
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [editing, setEditing] = useState<Editing | null>(null);
  const [flash, setFlash] = useState("");
  const toaster = usePromiseToast();

  /* Each bank's change count, for the bank tabs. */
  const [counts, setCounts] = useState<Record<string, number>>({});
  const recount = useCallback(() => {
    const next: Record<string, number> = {};
    banks.forEach((b) => { next[b.id] = Object.keys(readEdits(b.id)).length; });
    setCounts(next);
  }, [banks]);
  useEffect(recount, [recount]);

  useEffect(() => {
    if (!bankId) return;
    let alive = true;
    setBank(null);
    setLoadError("");
    setEdits(readEdits(bankId));
    setGroup("all");
    try { localStorage.setItem(BANK_KEY, bankId); } catch { /* per-browser convenience only */ }
    const url = new URL(location.href);
    url.searchParams.set("bank", bankId);
    history.replaceState(null, "", url);
    loadBank(bankId).then((loaded) => { if (alive) setBank(loaded); }, (error: Error) => { if (alive) setLoadError(error.message); });
    return () => { alive = false; };
  }, [bankId]);

  /* Another tab, or the sync bringing another device's changes. */
  useEffect(() => {
    const again = () => { setEdits(readEdits(bankId)); recount(); };
    const onStorage = (event: StorageEvent) => { if (!event.key || event.key.startsWith(window.KoreanBankEdits?.PREFIX ?? "korean.bankEdits:")) again(); };
    const onSync = (event: Event) => { event.preventDefault(); again(); };
    window.addEventListener("storage", onStorage);
    window.addEventListener("korean-cloud-sync", onSync);
    return () => { window.removeEventListener("storage", onStorage); window.removeEventListener("korean-cloud-sync", onSync); };
  }, [bankId, recount]);

  const rows = useMemo(() => (bank ? rowsOf(bank, edits) : []), [bank, edits]);
  const stateCount = useMemo(() => {
    const c = { all: rows.length, changed: 0, added: 0, removed: 0 };
    rows.forEach((row) => { if (row.state === "edited") c.changed += 1; else if (row.state === "added") c.added += 1; else if (row.state === "removed") c.removed += 1; });
    return c;
  }, [rows]);
  const visible = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return rows.filter((row) => {
      if (filter === "changed" && row.state !== "edited") return false;
      if (filter === "added" && row.state !== "added") return false;
      if (filter === "removed" && row.state !== "removed") return false;
      if (group !== "all" && row.group !== group) return false;
      if (!q) return true;
      return bank!.spec.fields.some((field) => getField(row.entry, field.key).toLowerCase().includes(q));
    });
  }, [rows, filter, group, deferredQuery, bank]);
  const byGroup = useMemo(() => {
    const map = new Map<string, Row[]>();
    visible.forEach((row) => { const list = map.get(row.group) ?? []; list.push(row); map.set(row.group, list); });
    return (bank?.groups ?? []).filter((g) => map.has(g.id)).map((g) => ({ group: g, rows: map.get(g.id)! }));
  }, [visible, bank]);

  /* Every write goes through here: saved, toasted, undoable. `touched` is
     the entry the write is about: Undo puts back only that entry's change,
     so it never takes later changes to other entries with it. */
  const commit = useCallback((next: Record<string, BankChange>, touched: string, words: { loading: string; success: string; title: string }) => {
    const before = readEdits(bankId)[touched];
    const id = bankId;
    toaster.show(async () => {
      writeEdits(id, next);
      setEdits(readEdits(id));
      recount();
    }, {
      loading: words.loading,
      success: [words.success, words.title],
      error: (error) => ["Not saved", error instanceof Error ? error.message : String(error)],
      undo: {
        run: async () => {
          const now = { ...readEdits(id) };
          if (before) now[touched] = before;
          else delete now[touched];
          writeEdits(id, now);
          setEdits(readEdits(id));
          recount();
        },
        loading: "Undoing",
        success: ["Undone", words.title],
      },
    });
  }, [bankId, recount, toaster]);

  const save = (data: Record<string, string>) => {
    if (!editing || !bank) return;
    const next = { ...readEdits(bankId) };
    const at = stamp();
    const title = data[bank.spec.title || "ko"] || "";
    if (!editing.row) {
      const id = newId();
      next[id] = { op: "add", after: editing.after ?? bank.base.at(-1)?.id ?? "", data, at };
      commit(next, id, { loading: "Adding", success: "Added", title });
    } else if (editing.row.state === "added") {
      /* An added entry keeps its first `at`: adds are filed in that order,
         and one added after it must still find it already in place. */
      const held = next[editing.row.id] as { after: string; at: string };
      next[editing.row.id] = { op: "add", after: held.after, data, at: held.at || at };
      commit(next, editing.row.id, { loading: "Saving", success: "Saved", title });
    } else if (editing.row.state === "removed") {
      /* Removed entries come back only through Bring back. */
      setEditing(null);
      return;
    } else {
      const original = bank.base.find((e) => e.id === editing.row!.id)!;
      const same = bank.spec.fields.every((field) => getField(original, field.key) === data[field.key]);
      if (same) delete next[editing.row.id];
      else next[editing.row.id] = { op: "edit", data, at };
      commit(next, editing.row.id, { loading: "Saving", success: same ? "Back as the book has it" : "Saved", title });
    }
    setEditing(null);
  };

  const remove = (row: Row) => {
    const next = { ...readEdits(bankId) };
    if (row.state === "added") delete next[row.id];
    else next[row.id] = { op: "remove", at: stamp() };
    commit(next, row.id, { loading: "Removing", success: row.state === "added" ? "Deleted" : "Removed", title: row.title });
    setEditing(null);
  };

  const revert = (id: string, title: string) => {
    const next = { ...readEdits(bankId) };
    delete next[id];
    writeEdits(bankId, next);
    setEdits(readEdits(bankId));
    recount();
    setFlash(`${title} is back as the book has it.`);
  };

  /* ⌘K: jump to any entry in this bank, or to another bank. Removed entries
     are left out: they are brought back from the list, not edited. */
  const paletteItems = useMemo<CommandItem[]>(() => {
    const items: CommandItem[] = rows.filter((row) => row.state !== "removed").map((row) => ({
      id: `entry:${row.id}`,
      label: row.title || row.id,
      group: bank?.title ?? "Entries",
      keywords: [row.sub, ...(bank?.spec.fields.map((f) => getField(row.entry, f.key)) ?? [])].filter(Boolean),
      icon: <Pencil className="size-4" />,
    }));
    banks.filter((b) => b.id !== bankId).forEach((b) => items.push({ id: `bank:${b.id}`, label: b.title, group: "Other banks", icon: <ExternalLink className="size-4" /> }));
    return items;
  }, [rows, banks, bankId, bank]);

  if (!signedIn) {
    return (
      <div className="mx-auto max-w-xl space-y-6 py-12">
        <div className="space-y-4 text-center">
          <h2 className="m-0 font-bold text-2xl">Sign in to manage entries</h2>
          <p className="text-muted-foreground">Adding, editing and removing words is for the signed-in account, so the changes can follow you between devices.</p>
          <a className="inline-flex h-11 items-center rounded-lg bg-fill px-5 font-semibold text-on-fill no-underline" href="./login.html">Sign in</a>
        </div>
        <LeftoverChanges />
      </div>
    );
  }
  if (!banks.length) {
    return <p className="py-16 text-center text-muted-foreground">There are no banks to edit here.</p>;
  }

  const changes = Object.entries(edits);
  const titleOf = (id: string) => rows.find((r) => r.id === id)?.title ?? id;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="m-0 font-bold text-[.76rem] text-muted-foreground uppercase tracking-[.16em]">Your word banks</p>
          <h1 className="m-0 mt-1 font-extrabold text-3xl tracking-tight">Manage entries</h1>
          <p className="m-0 mt-2 max-w-xl text-muted-foreground">Add, fix or remove words. Your changes sit beside each bank, show everywhere it is quizzed, and sync like your stars.</p>
        </div>
        <ActionSearchBar
          className="w-full sm:w-80"
          defaultRecent={[]}
          items={paletteItems}
          label="Jump to an entry"
          onSelect={(item) => {
            if (item.id.startsWith("bank:")) { setBankId(item.id.slice(5)); return; }
            const row = rows.find((r) => `entry:${r.id}` === item.id);
            if (row) setEditing({ row, after: null, group: row.group });
          }}
          placeholder="Jump to a word…"
          shortcut
        />
      </div>

      {/* The banks */}
      <div aria-label="Banks" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="tablist">
        {banks.map((b) => {
          const selected = b.id === bankId;
          return (
            <button
              aria-selected={selected}
              className={cn(
                "flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 font-semibold text-sm transition-colors",
                selected ? "border-ink bg-ink text-background" : "border-border bg-background hover:border-input hover:bg-muted"
              )}
              key={b.id}
              onClick={() => setBankId(b.id)}
              role="tab"
              type="button"
            >
              {b.title}
              {counts[b.id] ? <span className={cn("rounded-full px-1.5 text-xs tabular-nums", selected ? "bg-background/20" : "bg-muted")}>{counts[b.id]}</span> : null}
            </button>
          );
        })}
      </div>

      {loadError ? <p className="rounded-xl border border-warn/40 bg-warn/10 p-4 text-sm">Couldn't load this bank: {loadError}</p> : null}
      {!bank && !loadError ? <Loader className="py-16" size="sm" subtitle="Reading the bank's page" title="Loading entries" /> : null}

      {bank ? (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <label className="relative flex h-10 min-w-0 flex-[1_1_240px] items-center">
              <Search aria-hidden="true" className="pointer-events-none absolute left-3 size-4 text-muted-foreground" />
              <span className="sr-only">Filter this bank</span>
              <input
                className="h-10 w-full rounded-xl border border-border bg-background pr-3 pl-9 text-sm outline-none transition-colors focus:border-fill"
                onChange={(event) => setQuery(event.target.value)}
                placeholder={`Filter ${bank.base.length.toLocaleString()} ${bank.spec.noun === "word" ? "words" : "entries"}…`}
                type="search"
                value={query}
              />
            </label>
            <div className="flex rounded-xl bg-muted p-1" role="radiogroup" aria-label="Show">
              {FILTERS.map((f) => {
                const n = f.id === "all" ? stateCount.all : stateCount[f.id];
                return (
                  <button
                    aria-checked={filter === f.id}
                    className={cn("rounded-lg px-3 py-1.5 font-medium text-sm transition-colors", filter === f.id ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground")}
                    key={f.id}
                    onClick={() => setFilter(f.id)}
                    role="radio"
                    type="button"
                  >
                    {f.label}
                    {f.id !== "all" && n ? <span className="ml-1 text-xs tabular-nums opacity-70">{n}</span> : null}
                  </button>
                );
              })}
            </div>
            <Dropdown
              label="Group"
              onChange={setGroup}
              options={[{ id: "all", label: "Every group" }, ...bank.groups.map((g) => ({ id: g.id, label: g.label, count: rows.filter((r) => r.group === g.id && r.state !== "removed").length }))]}
              value={group}
            />
            <a className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border px-3 text-sm no-underline hover:bg-muted" href={`./${bank.href}`}>
              Open page <ExternalLink aria-hidden="true" className="size-3.5" />
            </a>
          </div>

          {flash ? <p aria-live="polite" className="m-0 text-sm text-muted-foreground">{flash}</p> : null}

          {byGroup.length === 0 ? (
            <div className="rounded-2xl border border-border border-dashed px-6 py-12 text-center">
              <FilePlus2 aria-hidden="true" className="mx-auto mb-3 size-8 text-muted-foreground" />
              <p className="m-0 font-semibold">{filter === "all" && !query ? "This bank is empty." : "Nothing matches."}</p>
              <p className="m-0 mt-1 text-sm text-muted-foreground">{filter !== "all" ? "No entries you've changed that way yet." : "Try a different word, or another group."}</p>
            </div>
          ) : null}

          <div className="space-y-5">
            {byGroup.map(({ group: g, rows: list }) => (
              <section className="overflow-hidden rounded-2xl border border-border [content-visibility:auto] [contain-intrinsic-size:auto_400px]" key={g.id}>
                <header className="flex items-center justify-between gap-3 border-b border-border bg-muted/50 px-4 py-2.5">
                  <h2 className="m-0 min-w-0 truncate font-bold text-sm">{g.label} <span className="font-normal text-muted-foreground">· {list.length}</span></h2>
                  <button
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 font-medium text-sm hover:bg-background"
                    onClick={() => {
                      const inGroup = rows.filter((r) => r.group === g.id);
                      setEditing({ row: null, after: inGroup.at(-1)?.id ?? null, group: g.id });
                    }}
                    type="button"
                  >
                    <Plus aria-hidden="true" className="size-4" /> Add
                  </button>
                </header>
                <ul>
                  {list.map((row) => (
                    <li className={cn("group/row flex items-center gap-3 border-b border-border px-4 py-2.5 last:border-b-0", row.state === "removed" && "bg-muted/40")} key={row.id}>
                      <button
                        className="flex min-w-0 flex-1 flex-col items-start text-left disabled:cursor-default"
                        disabled={row.state === "removed"}
                        onClick={() => setEditing({ row, after: null, group: row.group })}
                        type="button"
                      >
                        <span className={cn("max-w-full truncate font-semibold", row.state === "removed" && "text-muted-foreground line-through")} lang={bank.spec.fields[0]?.lang}>{row.title}</span>
                        <span className="max-w-full truncate text-muted-foreground text-sm">{row.sub}</span>
                      </button>
                      {row.state !== "base" ? (
                        <span className={cn("shrink-0 rounded-full px-2 py-0.5 font-semibold text-[11px]", row.state === "removed" ? "bg-warn/15" : "bg-fill/15")}>{STATE_LABEL[row.state]}</span>
                      ) : null}
                      {row.state === "removed" ? (
                        <button className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-sm hover:bg-background" onClick={() => revert(row.id, row.title)} type="button">
                          <RotateCcw aria-hidden="true" className="size-3.5" /> Bring back
                        </button>
                      ) : (
                        <button aria-label={`Edit ${row.title}`} className="grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground opacity-70 transition-opacity hover:bg-muted hover:text-foreground group-hover/row:opacity-100" onClick={() => setEditing({ row, after: null, group: row.group })} type="button">
                          <Pencil aria-hidden="true" className="size-4" />
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          {/* Your changes, each undoable for a few seconds after you ask. */}
          <section className="rounded-2xl border border-border p-4">
            <h2 className="m-0 font-bold text-lg">Your changes in {bank.title}</h2>
            <p className="m-0 mt-1 text-sm text-muted-foreground">{changes.length ? "Revert one to put that entry back as the book has it — you get a few seconds to change your mind." : "None yet. Changes you make here are listed so you can revert them."}</p>
            {changes.length ? (
              <ul className="mt-3 space-y-2">
                {changes.sort(([, a], [, b]) => String(b.at).localeCompare(String(a.at))).map(([id, change]) => {
                  const what = change.op === "add" ? "Added" : change.op === "remove" ? "Removed" : "Edited";
                  const title = change.op !== "remove" ? change.data[bank.spec.title || "ko"] || titleOf(id) : titleOf(id);
                  return (
                    <li className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted/50 px-3 py-2" key={id}>
                      <span className="min-w-0">
                        <strong lang="ko">{title}</strong> <span className="text-muted-foreground text-sm">· {what}</span>
                      </span>
                      <UndoButton
                        doneLabel={change.op === "add" ? "Deleted" : "Reverted"}
                        duration={4000}
                        icon={change.op === "add" ? Trash2 : Undo2}
                        label={change.op === "add" ? "Delete" : change.op === "remove" ? "Bring back" : "Revert"}
                        onCommit={() => revert(id, title)}
                      />
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </section>

          <EntryDrawer bank={bank} editing={editing} onClose={() => setEditing(null)} onRemove={() => editing?.row && remove(editing.row)} onSave={save} />
        </>
      ) : null}

      <div className="pointer-events-none fixed right-4 bottom-4 z-50 w-[min(360px,calc(100vw-32px))] [&_li]:pointer-events-auto">
        <Toaster toaster={toaster} />
      </div>
    </div>
  );
}
