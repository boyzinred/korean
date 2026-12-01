import { animate } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { StepNode, type StepState } from "@/components/kokonutui/currency-transfer";
import { cn } from "@/lib/utils";
import { mount } from "./mount";

/* Progress as Kokonut's step rail (Currency Transfer: a rail that fills
   from step to step, done steps checked, the current one turning). It
   replaces the pages' bars, which stay in the page, hidden, and keep being
   written by the page's own script:

     .exercise .progress[role=progressbar]   a quiz: four quarter marks and
                                             the share done
     .today-meter[role=progressbar]          Today's Tasks: one step per quiz
     .task-bar[role=progressbar]             one task's progress */

interface Reading {
  share: number;
  now: number;
  max: number;
}

function read(bar: HTMLElement): Reading {
  const max = Number(bar.getAttribute("aria-valuemax")) || 0;
  const now = Number(bar.getAttribute("aria-valuenow")) || 0;
  const fill = bar.querySelector<HTMLElement>(":scope > div, :scope > span");
  const width = fill ? Number.parseFloat(fill.style.width) : Number.NaN;
  const share = Number.isFinite(width) ? width / 100 : max ? now / max : 0;
  return { share: Math.max(0, Math.min(1, share)), now, max };
}

function useReading(bar: HTMLElement) {
  const [reading, setReading] = useState(() => read(bar));
  useEffect(() => {
    const sync = () => setReading(read(bar));
    const watch = new MutationObserver(sync);
    watch.observe(bar, { attributes: true, subtree: true, attributeFilter: ["aria-valuenow", "aria-valuemax", "style"] });
    return () => watch.disconnect();
  }, [bar]);
  return reading;
}

/* A rail that fills to `share`, with a node at each milestone (shares
   between 0 and 1, the last one 1): checked once passed, turning while it
   is the next one up, an empty ring after that. */
export function StepRail({
  share,
  marks,
  label,
  compact = false,
}: {
  share: number;
  marks: number[];
  label?: string;
  compact?: boolean;
}) {
  const next = marks.findIndex((m) => share < m - 1e-9);
  /* No turning arc: a node is done or still to come. */
  const stateOf = (i: number): StepState => (next === -1 || i < next ? "done" : "pending");
  return (
    <div className={cn("flex items-center gap-3", compact ? "py-0.5" : "py-1.5")}>
      <div className="relative h-5 min-w-0 flex-1">
        <div className="absolute inset-x-0 top-1/2 h-[1.5px] -translate-y-1/2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
          <div
            className="h-full origin-left bg-zinc-900 transition-transform duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none dark:bg-zinc-100"
            style={{ transform: `scaleX(${share})` }}
          />
        </div>
        {marks.map((m, i) => (
          <span
            className="absolute top-1/2 -translate-x-full -translate-y-1/2 rounded-full bg-background"
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed milestones
            key={i}
            style={{ left: `${m * 100}%` }}
          >
            <StepNode state={stateOf(i)} />
          </span>
        ))}
      </div>
      {label ? <span className="shrink-0 font-medium text-sm text-zinc-500 tabular-nums dark:text-zinc-400">{label}</span> : null}
    </div>
  );
}

const QUARTERS = [0.25, 0.5, 0.75, 1];

/* Where the quiz is, in words: the page's own count line ("Question 3 of
   36", "Word 2 of 12 · …") when it has one, else the bar's own numbers. */
function positionText(bar: HTMLElement, r: Reading) {
  const live = bar.closest(".live, .exercise-body, .exercise") ?? bar.parentElement;
  const count = live?.querySelector<HTMLElement>(".status .count, #count, [id^=question-number]");
  const text = (count?.textContent ?? "").trim();
  const nums = text.match(/(\d+)\s*(?:of|\/)\s*(\d+)/);
  if (nums) return { at: `${nums[1]} / ${nums[2]}`, note: text.replace(nums[0], "").replace(/^[\s·:-]+|[\s·:-]+$/g, "").replace(/^(Question|Word)$/i, "") };
  if (r.max && r.max !== 100) return { at: `${Math.min(r.now + 1, r.max)} / ${r.max}`, note: "" };
  return { at: text, note: "" };
}

/* The group the quiz is in, from its group line ("Group 2 of 8 · … · word
   3 of 5"), when it builds up in groups or checkpoints. */
interface GroupAt {
  index: number;
  count: number;
  pos: number;
  size: number;
}
function groupOf(bar: HTMLElement): GroupAt | null {
  const live = bar.closest(".live, .exercise-body, .exercise");
  const text = live?.querySelector(".group-note")?.textContent ?? "";
  const g = text.match(/Group (\d+) of (\d+)/i);
  const w = text.match(/word (\d+) of (\d+)/i);
  if (!g || !w || Number(g[2]) < 2) return null;
  return { index: Number(g[1]), count: Number(g[2]), pos: Number(w[1]), size: Number(w[2]) };
}

/* A quiz's progress: a plain rail and a marker that springs to where the
   quiz is. A right answer nudges it forward, a miss knocks it back a little
   (and the rail itself goes back wherever the quiz does, as a spaced run
   can), so it moves with the answers instead of spinning.

   Popped out, a quiz that builds up in groups shows the group it is in;
   finishing a group swings the rail out to the whole quiz for a moment,
   then back to the next group. */
function QuizRail({ bar }: { bar: HTMLElement }) {
  const r = useReading(bar);
  const knob = useRef<HTMLSpanElement>(null);
  const [mood, setMood] = useState<"" | "good" | "bad">("");
  const [group, setGroup] = useState<GroupAt | null>(() => groupOf(bar));
  const [popout, setPopout] = useState(() => Boolean(bar.closest(".is-popout")));
  const [overall, setOverall] = useState(false);
  const lastGroup = useRef(group?.index ?? 0);
  useEffect(() => {
    const live = bar.closest(".live, .exercise-body, .exercise");
    const exercise = bar.closest(".exercise");
    const note = live?.querySelector(".group-note");
    const watchers: MutationObserver[] = [];
    if (note) {
      const w = new MutationObserver(() => setGroup(groupOf(bar)));
      w.observe(note, { childList: true, characterData: true, subtree: true });
      watchers.push(w);
    }
    if (exercise) {
      const w = new MutationObserver(() => setPopout(exercise.classList.contains("is-popout")));
      w.observe(exercise, { attributes: true, attributeFilter: ["class"] });
      watchers.push(w);
    }
    return () => {
      for (const w of watchers) w.disconnect();
    };
  }, [bar]);
  useEffect(() => {
    if (!group) return;
    if (group.index > lastGroup.current && popout) {
      setOverall(true);
      const t = window.setTimeout(() => setOverall(false), 1700);
      lastGroup.current = group.index;
      return () => window.clearTimeout(t);
    }
    lastGroup.current = group.index;
    return undefined;
  }, [group, popout]);
  useEffect(() => {
    const live = bar.closest(".live, .exercise-body, .exercise");
    const feedback = live?.querySelector<HTMLElement>(".feedback");
    if (!feedback) return;
    let last = "";
    const watch = new MutationObserver(() => {
      const bad = feedback.classList.contains("bad");
      const good = feedback.classList.contains("good");
      const now = bad ? "bad" : good ? "good" : "";
      if (now === last) return;
      last = now;
      setMood(now);
      const el = knob.current;
      if (!el || !now || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      animate(el, { x: now === "good" ? [0, 6, 0] : [0, -10, 3, 0] }, { duration: now === "good" ? 0.35 : 0.5, ease: "easeOut" });
    });
    watch.observe(feedback, { attributes: true, attributeFilter: ["class"] });
    return () => watch.disconnect();
  }, [bar]);
  const focusGroup = Boolean(popout && group && !overall);
  const share = focusGroup && group ? (group.pos - 1) / group.size : r.share;
  const pos = positionText(bar, r);
  const tone = mood === "bad" ? "bg-warn" : "bg-fill";
  const left = focusGroup && group ? `${group.pos} / ${group.size}` : pos.at;
  const right = overall && group
    ? `Group ${group.index - 1} done · ${Math.round(r.share * 100)}% of the quiz`
    : focusGroup && group
      ? `Group ${group.index} of ${group.count} · ${Math.round(r.share * 100)}% overall`
      : `${pos.note ? `${pos.note} · ` : ""}${Math.round(r.share * 100)}% done`;
  return (
    <div className={cn("flex items-center gap-3 py-1.5 transition-opacity duration-300", overall && "ui-rail-overall")}>
      <span className="shrink-0 font-semibold text-sm text-zinc-900 tabular-nums dark:text-zinc-100">{left}</span>
      <div className="relative mx-2 h-4 min-w-0 flex-1">
        <div className={cn("absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 overflow-hidden rounded-[3px] bg-zinc-200 transition-[height] duration-300 dark:bg-zinc-800", overall && "h-2.5")}>
          <div
            className={cn("h-full origin-left transition-[transform,background-color] duration-700 ease-[cubic-bezier(0.34,1.4,0.64,1)] motion-reduce:transition-none", tone)}
            style={{ transform: `scaleX(${share})` }}
          />
        </div>
        <span
          className="absolute top-1/2 -ml-2 d-block size-4 -translate-y-1/2 transition-[left] duration-700 ease-[cubic-bezier(0.34,1.4,0.64,1)] motion-reduce:transition-none"
          style={{ left: `${share * 100}%` }}
        >
          <span className={cn("d-block size-4 rounded-[4px] ring-2 ring-background transition-colors duration-300", tone)} ref={knob} />
        </span>
      </div>
      <span className="shrink-0 text-sm text-zinc-500 tabular-nums dark:text-zinc-400">{right}</span>
    </div>
  );
}

function TodayRail({ bar }: { bar: HTMLElement }) {
  const r = useReading(bar);
  const total = Math.max(1, r.max);
  /* One node per quiz of the day; the summary beside it already counts. */
  return <StepRail marks={Array.from({ length: total }, (_, i) => (i + 1) / total)} share={r.now / total} />;
}

function TaskRail({ bar }: { bar: HTMLElement }) {
  const r = useReading(bar);
  return <StepRail compact label={`${Math.round(r.share * 100)}%`} marks={QUARTERS} share={r.share} />;
}

const SELECTOR = ".exercise .progress[role=progressbar], .today-meter[role=progressbar], .task-bar[role=progressbar]";

export function enhanceProgress(root: ParentNode) {
  root.querySelectorAll<HTMLElement>(SELECTOR).forEach((bar) => {
    if (bar.dataset.uiRail) return;
    bar.dataset.uiRail = "1";
    const host = document.createElement("div");
    host.className = "ui-progress";
    bar.insertAdjacentElement("afterend", host);
    bar.classList.add("ui-progress-source");
    const node = bar.classList.contains("today-meter") ? (
      <TodayRail bar={bar} />
    ) : bar.classList.contains("task-bar") ? (
      <TaskRail bar={bar} />
    ) : (
      <QuizRail bar={bar} />
    );
    mount(host, node);
  });
}
