import { Volume2, VolumeX } from "lucide-react";
import { type ReactNode, useEffect, useId, useState } from "react";
import SwitchButton from "@/components/kokonutui/switch-button";
import { cn } from "@/lib/utils";
import { DEFAULT_SETTINGS, resetSettings, useSettings } from "./settings";
import { QuizColorChoice, QuizColorPreview, SoundChoice } from "./quiz-prefs";
import { playAnswerSound } from "./sounds";

/* settings.html, opened from the profile badge: how the quizzes behave,
   their sound, and the site's look. Everything here is kept on this browser
   (islands/settings.ts); the theme is shared-vocab/site-theme.js's. */

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (next: boolean) => void; label: string }) {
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

const SMALL_BUTTON =
  "inline-flex h-9 items-center rounded-md border border-border bg-background px-3 font-medium text-foreground text-sm transition-[background-color,transform] duration-150 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring active:scale-[.97] disabled:pointer-events-none disabled:opacity-50";

function Row({ title, note, control, children }: { title: string; note?: ReactNode; control?: ReactNode; children?: ReactNode }) {
  return (
    <div className="border-border border-t px-5 py-4 first:border-t-0">
      <div className="flex items-center justify-between gap-6">
        <div className="min-w-0">
          <p className="font-medium text-foreground text-sm">{title}</p>
          {note ? <p className="mt-0.5 text-muted-foreground text-xs leading-relaxed">{note}</p> : null}
        </div>
        {control}
      </div>
      {children}
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-3">
      <h2 className="font-semibold text-base text-foreground tracking-tight">{title}</h2>
      <div className="overflow-hidden rounded-lg border border-border bg-background">{children}</div>
    </section>
  );
}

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
    <span aria-hidden="true" className="relative grid size-5 shrink-0 place-items-center overflow-hidden rounded-full ring-1 ring-border" style={{ background: colors.background }}>
      <span className="absolute inset-y-0 right-0 w-1/2" style={{ background: colors.surface }} />
      <span className="relative size-2 rounded-full" style={{ background: colors.primary }} />
    </span>
  );
}

export function SettingsApp() {
  const [settings, update] = useSettings();
  const theme = useTheme();
  const themes = window.SiteTheme?.THEMES ?? [];
  const volumeId = useId();
  const [layoutReset, setLayoutReset] = useState(false);
  const percent = Math.round(settings.soundVolume * 100);

  return (
    <div className="mx-auto grid max-w-[760px] gap-8">
      <header className="grid gap-1">
        <h1 className="font-semibold text-3xl text-foreground tracking-tight">Settings</h1>
        <p className="text-muted-foreground text-sm">Kept on this browser.</p>
      </header>

      <Section title="Quizzes">
        <Row
          control={<Toggle checked={settings.threeTries} label="Three tries" onChange={(v) => update({ threeTries: v })} />}
          note="A missed question comes back with the answer hidden, until you get it or miss it a third time. Off, a miss shows the answer straight away. I don't know always shows it."
          title="Three tries"
        />
        <Row
          control={<Toggle checked={settings.quizAnimations} label="Quiz animations" onChange={(v) => update({ quizAnimations: v })} />}
          note="Cards fly off to the next question, results print as a receipt, and the progress bar nudges with each answer. Off, everything just changes in place."
          title="Animations"
        />
        <Row
          control={<Toggle checked={settings.partOfSpeech} label="Part of speech" onChange={(v) => update({ partOfSpeech: v })} />}
          note="Small text above the word in vocabulary quizzes: 명사 · noun, 동사 · verb, and so on."
          title="Part of speech"
        />
        <Row
          control={<Toggle checked={settings.typingHelper} label="Korean typing helper" onChange={(v) => update({ typingHelper: v })} />}
          note="Type Korean answers without switching your keyboard: the keys of an English layout type 2-set Hangul (r k → 가, Shift+P → ㅖ)."
          title="Korean typing helper"
        >
          {settings.typingHelper ? (
            <label className="mt-3 flex items-center gap-3 text-muted-foreground text-xs">
              <span className="shrink-0">Try it</span>
              <input
                autoComplete="off"
                className="h-10 min-w-0 flex-1 rounded-md border border-border bg-background px-3 text-base text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                data-answer-lang="ko"
                lang="ko"
                placeholder="rPtks → 계산"
                spellCheck={false}
                type="text"
              />
            </label>
          ) : null}
        </Row>
      </Section>

      <Section title="Quiz colors">
        <Row note="The background and text of every quiz: its setup, its questions and its results. Theme follows the site theme." title="Colors">
          <div className="mt-3 grid gap-4">
            <QuizColorChoice settings={settings} update={update} />
            <QuizColorPreview settings={settings} />
          </div>
        </Row>
      </Section>

      <Section title="Sound">
        <Row
          control={<Toggle checked={settings.answerSounds} label="Answer sounds" onChange={(v) => update({ answerSounds: v })} />}
          note="A sound when you get one right, another when you miss."
          title="Answer sounds"
        />
        <Row note="Pick one to hear it." title="Sounds">
          <div className={cn("mt-3", !settings.answerSounds && "pointer-events-none opacity-50")}>
            <SoundChoice settings={settings} update={update} />
          </div>
        </Row>
        <Row
          control={
            <div className="flex shrink-0 gap-2">
              <button className={SMALL_BUTTON} onClick={() => playAnswerSound("good", settings.soundVolume)} type="button">
                Right
              </button>
              <button className={SMALL_BUTTON} onClick={() => playAnswerSound("bad", settings.soundVolume)} type="button">
                Wrong
              </button>
            </div>
          }
          note="Play one to hear it."
          title="Volume"
        >
          <div className={cn("mt-3 flex items-center gap-3", !settings.answerSounds && "opacity-50")}>
            <VolumeX aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
            <input
              aria-label="Volume"
              aria-valuetext={`${percent}%`}
              className="h-2 min-w-0 flex-1 cursor-pointer accent-[var(--primary)]"
              disabled={!settings.answerSounds}
              id={volumeId}
              max={100}
              min={0}
              onChange={(event) => update({ soundVolume: Number(event.target.value) / 100 })}
              onPointerUp={() => playAnswerSound("good")}
              step={5}
              type="range"
              value={percent}
            />
            <Volume2 aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
            <span className="w-10 shrink-0 text-right text-muted-foreground text-xs tabular-nums">{percent}%</span>
          </div>
        </Row>
      </Section>

      <Section title="Appearance">
        <Row
          control={<SwitchButton onThemeChange={(next) => window.SiteTheme?.setMode(next)} showLabel={false} size="sm" theme={theme.resolved} />}
          note={theme.mode === "auto" ? `Following your device: ${theme.resolved} right now.` : undefined}
          title={theme.resolved === "dark" ? "Dark mode" : "Light mode"}
        />
        <Row
          control={
            <Toggle
              checked={theme.mode === "auto"}
              label="Follow device"
              onChange={() => window.SiteTheme?.setMode(theme.mode === "auto" ? theme.resolved : "auto")}
            />
          }
          title="Follow device"
        />
        <Row note="Each theme has a light and a dark half." title="Theme">
          <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Theme">
            {themes.map((t) => (
              <button
                aria-checked={t.id === theme.id}
                className={cn(
                  "flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  t.id === theme.id ? "border-fill bg-muted font-medium text-foreground" : "border-border text-muted-foreground hover:bg-muted"
                )}
                key={t.id}
                onClick={() => window.SiteTheme?.set(t.id)}
                role="radio"
                type="button"
              >
                <Swatch colors={theme.resolved === "dark" ? t.dark : t.light} />
                {t.label}
              </button>
            ))}
          </div>
        </Row>
      </Section>

      <Section title="Reset">
        <Row
          control={
            <button
              className={SMALL_BUTTON}
              disabled={layoutReset}
              onClick={() => {
                try {
                  localStorage.removeItem("korean.dashboard.widgets");
                } catch {
                  // Nothing kept.
                }
                setLayoutReset(true);
              }}
              type="button"
            >
              {layoutReset ? "Done" : "Reset"}
            </button>
          }
          note="Put the home page's stat widgets back in their first order and sizes."
          title="Dashboard layout"
        />
        <Row
          control={
            <button
              className={SMALL_BUTTON}
              disabled={JSON.stringify({ ...settings }) === JSON.stringify({ ...DEFAULT_SETTINGS })}
              onClick={() => resetSettings()}
              type="button"
            >
              Reset
            </button>
          }
          note="Three tries, animations, sounds, quiz colors, part of speech and the typing helper back to how they start."
          title="These settings"
        />
      </Section>
    </div>
  );
}
