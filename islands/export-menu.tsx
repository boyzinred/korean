import { Check, ChevronDown, Download } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { mount } from "./mount";
import { moveFocus, Popover } from "./popover";

/* "Export as .md" as one dropdown: the separator between question and
   answer is picked inside it, then Export runs the page's own export
   button. The page's button and its separator <select> stay in the page,
   hidden, and keep doing the work, so a page without the bundle still has
   both. */

function ExportMenu({ button, select }: { button: HTMLButtonElement; select: HTMLSelectElement }) {
  const uid = useId();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(select.value);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  /* "Separator: /" reads as "/  Slash" here. */
  const options = Array.from(select.options).map((o) => {
    const mark = o.textContent?.replace(/^Separator:\s*/i, "").trim() ?? o.value;
    const name = o.value.charAt(0).toUpperCase() + o.value.slice(1);
    return { value: o.value, label: mark.toLowerCase() === o.value ? name : `${mark}   ${name}` };
  });
  const label = button.textContent?.trim() || "Export as .md";

  useEffect(() => {
    const sync = () => setValue(select.value);
    select.addEventListener("change", sync);
    return () => select.removeEventListener("change", sync);
  }, [select]);
  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => listRef.current?.querySelector<HTMLElement>("[aria-checked=true]")?.focus());
    return () => cancelAnimationFrame(frame);
  }, [open]);

  const pick = (next: string) => {
    select.value = next;
    select.dispatchEvent(new Event("change", { bubbles: true }));
    setValue(next);
  };

  return (
    <>
      <button
        aria-controls={open ? `${uid}-menu` : undefined}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="btn secondary ui-export-trigger"
        onClick={() => setOpen((o) => !o)}
        ref={triggerRef}
        type="button"
      >
        <span>{label}</span>
        <ChevronDown aria-hidden="true" className={cn("size-4 transition-transform duration-200", open && "rotate-180")} />
      </button>
      <Popover
        align="end"
        anchor={triggerRef.current}
        id={`${uid}-menu`}
        label="Export"
        onClose={() => {
          setOpen(false);
          triggerRef.current?.focus({ preventScroll: true });
        }}
        open={open}
        width={280}
      >
        <div
          onKeyDown={(event) => {
            if (moveFocus(listRef.current, event.key)) event.preventDefault();
          }}
          ref={listRef}
        >
          <p className="px-2.5 pt-1.5 pb-1 text-muted-foreground text-xs">Separator between question and answer</p>
          <div aria-label="Separator" role="radiogroup">
            {options.map((o) => {
              const checked = o.value === value;
              return (
                <button
                  aria-checked={checked}
                  className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm outline-none transition-colors duration-100 hover:bg-muted focus:bg-muted"
                  data-option=""
                  key={o.value}
                  onClick={() => pick(o.value)}
                  role="radio"
                  tabIndex={-1}
                  type="button"
                >
                  <span className="flex-1">{o.label}</span>
                  {checked ? <Check aria-hidden="true" className="size-4 text-fill" /> : null}
                </button>
              );
            })}
          </div>
          <hr className="mx-2.5 my-1.5 h-px border-0 bg-border" />
          <button
            className="flex w-full items-center justify-center gap-2 rounded-md bg-fill px-3 py-2.5 font-medium text-on-fill text-sm outline-none transition-[filter] duration-150 hover:brightness-105 focus-visible:ring-2 focus-visible:ring-ring"
            data-option=""
            onClick={() => {
              button.click();
              setOpen(false);
            }}
            type="button"
          >
            <Download aria-hidden="true" className="size-4" />
            {label}
          </button>
        </div>
      </Popover>
    </>
  );
}

export function wireExportMenus(root: ParentNode = document) {
  root.querySelectorAll<HTMLButtonElement>("button.export-md:not([data-ui-export])").forEach((button) => {
    /* In a quiz menu's Advanced, Export is laid out in place (menu-advanced.ts). */
    if (button.closest(".ui-menu-advanced")) return;
    const row = button.parentElement;
    const select = row?.querySelector<HTMLSelectElement>("select.export-sep");
    if (!row || !select) return;
    button.dataset.uiExport = "1";
    select.setAttribute("data-ui-native", "");
    select.classList.add("ui-export-source");
    row.querySelector(`label[for="${select.id}"]`)?.classList.add("ui-export-source");
    /* A dropdown the select island may already have drawn for it goes too. */
    const drawn = select.nextElementSibling;
    if (drawn?.classList.contains("ui-select")) drawn.classList.add("ui-export-source");
    button.classList.add("ui-export-source");
    const host = document.createElement("span");
    /* ui-page-content: the trigger wears the page's own .btn look. */
    host.className = "ui-export-menu ui-page-content";
    button.insertAdjacentElement("beforebegin", host);
    mount(host, <ExportMenu button={button} select={select} />);
  });
}
