import { Check, ChevronDown } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import { cn } from "@/lib/utils";
import { moveFocus, Popover } from "./popover";

/* Every <select> on a page becomes this dropdown. The native select stays in
   the page, out of sight, and keeps its value: the page's own scripts read
   and set it and listen for its change events exactly as before. The
   dropdown mirrors it — its options, its value (also when a script sets it),
   whether it is disabled or hidden — and a pick sets the select's value and
   fires input and change on it.

   Skipped: a select with `multiple` or a size, one marked data-ui-native,
   and one inside an island. */

interface Option {
  value: string;
  label: string;
  disabled: boolean;
  group: string;
}

/* ---- watching a native select --------------------------------------------- */
type Listener = () => void;
const valueDesc = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value")!;
const indexDesc = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "selectedIndex")!;

/* Setting an option's .selected fires nothing on its select either: once,
   for every page, it tells the select so a watched one can repaint. */
const OPTION_SYNC = "ui-select-sync";
const selectedDesc = Object.getOwnPropertyDescriptor(HTMLOptionElement.prototype, "selected")!;
Object.defineProperty(HTMLOptionElement.prototype, "selected", {
  configurable: true,
  enumerable: selectedDesc.enumerable,
  get() { return selectedDesc.get!.call(this); },
  set(v) {
    selectedDesc.set!.call(this, v);
    (this as HTMLOptionElement).closest("select")?.dispatchEvent(new Event(OPTION_SYNC));
  },
});

function watch(select: HTMLSelectElement) {
  const listeners = new Set<Listener>();
  let version = 0;
  const bump = () => {
    version += 1;
    listeners.forEach((fn) => fn());
  };
  /* A script setting .value or .selectedIndex fires no event: catch it. */
  Object.defineProperty(select, "value", {
    configurable: true,
    get() { return valueDesc.get!.call(this); },
    set(v) { valueDesc.set!.call(this, v); bump(); },
  });
  Object.defineProperty(select, "selectedIndex", {
    configurable: true,
    get() { return indexDesc.get!.call(this); },
    set(v) { indexDesc.set!.call(this, v); bump(); },
  });
  select.addEventListener("change", bump);
  select.addEventListener("input", bump);
  /* option.selected = … and a form reset change the value silently too. */
  select.addEventListener(OPTION_SYNC, bump);
  select.form?.addEventListener("reset", () => setTimeout(bump, 0));
  const observer = new MutationObserver(bump);
  observer.observe(select, { childList: true, subtree: true, attributes: true, characterData: true });
  /* The page hiding a parent shows up as a class or style change above it. */
  const parent = select.parentElement;
  if (parent) observer.observe(parent, { attributes: true, attributeFilter: ["class", "style", "hidden"] });
  return {
    subscribe(fn: Listener) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    version: () => version,
  };
}

function readOptions(select: HTMLSelectElement): Option[] {
  return Array.from(select.options).map((option) => ({
    value: option.value,
    label: option.label || option.text,
    disabled: option.disabled,
    group: option.parentElement instanceof HTMLOptGroupElement ? option.parentElement.label : "",
  }));
}

/* ---- the dropdown ---------------------------------------------------------- */
function SelectDropdown({ select, store, look: firstLook }: { select: HTMLSelectElement; store: ReturnType<typeof watch>; look: React.CSSProperties }) {
  useSyncExternalStore(store.subscribe, store.version);
  /* The colours are read again when the theme changes. */
  const [look, setLook] = useState(firstLook);
  useEffect(() => {
    const again = () => requestAnimationFrame(() => setLook(lookOf(select)));
    window.addEventListener("site-theme-change", again);
    return () => window.removeEventListener("site-theme-change", again);
  }, [select]);
  const uid = useId();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const typed = useRef({ text: "", at: 0 });

  const options = readOptions(select);
  const value = select.value;
  const current = options.find((o) => o.value === value) ?? options[select.selectedIndex] ?? options[0];
  const disabled = select.disabled;
  const hidden = getComputedStyle(select).display === "none" || select.hidden;
  const label = select.getAttribute("aria-label") || (select.labels && select.labels[0]?.textContent?.trim()) || select.title || undefined;

  const pick = useCallback(
    (next: Option) => {
      if (next.disabled) return;
      setOpen(false);
      triggerRef.current?.focus({ preventScroll: true });
      if (next.value === select.value) return;
      valueDesc.set!.call(select, next.value);
      select.dispatchEvent(new Event("input", { bubbles: true }));
      select.dispatchEvent(new Event("change", { bubbles: true }));
    },
    [select]
  );

  /* Opening lands on the chosen row. */
  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => {
      const list = listRef.current;
      const row = list?.querySelector<HTMLElement>("[aria-selected=true]") ?? list?.querySelector<HTMLElement>("[data-option]");
      row?.focus({ preventScroll: true });
      row?.scrollIntoView({ block: "nearest" });
    });
    return () => cancelAnimationFrame(frame);
  }, [open]);

  /* A label pointing at the select, or a script focusing it, focuses this. */
  useEffect(() => {
    const onFocus = () => triggerRef.current?.focus();
    select.addEventListener("focus", onFocus);
    return () => select.removeEventListener("focus", onFocus);
  }, [select]);

  const typeahead = (key: string) => {
    const now = Date.now();
    typed.current = { text: (now - typed.current.at < 700 ? typed.current.text : "") + key.toLowerCase(), at: now };
    const hit = options.find((o) => !o.disabled && o.label.toLowerCase().startsWith(typed.current.text));
    return hit;
  };

  if (hidden) return null;

  let lastGroup = "";
  return (
    <>
      <button
        aria-controls={open ? `${uid}-list` : undefined}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={label}
        className={cn(
          "ui-select-trigger flex w-full min-w-0 items-center justify-between gap-2 text-left outline-none transition-[border-color,background-color,box-shadow] duration-150",
          "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]",
          "disabled:cursor-not-allowed disabled:opacity-60"
        )}
        disabled={disabled}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            setOpen(true);
          } else if (event.key.length === 1 && /\S/.test(event.key) && !event.metaKey && !event.ctrlKey) {
            const hit = typeahead(event.key);
            if (hit) pick(hit);
          }
        }}
        ref={triggerRef}
        style={look}
        type="button"
      >
        <span className="min-w-0 flex-1 truncate">{current?.label ?? ""}</span>
        <ChevronDown aria-hidden="true" className={cn("size-4 shrink-0 opacity-70 transition-transform duration-200", open && "rotate-180")} />
      </button>
      <Popover anchor={triggerRef.current} id={`${uid}-list`} label={label} onClose={() => { setOpen(false); triggerRef.current?.focus({ preventScroll: true }); }} open={open} role="presentation">
        <div
          aria-label={label}
          onKeyDown={(event) => {
            if (moveFocus(listRef.current, event.key)) {
              event.preventDefault();
            } else if (event.key.length === 1 && /\S/.test(event.key)) {
              const hit = typeahead(event.key);
              if (hit) listRef.current?.querySelector<HTMLElement>(`[data-value="${CSS.escape(hit.value)}"]`)?.focus();
            }
          }}
          ref={listRef}
          role="listbox"
        >
          {options.map((option, i) => {
            const heading = option.group && option.group !== lastGroup ? option.group : "";
            lastGroup = option.group;
            const selected = option === current;
            return (
              <div key={`${option.value}-${i}`}>
                {heading ? (
                  <div className="px-2.5 pt-2.5 pb-1 font-semibold text-[11px] text-muted-foreground uppercase tracking-wider">{heading}</div>
                ) : null}
                <div
                  aria-disabled={option.disabled || undefined}
                  aria-selected={selected}
                  className={cn(
                    "flex cursor-default items-center gap-2 rounded-[10px] px-2.5 py-2 text-sm outline-none transition-colors duration-100",
                    "hover:bg-muted focus:bg-muted",
                    selected && "font-semibold",
                    option.disabled && "opacity-45"
                  )}
                  data-option=""
                  data-value={option.value}
                  onClick={() => pick(option)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      pick(option);
                    }
                  }}
                  role="option"
                  tabIndex={-1}
                >
                  <span className="min-w-0 flex-1">{option.label}</span>
                  {selected ? <Check aria-hidden="true" className="size-4 shrink-0 text-fill" /> : null}
                </div>
              </div>
            );
          })}
        </div>
      </Popover>
    </>
  );
}

/* ---- enhancing the page's selects ------------------------------------------ */
const COPIED = [
  "backgroundColor", "color", "borderTopWidth", "borderRightWidth", "borderBottomWidth", "borderLeftWidth",
  "borderTopStyle", "borderRightStyle", "borderBottomStyle", "borderLeftStyle",
  "borderTopColor", "borderRightColor", "borderBottomColor", "borderLeftColor",
  "borderTopLeftRadius", "borderTopRightRadius", "borderBottomLeftRadius", "borderBottomRightRadius",
  "paddingTop", "paddingRight", "paddingBottom", "paddingLeft",
  "fontSize", "fontWeight", "fontFamily", "lineHeight", "letterSpacing", "minHeight", "height", "boxShadow",
] as const;

/* The native select's own look, read while it is still drawn, so each page's
   dropdowns look like its fields did. */
function lookOf(select: HTMLSelectElement): React.CSSProperties {
  const cs = getComputedStyle(select);
  const look: Record<string, string> = {};
  COPIED.forEach((key) => { look[key] = cs[key]; });
  /* A chevron drawn as a background image is replaced by the dropdown's own. */
  if (parseFloat(look.paddingRight) > 24) look.paddingRight = "12px";
  look.cursor = "pointer";
  return look as React.CSSProperties;
}

/* The host takes the select's place in the layout: full width where the
   select filled its row, its own width otherwise. */
function hostLook(select: HTMLSelectElement) {
  const cs = getComputedStyle(select);
  const parent = select.parentElement;
  const full = parent ? select.offsetWidth >= parent.clientWidth - parseFloat(getComputedStyle(parent).paddingLeft) - parseFloat(getComputedStyle(parent).paddingRight) - 2 : false;
  return {
    display: cs.display === "inline" || cs.display === "inline-block" ? (full ? "block" : "inline-block") : "block",
    width: full ? "100%" : `${select.offsetWidth}px`,
    maxWidth: "100%",
    marginTop: cs.marginTop,
    marginRight: cs.marginRight,
    marginBottom: cs.marginBottom,
    marginLeft: cs.marginLeft,
    flex: cs.flex,
    alignSelf: cs.alignSelf,
    gridColumn: cs.gridColumn,
    gridRow: cs.gridRow,
    verticalAlign: "middle",
  };
}

const done = new WeakSet<HTMLSelectElement>();

function enhance(select: HTMLSelectElement) {
  if (done.has(select)) return;
  done.add(select);
  const look = lookOf(select);
  const host = document.createElement("span");
  host.className = "ui-root ui-select";
  Object.assign(host.style, hostLook(select));
  select.insertAdjacentElement("afterend", host);
  select.classList.add("ui-native-select");
  select.tabIndex = -1;
  select.setAttribute("aria-hidden", "true");
  const store = watch(select);
  createRoot(host).render(<SelectDropdown look={look} select={select} store={store} />);
}

function eligible(select: HTMLSelectElement) {
  return !select.multiple && !(select.size > 1) && !select.hasAttribute("data-ui-native") && !select.closest(".ui-root, .ui-portal") && !done.has(select);
}

/* A select is enhanced the first time it is drawn, so it can be measured; one
   in a menu that is still hidden waits until the menu opens. */
export function enhanceSelects(root: ParentNode = document) {
  const sizes = new ResizeObserver((entries) => {
    entries.forEach((entry) => {
      const select = entry.target as HTMLSelectElement;
      if (select.offsetWidth > 0 && eligible(select)) {
        // A newly visible field can resize the other fields in its menu.
        // Replace it outside the observer's layout pass.
        requestAnimationFrame(() => {
          if (!select.isConnected || !eligible(select)) return;
          if (select.offsetWidth > 0) {
            sizes.unobserve(select);
            enhance(select);
          }
        });
      }
    });
  });
  const visit = (node: ParentNode) => {
    node.querySelectorAll?.("select").forEach((select) => {
      if (eligible(select)) sizes.observe(select);
    });
  };
  visit(root);
  new MutationObserver((records) => {
    records.forEach((record) => record.addedNodes.forEach((node) => {
      if (node instanceof HTMLSelectElement) { if (eligible(node)) sizes.observe(node); }
      else if (node instanceof Element) visit(node);
    }));
  }).observe(document.body, { childList: true, subtree: true });
}
