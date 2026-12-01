import { useEffect, useState } from "react";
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
  const stateOf = (i: number): StepState => (next === -1 || i < next ? "done" : i === next && share > 0 ? "active" : "pending");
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

function QuizRail({ bar }: { bar: HTMLElement }) {
  const r = useReading(bar);
  return <StepRail label={`${Math.round(r.share * 100)}%`} marks={QUARTERS} share={r.share} />;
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
