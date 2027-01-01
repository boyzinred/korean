import { ChevronDown, Volume2, VolumeX } from "lucide-react";
import { type ReactNode, useEffect, useId, useState } from "react";
import SwitchButton from "@/components/kokonutui/switch-button";
import { cn } from "@/lib/utils";
import {
  DEFAULT_SETTINGS,
  DEFAULT_STUDY_PLAN_PREFS,
  type DirectionMode,
  resetSettings,
  type RestartPolicy,
  type ReviewMode,
  type StudyPlanPrefs,
  useSettings,
} from "./settings";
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

function NumberInput({
  value,
  min,
  max,
  step = 1,
  suffix,
  label,
  onChange,
}: {
  value: number;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  label: string;
  onChange: (next: number) => void;
}) {
  return (
    <div className="flex shrink-0 items-center gap-2">
      <input
        aria-label={label}
        className="h-9 w-20 rounded-md border border-border bg-background px-2.5 text-right text-foreground text-sm tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring"
        max={max}
        min={min}
        onChange={(e) => {
          const n = Math.round(Number(e.target.value));
          if (Number.isFinite(n)) onChange(Math.min(max, Math.max(min, n)));
        }}
        step={step}
        type="number"
        value={value}
      />
      {suffix ? <span className="text-muted-foreground text-xs">{suffix}</span> : null}
    </div>
  );
}

function Segmented<T extends string | number>({
  options,
  value,
  label,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  label: string;
  onChange: (next: T) => void;
}) {
  return (
    <div aria-label={label} className="mt-3 flex flex-wrap gap-2" role="radiogroup">
      {options.map((opt) => {
        const on = opt.value === value;
        return (
          <button
            aria-checked={on}
            className={cn(
              "rounded-md border px-3 py-1.5 text-sm transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring",
              on ? "border-fill bg-muted font-medium text-foreground" : "border-border text-muted-foreground hover:bg-muted"
            )}
            key={String(opt.value)}
            onClick={() => onChange(opt.value)}
            role="radio"
            type="button"
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

const RESTART_OPTIONS: { value: RestartPolicy; label: string }[] = [
  { value: "checkpoint", label: "Checkpoint" },
  { value: "step-back", label: "Step back" },
  { value: "immediate", label: "Restart group" },
  { value: "finish-attempt", label: "Finish attempt" },
];

const REVIEW_MODE_OPTIONS: { value: ReviewMode; label: string }[] = [
  { value: "grouped-srs", label: "Pass + Spaced" },
  { value: "grouped-only", label: "Pass only" },
  { value: "spaced-only", label: "Spaced only" },
  { value: "single-pass", label: "Single pass" },
];

const DIRECTION_OPTIONS: { value: DirectionMode; label: string }[] = [
  { value: "en>ko", label: "English → 한국어" },
  { value: "ko>en", label: "한국어 → English" },
];

const IDLE_OPTIONS: { value: number; label: string }[] = [
  { value: 30, label: "30 s" },
  { value: 60, label: "1 min" },
  { value: 120, label: "2 min" },
  { value: 180, label: "3 min" },
  { value: 300, label: "5 min" },
];

function Row({ title, note, control, children }: { title: string; note?: ReactNode; control?: ReactNode; children?: ReactNode }) {
  return (
    <div className="border-border border-t px-5 py-4 first:border-t-0">
      <div className="flex flex-wrap items-center justify-between gap-3 sm:flex-nowrap sm:gap-6">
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
        <Row
          control={<Toggle checked={settings.showQuizTimer} label="Live quiz timer" onChange={(v) => update({ showQuizTimer: v })} />}
          note="Shows active working time while you take a quiz and pauses automatically when you step away or switch tabs."
          title="Live quiz timer"
        >
          {settings.showQuizTimer ? (
            <div className="mt-3">
              <p className="text-muted-foreground text-xs">Auto-pause after inactivity</p>
              <Segmented
                label="Auto-pause after inactivity"
                onChange={(v) => update({ timerIdleSeconds: v })}
                options={IDLE_OPTIONS}
                value={settings.timerIdleSeconds}
              />
            </div>
          ) : null}
        </Row>
      </Section>

      <section className="grid gap-3">
        <h2 className="font-semibold text-base text-foreground tracking-tight">Today's Tasks</h2>
        <TaskSettings />
      </section>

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

function TaskGroup({ title, summary, children }: { title: string; summary: string; children: ReactNode }) {
  return (
    <details className="group overflow-hidden rounded-lg border border-border bg-background">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 hover:bg-muted [&::-webkit-details-marker]:hidden">
        <span className="flex flex-1 flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <span className="font-semibold text-foreground text-sm">{title}</span>
          <span className="text-muted-foreground text-xs">{summary}</span>
        </span>
        <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-muted-foreground group-open:rotate-180" />
      </summary>
      <div className="border-border border-t">{children}</div>
    </details>
  );
}

export function TaskSettings() {
  const [settings, update] = useSettings();
  const sp = settings.studyPlan;
  const updatePlan = (patch: Partial<StudyPlanPrefs>) => update({ studyPlan: { ...sp, ...patch } });
  const planIsDefault = JSON.stringify(sp) === JSON.stringify(DEFAULT_STUDY_PLAN_PREFS);
  const revHasPass = sp.revMode === "grouped-srs" || sp.revMode === "grouped-only";
  const revHasSrs = sp.revMode === "grouped-srs" || sp.revMode === "spaced-only";

  return (
    <div className="grid min-w-0 gap-3">
      <TaskGroup title="Comprehensive Quiz" summary={`${sp.compIncludeSRS ? "Ordered + Spaced" : "Ordered only"} · Groups of ${sp.compBaseGroupSize}`}>
        <Row
          note="Ordered build-up teaches the unit in groups; Spaced Part 2 shuffles every word afterwards to test recall without positional cues. Applies to new quiz runs."
          title="Algorithm"
        >
          <Segmented
            label="Comprehensive Quiz algorithm"
            onChange={(v) => updatePlan({ compIncludeSRS: v === "ordered-srs" })}
            options={[
              { value: "ordered-srs", label: "Ordered + Spaced" },
              { value: "ordered-only", label: "Ordered only" },
            ]}
            value={sp.compIncludeSRS ? "ordered-srs" : "ordered-only"}
          />
        </Row>
        <Row note="Only English → 한국어 (production) answers can raise a word's star." title="Question direction">
          <Segmented
            label="Comprehensive Quiz direction"
            onChange={(v) => updatePlan({ compDirection: v })}
            options={DIRECTION_OPTIONS}
            value={sp.compDirection}
          />
        </Row>
        <Row
          control={
            <NumberInput
              label="Starting group size"
              max={50}
              min={2}
              onChange={(v) => updatePlan({ compBaseGroupSize: v })}
              suffix="words"
              value={sp.compBaseGroupSize}
            />
          }
          note="How many words each initial group starts with in Part 1 (default 5)."
          title="Starting group size"
        />
        <Row
          control={
            <Toggle
              checked={sp.compCumulativeGrouping}
              label="Cumulative grouping"
              onChange={(v) => updatePlan({ compCumulativeGrouping: v })}
            />
          }
          note="Merge passed groups into larger ones (e.g. 1–5, 6–10, 1–10, …, whole unit). Off, each group is practised separately."
          title="Cumulative grouping"
        />
        <Row
          control={
            <Toggle
              checked={sp.compPreserveOrder}
              label="Keep book order in Part 1"
              onChange={(v) => updatePlan({ compPreserveOrder: v })}
            />
          }
          note="Present Part 1 words in the workbook's order. Off, each group shuffles."
          title="Keep book order in Part 1"
        />
        <Row
          control={
            <Toggle
              checked={sp.compRequirePerfectPass}
              label="Require perfect group pass"
              onChange={(v) => updatePlan({ compRequirePerfectPass: v })}
            />
          }
          note="A group only advances once every word in it goes right cleanly. Off, you move through even after a miss."
          title="Require perfect group pass"
        />
        {sp.compRequirePerfectPass ? (
          <>
            <Row
              note="What happens when you miss a word inside a Part 1 group."
              title="On a miss in Part 1"
            >
              <Segmented
                label="Comprehensive Quiz miss policy"
                onChange={(v) => updatePlan({ compRestartPolicy: v })}
                options={RESTART_OPTIONS}
                value={sp.compRestartPolicy}
              />
            </Row>
            {sp.compRestartPolicy === "checkpoint" ? (
              <>
                <Row
                  control={
                    <NumberInput
                      label="Checkpoint stretch size"
                      max={25}
                      min={2}
                      onChange={(v) => updatePlan({ compCheckpointSegment: v })}
                      suffix="words"
                      value={sp.compCheckpointSegment}
                    />
                  }
                  note="A miss sends you back to the start of the current stretch (default 5)."
                  title="Checkpoint size"
                />
                <Row
                  control={
                    <NumberInput
                      label="Minimum group size for checkpoints"
                      max={50}
                      min={2}
                      onChange={(v) => updatePlan({ compCheckpointMinGroup: v })}
                      suffix="words"
                      value={sp.compCheckpointMinGroup}
                    />
                  }
                  note="Groups smaller than this restart from word 1 (default 6)."
                  title="Minimum group for checkpoints"
                />
              </>
            ) : null}
            {sp.compRestartPolicy === "step-back" ? (
              <Row
                control={
                  <NumberInput
                    label="Step back words"
                    max={15}
                    min={1}
                    onChange={(v) => updatePlan({ compRestartStepBack: v })}
                    suffix="words"
                    value={sp.compRestartStepBack}
                  />
                }
                note="How many words to step back after a miss."
                title="Step back distance"
              />
            ) : null}
            <Row
              control={
                <NumberInput
                  label="Auto-pass after failed attempts"
                  max={20}
                  min={0}
                  onChange={(v) => updatePlan({ compMaxGroupAttempts: v })}
                  suffix="0 = off"
                  value={sp.compMaxGroupAttempts}
                />
              }
              note="Safeguard: automatically advance a group after this many failed attempts."
              title="Max attempts per group"
            />
          </>
        ) : null}
        {sp.compIncludeSRS ? (
          <>
            <Row
              control={
                <NumberInput
                  label="Right answers to retire in Part 2"
                  max={5}
                  min={1}
                  onChange={(v) => updatePlan({ compSrsRetireAt: v })}
                  suffix="rungs"
                  value={sp.compSrsRetireAt}
                />
              }
              note="How many spaced right answers a missed word needs to leave Part 2 (default 3)."
              title="Part 2 retire rungs"
            />
            <Row
              control={
                <NumberInput
                  label="Set aside for relearning after misses"
                  max={10}
                  min={0}
                  onChange={(v) => updatePlan({ compRelearnAfterMisses: v })}
                  suffix="0 = never"
                  value={sp.compRelearnAfterMisses}
                />
              }
              note="Let a stubborn word go and flag it for relearning after this many Part 2 misses (default 3)."
              title="Relearn cutoff"
            />
          </>
        ) : null}
      </TaskGroup>

      <TaskGroup title="Adaptive Review Quiz" summary={`${REVIEW_MODE_OPTIONS.find(option => option.value === sp.revMode)?.label} · ${sp.revTargetWords} words`}>
        <Row
          note="How the daily review runs over your selected words. Applies to new review runs."
          title="Algorithm"
        >
          <Segmented
            label="Adaptive Review algorithm"
            onChange={(v) => updatePlan({ revMode: v })}
            options={REVIEW_MODE_OPTIONS}
            value={sp.revMode}
          />
        </Row>
        <Row note="Base direction for review questions." title="Question direction">
          <Segmented
            label="Adaptive Review direction"
            onChange={(v) => updatePlan({ revDirection: v })}
            options={DIRECTION_OPTIONS}
            value={sp.revDirection}
          />
        </Row>
        <Row
          control={
            <NumberInput
              label="Flipped question share"
              max={100}
              min={0}
              onChange={(v) => updatePlan({ revFlippedPercent: v })}
              step={5}
              suffix="%"
              value={sp.revFlippedPercent}
            />
          }
          note="Share of review questions randomly flipped to the opposite direction (default 15%)."
          title="Flipped questions"
        />
        <Row
          control={
            <NumberInput
              label="Target words per review"
              max={120}
              min={10}
              onChange={(v) => updatePlan({ revTargetWords: v })}
              suffix="words"
              value={sp.revTargetWords}
            />
          }
          note="How many distinct words each review picks (default 55)."
          title="Words per review"
        >
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <label className="grid gap-1 text-muted-foreground text-xs">
              <span>Weak / overdue</span>
              <input
                className="h-9 min-w-0 rounded-md border border-border bg-background px-2.5 text-foreground text-sm tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring"
                max={120}
                min={0}
                onChange={(e) => updatePlan({ revWeakTarget: Math.max(0, Math.min(120, Math.round(Number(e.target.value)) || 0)) })}
                type="number"
                value={sp.revWeakTarget}
              />
            </label>
            <label className="grid gap-1 text-muted-foreground text-xs">
              <span>Developing</span>
              <input
                className="h-9 min-w-0 rounded-md border border-border bg-background px-2.5 text-foreground text-sm tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring"
                max={120}
                min={0}
                onChange={(e) => updatePlan({ revDevelopingTarget: Math.max(0, Math.min(120, Math.round(Number(e.target.value)) || 0)) })}
                type="number"
                value={sp.revDevelopingTarget}
              />
            </label>
            <label className="grid gap-1 text-muted-foreground text-xs">
              <span>Mastered</span>
              <input
                className="h-9 min-w-0 rounded-md border border-border bg-background px-2.5 text-foreground text-sm tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring"
                max={120}
                min={0}
                onChange={(e) => updatePlan({ revMasteredTarget: Math.max(0, Math.min(120, Math.round(Number(e.target.value)) || 0)) })}
                type="number"
                value={sp.revMasteredTarget}
              />
            </label>
          </div>
        </Row>
        <Row
          control={
            <Toggle
              checked={sp.revAdaptiveQuotas}
              label="Adaptive tier quotas"
              onChange={(v) => updatePlan({ revAdaptiveQuotas: v })}
            />
          }
          note="Lean toward older words after a strong review and toward weaker ones after a rough review."
          title="Adaptive tier quotas"
        />
        <Row
          control={
            <NumberInput
              label="Max consecutive reviews"
              max={10}
              min={1}
              onChange={(v) => updatePlan({ revMaxConsecutive: v })}
              suffix="in a row"
              value={sp.revMaxConsecutive}
            />
          }
          note="A word picked this many reviews running sits the next one out (default 3)."
          title="Cooldown after repeated picks"
        />
        <Row title="Target recall" note="A word becomes due when estimated recall falls to this level. Higher targets bring words back sooner.">
          <Segmented label="Target recall" value={sp.retentionPercent}
            options={[80, 85, 90, 95].map(value => ({ value, label: value + "%" }))}
            onChange={retentionPercent => updatePlan({ retentionPercent })} />
        </Row>
        {revHasPass ? (
          <>
            <Row
              control={
                <NumberInput
                  label="Review Part 1 group size"
                  max={50}
                  min={0}
                  onChange={(v) => updatePlan({ revBaseGroupSize: v })}
                  suffix="0 = all"
                  value={sp.revBaseGroupSize}
                />
              }
              note="0 runs one straight pass through the whole review; set a number to split Part 1 into groups."
              title="Part 1 group size"
            />
            {sp.revBaseGroupSize > 0 ? (
              <Row
                control={
                  <Toggle
                    checked={sp.revCumulativeGrouping}
                    label="Cumulative grouping in review"
                    onChange={(v) => updatePlan({ revCumulativeGrouping: v })}
                  />
                }
                note="Merge review groups cumulatively like the Comprehensive Quiz."
                title="Cumulative grouping"
              />
            ) : null}
            <Row
              control={
                <Toggle
                  checked={sp.revRequirePerfectPass}
                  label="Require perfect pass in review"
                  onChange={(v) => updatePlan({ revRequirePerfectPass: v })}
                />
              }
              note="Off, misses don't rewind Part 1."
              title="Require perfect Part 1 pass"
            />
            {sp.revRequirePerfectPass ? (
              <>
                <Row note="What happens on a miss during Part 1 of the review." title="On a miss in Part 1">
                  <Segmented
                    label="Adaptive Review miss policy"
                    onChange={(v) => updatePlan({ revRestartPolicy: v })}
                    options={RESTART_OPTIONS}
                    value={sp.revRestartPolicy}
                  />
                </Row>
                {sp.revRestartPolicy === "step-back" ? (
                  <Row
                    control={
                      <NumberInput
                        label="Review step back words"
                        max={15}
                        min={1}
                        onChange={(v) => updatePlan({ revRestartStepBack: v })}
                        suffix="words"
                        value={sp.revRestartStepBack}
                      />
                    }
                    note="How many words to step back on a miss (default 2)."
                    title="Step back distance"
                  />
                ) : null}
                {sp.revRestartPolicy === "checkpoint" ? (
                  <Row
                    control={
                      <NumberInput
                        label="Review checkpoint size"
                        max={25}
                        min={2}
                        onChange={(v) => updatePlan({ revCheckpointSegment: v })}
                        suffix="words"
                        value={sp.revCheckpointSegment}
                      />
                    }
                    note="Stretch size for checkpoints (default 5)."
                    title="Checkpoint size"
                  />
                ) : null}
                <Row
                  control={
                    <NumberInput
                      label="Max attempts in review Part 1"
                      max={20}
                      min={0}
                      onChange={(v) => updatePlan({ revMaxGroupAttempts: v })}
                      suffix="0 = off"
                      value={sp.revMaxGroupAttempts}
                    />
                  }
                  note="Auto-advance Part 1 after this many misses/restarts."
                  title="Max attempts"
                />
              </>
            ) : null}
          </>
        ) : null}
        {revHasSrs ? (
          <>
            <Row
              control={
                <NumberInput
                  label="Right answers to retire in review spaced part"
                  max={5}
                  min={1}
                  onChange={(v) => updatePlan({ revSrsRetireAt: v })}
                  suffix="rungs"
                  value={sp.revSrsRetireAt}
                />
              }
              note="Right answers needed for a word to leave the spaced part (default 1)."
              title="Spaced retire rungs"
            />
            <Row
              control={
                <NumberInput
                  label="Review relearn cutoff"
                  max={10}
                  min={0}
                  onChange={(v) => updatePlan({ revRelearnAfterMisses: v })}
                  suffix="0 = never"
                  value={sp.revRelearnAfterMisses}
                />
              }
              note="Set a word aside for relearning after this many misses in the spaced part (default 0)."
              title="Relearn cutoff"
            />
          </>
        ) : null}
      </TaskGroup>

      <TaskGroup title="Grammar Practice" summary={`${sp.grammarQuestions} questions · ${settings.threeTries ? "Three tries" : "One try"}`}>
        <Row title="Questions per session" note="New sessions use up to this many questions, balanced across exercise types. A session you resume keeps its original questions.">
          <Segmented label="Questions per session" value={sp.grammarQuestions}
            options={[5, 10, 15, 20, 30, 45, 60].map(value => ({ value, label: String(value) }))}
            onChange={grammarQuestions => updatePlan({ grammarQuestions })} />
        </Row>
        <Row title="Three tries" note="Show hints before revealing the answer. This also changes the Three tries setting for other quizzes."
          control={<Toggle label="Three tries for grammar and other quizzes" checked={settings.threeTries} onChange={threeTries => update({ threeTries })} />} />
        <Row title="Expand answer breakdowns" note="Show the full explanation after each answer. Turn this off to open explanations on demand."
          control={<Toggle label="Expand answer breakdowns" checked={sp.grammarExpandBreakdown} onChange={grammarExpandBreakdown => updatePlan({ grammarExpandBreakdown })} />} />
      </TaskGroup>

      <TaskGroup title="Schedule" summary={sp.allowMultipleStudyDays ? "Auto-advance" : "One study day at a time"}>
        <Row
          control={
            <Toggle
              checked={sp.allowMultipleStudyDays}
              label="Allow multiple study days per day"
              onChange={(v) => updatePlan({ allowMultipleStudyDays: v })}
            />
          }
          note="Automatically open the next study day as soon as today's quizzes finish, without waiting for tomorrow."
          title="Auto-advance to next study day"
        />
      </TaskGroup>
      <div className="rounded-lg border border-border">
        <Row
          control={
            <button
              className={SMALL_BUTTON}
              disabled={planIsDefault}
              onClick={() => update({ studyPlan: { ...DEFAULT_STUDY_PLAN_PREFS } })}
              type="button"
            >
              Reset
            </button>
          }
          note="Reset task options on this browser. Your progress and the shared Three tries setting stay the same."
          title="Today's Tasks defaults"
        />
      </div>
    </div>
  );
}
