import { Settings2, Volume2, VolumeX } from "lucide-react";
import { useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { mount } from "./mount";
import { Popover } from "./popover";
import { QUIZ_COLORS, quizColorPair, type Settings, useSettings } from "./settings";
import { playAnswerSound, RIGHT_SOUNDS, WRONG_SOUNDS } from "./sounds";

/* The quiz settings, in three places that all read and write
   islands/settings.ts, so they stay in step:

     settings.html          QuizColorChoice with its preview (settings-app.tsx)
     a quiz menu's Advanced  plain checkboxes and radios (menu-advanced.ts)
     a running quiz          the gear in its runtime bar (wireQuizGears): every
                             setting a quiz uses, changed mid-run */

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (next: boolean) => void; label: string }) {
  return (
    <button
      aria-checked={checked}
      aria-label={label}
      className={cn(
        "relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-ring",
        checked ? "border-fill bg-fill" : "border-border bg-muted"
      )}
      onClick={() => onChange(!checked)}
      role="switch"
      type="button"
    >
      <span
        aria-hidden="true"
        className={cn(
          "d-block size-5 rounded-full bg-background shadow-sm transition-transform duration-200",
          checked ? "translate-x-[22px]" : "translate-x-[3px]"
        )}
      />
    </button>
  );
}

/** A small quiz card in the picked colours. */
export function QuizColorPreview({ settings }: { settings: Settings }) {
  const pair = quizColorPair(settings);
  const style = pair ? { background: pair.bg, color: pair.text, borderColor: `color-mix(in srgb, ${pair.text} 18%, ${pair.bg})` } : undefined;
  const soft = pair ? `color-mix(in srgb, ${pair.text} 8%, ${pair.bg})` : undefined;
  const line = pair ? `color-mix(in srgb, ${pair.text} 22%, ${pair.bg})` : undefined;
  return (
    <div
      aria-label="Preview"
      className={cn("grid gap-3 rounded-lg border p-4", !pair && "border-border bg-background text-foreground")}
      role="img"
      style={style}
    >
      <div className="flex items-center justify-between text-xs opacity-70">
        <span>Word 3 of 20</span>
        <span>2 / 2 correct</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full" style={{ background: line ?? "var(--muted)" }}>
        <div className="h-full w-1/6 rounded-full bg-fill" />
      </div>
      <p className="font-semibold text-xl leading-tight">the weather</p>
      <div className="flex gap-2">
        <div className="h-10 flex-1 rounded-md border px-3 py-2 text-sm" lang="ko" style={{ background: soft, borderColor: line }}>
          날씨
        </div>
        <span className="inline-flex h-10 items-center rounded-md bg-fill px-4 font-medium text-on-fill text-sm">Check</span>
      </div>
      <p className="text-sm">
        <strong>맞아요!</strong> <span className="opacity-75">날씨 · weather</span>
      </p>
    </div>
  );
}

export function QuizColorChoice({ settings, update, compact = false }: { settings: Settings; update: (patch: Partial<Settings>) => void; compact?: boolean }) {
  const bgId = useId();
  const textId = useId();
  return (
    <div className="grid gap-3">
      <div aria-label="Quiz colors" className="flex flex-wrap gap-2" role="radiogroup">
        {QUIZ_COLORS.map((preset) => {
          const pair = preset.id === "custom" ? { bg: settings.quizBg, text: settings.quizText } : preset.bg ? preset : null;
          const on = settings.quizColors === preset.id;
          return (
            <button
              aria-checked={on}
              className={cn(
                "flex items-center gap-2 rounded-md border text-sm transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring",
                compact ? "px-2 py-1" : "px-3 py-1.5",
                on ? "border-fill bg-muted font-medium text-foreground" : "border-border text-muted-foreground hover:bg-muted"
              )}
              key={preset.id}
              onClick={() => update({ quizColors: preset.id })}
              role="radio"
              type="button"
            >
              <span
                aria-hidden="true"
                className="grid size-5 shrink-0 place-items-center rounded-full font-bold text-[10px] ring-1 ring-border"
                style={pair ? { background: pair.bg, color: pair.text } : { background: "var(--surface)", color: "var(--surface-text)" }}
              >
                가
              </span>
              {preset.label}
            </button>
          );
        })}
      </div>
      {settings.quizColors === "custom" ? (
        <div className="flex flex-wrap gap-4 text-muted-foreground text-xs">
          <label className="flex items-center gap-2" htmlFor={bgId}>
            <input className="h-8 w-10 cursor-pointer rounded border border-border bg-transparent" id={bgId} onChange={(e) => update({ quizBg: e.target.value })} type="color" value={settings.quizBg} />
            Background
          </label>
          <label className="flex items-center gap-2" htmlFor={textId}>
            <input className="h-8 w-10 cursor-pointer rounded border border-border bg-transparent" id={textId} onChange={(e) => update({ quizText: e.target.value })} type="color" value={settings.quizText} />
            Text
          </label>
        </div>
      ) : null}
    </div>
  );
}

/** The right- and wrong-answer sounds to pick from; picking one plays it. */
export function SoundChoice({ settings, update, compact = false }: { settings: Settings; update: (patch: Partial<Settings>) => void; compact?: boolean }) {
  const rows = [
    { kind: "good" as const, title: "Right answer", list: RIGHT_SOUNDS, value: settings.rightSound, key: "rightSound" as const },
    { kind: "bad" as const, title: "Wrong answer", list: WRONG_SOUNDS, value: settings.wrongSound, key: "wrongSound" as const },
  ];
  return (
    <div className={cn("grid", compact ? "gap-2" : "gap-3")}>
      {rows.map((row) => (
        <div className="grid gap-1.5" key={row.key}>
          <p className="text-muted-foreground text-xs">{row.title}</p>
          <div aria-label={row.title} className="flex flex-wrap gap-1.5" role="radiogroup">
            {row.list.map((sound) => {
              const on = row.value === sound.id;
              return (
                <button
                  aria-checked={on}
                  className={cn(
                    "rounded-md border text-sm transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    compact ? "px-2 py-0.5" : "px-3 py-1",
                    on ? "border-fill bg-muted font-medium text-foreground" : "border-border text-muted-foreground hover:bg-muted"
                  )}
                  key={sound.id}
                  onClick={() => {
                    update({ [row.key]: sound.id });
                    playAnswerSound(row.kind, settings.soundVolume || 0.5, sound.id);
                  }}
                  role="radio"
                  type="button"
                >
                  {sound.label}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

function PanelRow({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <div className="min-w-0">
        <p className="font-medium text-foreground text-sm">{title}</p>
        {note ? <p className="text-muted-foreground text-xs">{note}</p> : null}
      </div>
      {children}
    </div>
  );
}

/** Every setting a quiz uses, for the gear in a running quiz. */
export function QuizSettingsPanel() {
  const [settings, update] = useSettings();
  const percent = Math.round(settings.soundVolume * 100);
  return (
    <div className="grid gap-1 p-3">
      <p className="px-0.5 pb-1 font-semibold text-foreground text-sm">Quiz settings</p>
      <PanelRow note="A miss comes back, answer hidden, until the third" title="Three tries">
        <Switch checked={settings.threeTries} label="Three tries" onChange={(v) => update({ threeTries: v })} />
      </PanelRow>
      <PanelRow title="Animations">
        <Switch checked={settings.quizAnimations} label="Animations" onChange={(v) => update({ quizAnimations: v })} />
      </PanelRow>
      <PanelRow title="Answer sounds">
        <Switch checked={settings.answerSounds} label="Answer sounds" onChange={(v) => update({ answerSounds: v })} />
      </PanelRow>
      <div className={cn("flex items-center gap-2 pb-2", !settings.answerSounds && "opacity-50")}>
        <VolumeX aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
        <input
          aria-label="Volume"
          className="h-2 min-w-0 flex-1 cursor-pointer accent-[var(--primary)]"
          disabled={!settings.answerSounds}
          max={100}
          min={0}
          onChange={(e) => update({ soundVolume: Number(e.target.value) / 100 })}
          step={5}
          type="range"
          value={percent}
        />
        <Volume2 aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
      </div>
      {settings.answerSounds ? (
        <div className="pb-2">
          <SoundChoice compact settings={settings} update={update} />
        </div>
      ) : null}
      <PanelRow title="Part of speech">
        <Switch checked={settings.partOfSpeech} label="Part of speech" onChange={(v) => update({ partOfSpeech: v })} />
      </PanelRow>
      <PanelRow title="Korean typing helper">
        <Switch checked={settings.typingHelper} label="Korean typing helper" onChange={(v) => update({ typingHelper: v })} />
      </PanelRow>
      <PanelRow note="Auto-pauses when idle" title="Live quiz timer">
        <Switch checked={settings.showQuizTimer} label="Live quiz timer" onChange={(v) => update({ showQuizTimer: v })} />
      </PanelRow>
      <div className="grid gap-2 border-border border-t pt-3">
        <p className="font-medium text-foreground text-sm">Quiz colors</p>
        <QuizColorChoice compact settings={settings} update={update} />
      </div>
      <a className="mt-2 px-0.5 text-muted-foreground text-xs underline underline-offset-2 hover:text-foreground" href="./settings.html">
        All settings
      </a>
    </div>
  );
}

function QuizGear() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  return (
    <>
      <button
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label="Quiz settings"
        className="btn secondary small ui-quiz-gear"
        onClick={() => setOpen((o) => !o)}
        ref={ref}
        title="Quiz settings"
        type="button"
      >
        <Settings2 aria-hidden="true" className="size-4" />
      </button>
      <Popover align="end" anchor={ref.current} closeOnTab={false} label="Quiz settings" onClose={() => setOpen(false)} open={open} width={320}>
        <QuizSettingsPanel />
      </Popover>
    </>
  );
}

/* A gear at the start of every running quiz's action row. */
export function wireQuizGears(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>(".runtime-actions").forEach((row) => {
    if (row.dataset.uiGear) return;
    row.dataset.uiGear = "1";
    const host = document.createElement("span");
    host.className = "ui-quiz-gear-host ui-page-content";
    row.prepend(host);
    mount(host, <QuizGear />);
  });
}
