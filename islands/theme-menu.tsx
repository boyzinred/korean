import { Check, Monitor, Moon, Palette, Sun } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { moveFocus, Popover } from "./popover";

/* The theme menu in the nav bar: Light / Dark / Auto, then the themes, each
   shown as a swatch of its page, card and fill colours in the mode in use.
   Built in the style of Kokonut's Account Menu theme row; Kokonut has no
   theme picker of its own. */

const MODES = [
  { id: "light", label: "Light", Icon: Sun },
  { id: "dark", label: "Dark", Icon: Moon },
  { id: "auto", label: "Auto", Icon: Monitor },
] as const;

function useTheme() {
  const read = () => ({
    id: window.SiteTheme?.current() ?? "forest",
    mode: window.SiteTheme?.mode() ?? "auto",
    resolved: window.SiteTheme?.resolved() ?? "light",
  });
  const [state, setState] = useState(read);
  useEffect(() => {
    const on = () => setState(read());
    window.addEventListener("site-theme-change", on);
    return () => window.removeEventListener("site-theme-change", on);
  }, []);
  return state;
}

function Swatch({ colors }: { colors: { background: string; surface: string; primary: string } | null }) {
  if (!colors) return null;
  return (
    <span aria-hidden="true" className="relative grid size-7 shrink-0 place-items-center overflow-hidden rounded-full ring-1 ring-border" style={{ background: colors.background }}>
      <span className="absolute inset-y-0 right-0 w-1/2" style={{ background: colors.surface }} />
      <span className="relative size-2.5 rounded-full ring-2" style={{ background: colors.primary, ["--tw-ring-color" as string]: colors.surface }} />
    </span>
  );
}

export function ThemeMenu() {
  const uid = useId();
  const reduced = useReducedMotion();
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const themes = window.SiteTheme?.THEMES ?? [];
  const currentTheme = themes.find((t) => t.id === theme.id);
  const ModeIcon = MODES.find((m) => m.id === theme.mode)?.Icon ?? Monitor;

  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => listRef.current?.querySelector<HTMLElement>("[data-theme-list] [aria-checked=true]")?.focus());
    return () => cancelAnimationFrame(frame);
  }, [open]);

  return (
    <>
      <button
        aria-controls={open ? `${uid}-menu` : undefined}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="ui-nav-button"
        onClick={() => setOpen((o) => !o)}
        ref={triggerRef}
        title="Theme"
        type="button"
      >
        <Palette aria-hidden="true" className="size-4" />
        <span className="ui-nav-label">{currentTheme?.label ?? "Theme"}</span>
        <ModeIcon aria-hidden="true" className="size-3.5 opacity-70" />
      </button>
      <Popover align="end" anchor={triggerRef.current} id={`${uid}-menu`} label="Theme" onClose={() => { setOpen(false); triggerRef.current?.focus({ preventScroll: true }); }} open={open} width={300}>
        <div
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
              const row = (event.target as HTMLElement).closest("[data-mode-row]");
              if (row) {
                event.preventDefault();
                const at = MODES.findIndex((m) => m.id === theme.mode);
                const next = MODES[(at + (event.key === "ArrowRight" ? 1 : MODES.length - 1)) % MODES.length];
                window.SiteTheme?.setMode(next.id);
                requestAnimationFrame(() => listRef.current?.querySelector<HTMLElement>(`[data-mode="${next.id}"]`)?.focus());
              }
              return;
            }
            if (moveFocus(listRef.current, event.key)) event.preventDefault();
          }}
          ref={listRef}
        >
          <div className="space-y-1.5 px-1 pt-1 pb-1.5" data-mode-row="" role="radiogroup" aria-label="Light or dark">
            <span className="d-block px-1.5 text-sm text-muted-foreground">Mode</span>
            <span className="grid grid-cols-3 rounded-[10px] bg-muted p-0.5">
              {MODES.map(({ id, label, Icon }) => {
                const checked = id === theme.mode;
                return (
                  <button
                    aria-checked={checked}
                    className="relative flex h-8 items-center justify-center gap-1.5 rounded-lg px-2 text-xs text-muted-foreground outline-none transition-colors duration-150 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-checked:text-foreground"
                    data-mode={id}
                    data-option=""
                    key={id}
                    onClick={() => window.SiteTheme?.setMode(id)}
                    role="radio"
                    tabIndex={-1}
                    type="button"
                  >
                    {checked ? (
                      <motion.span
                        className="absolute inset-0 rounded-lg bg-background shadow-[0_1px_2px_rgb(0_0_0/0.12)]"
                        layoutId={`${uid}-mode`}
                        transition={reduced ? { duration: 0 } : { type: "spring", duration: 0.25, bounce: 0 }}
                      />
                    ) : null}
                    <Icon aria-hidden="true" className="relative size-3.5" />
                    <span className="relative">{label}</span>
                  </button>
                );
              })}
            </span>
          </div>
          {theme.mode === "auto" ? (
            <p className="px-2.5 pb-1 text-[11px] text-muted-foreground">Following your device: {theme.resolved} right now.</p>
          ) : null}
          <hr className="mx-2.5 my-1.5 h-px border-0 bg-border" />
          <div aria-label="Theme" data-theme-list="" role="radiogroup">
            {themes.map((t) => {
              const checked = t.id === theme.id;
              return (
                <button
                  aria-checked={checked}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-[10px] px-2.5 py-2 text-left text-sm outline-none transition-colors duration-100 hover:bg-muted focus:bg-muted",
                    checked && "font-semibold"
                  )}
                  data-option=""
                  key={t.id}
                  onClick={() => window.SiteTheme?.set(t.id)}
                  role="radio"
                  tabIndex={-1}
                  type="button"
                >
                  <Swatch colors={theme.resolved === "dark" ? t.dark : t.light} />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate">{t.label}</span>
                    <span className="truncate font-normal text-[11px] text-muted-foreground">{t.from.replace(/, at night$/, "")}</span>
                  </span>
                  {checked ? <Check aria-hidden="true" className="size-4 shrink-0 text-fill" /> : null}
                </button>
              );
            })}
          </div>
        </div>
      </Popover>
    </>
  );
}
