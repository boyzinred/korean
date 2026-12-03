import { BookOpen, CalendarDays, Clock3, Flame, ListChecks, Star, Target } from "lucide-react";
import { type ReactNode, useState } from "react";
import ActivityTerrain from "@/components/kokonutui/activity-terrain";
import WidgetGrid, { type WidgetGridItem, type WidgetLayoutItem, type WidgetSize } from "@/components/kokonutui/bento-grid";
import { cn } from "@/lib/utils";
import { remember, siblingRoot, useHostData } from "./bridge";
import { mount } from "./mount";

/* The home page's dashboard, drawn with Kokonut:
     #dashTiles    the stat tiles → Widget Grid (drag to reorder, resize
                   from the corner; the layout is kept on this browser)
     #dashHeatmap  the 26-week activity grid → Activity Terrain
     #dashNotice   the dashboard's notices → the profile badge's
                   Notification Stack (islands/site-nav.tsx)
   index.html writes each one's data with uiData() and keeps its own HTML
   underneath as the fallback. */

/* ---- stat widgets --------------------------------------------------------- */

interface Day {
  /** YYYY-MM-DD */
  d: string;
  answers: number;
  questions: number;
  right: number;
  ms: number;
}

interface Tile {
  id: string;
  label: string;
  value: string;
  note: string;
  /** Recent days, oldest first: bars, a line (0–1 shares) or studied dots. */
  series?: number[];
  kind?: "bars" | "line" | "dots" | "meter";
  /** For a meter: the share filled, 0–1. */
  share?: number;
  /** For a time series: what it counts, and the last 90 days of the log
      (oldest first), so the widget can show 7, 30 or 90 of them. */
  metric?: "studied" | "minutes" | "answers" | "accuracy";
  days?: Day[];
}

const ICONS: Record<string, ReactNode> = {
  streak: <Flame className="size-3.5" />,
  days: <CalendarDays className="size-3.5" />,
  time: <Clock3 className="size-3.5" />,
  questions: <ListChecks className="size-3.5" />,
  accuracy: <Target className="size-3.5" />,
  words: <Star className="size-3.5" />,
  grammar: <BookOpen className="size-3.5" />,
};
const SPANS: Record<string, number> = { streak: 2, days: 2, time: 2, questions: 3, accuracy: 3, words: 3, grammar: 3 };
const LAYOUT_KEY = "korean.dashboard.widgets";
const SPLIT_KEY = "korean.dashboard.splits";

/* ---- time splits ----------------------------------------------------------
   Each time-series widget shows the last 7, 30 or 90 days (kept per widget
   on this browser). 7 and 30 are day by day; 90 is week by week, so its bars
   stay wide enough to read and to point at. */

const SPLITS = [
  { id: "7", label: "7D", days: 7, week: false },
  { id: "30", label: "30D", days: 30, week: false },
  { id: "90", label: "90D", days: 90, week: true },
] as const;
type SplitId = (typeof SPLITS)[number]["id"];

interface Point {
  label: string;
  /** null: nothing to show (no questions, for accuracy). */
  value: number | null;
  answers: number;
  questions: number;
  right: number;
  ms: number;
  days: number;
}

const dateOf = (d: string) => new Date(`${d}T12:00:00`);
const dayLabel = (d: string) => dateOf(d).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
const shortLabel = (d: string) => dateOf(d).toLocaleDateString(undefined, { month: "short", day: "numeric" });

function valueOf(metric: Tile["metric"], p: { answers: number; questions: number; right: number; ms: number }) {
  if (metric === "minutes") return Math.round(p.ms / 60000);
  if (metric === "answers") return p.answers;
  if (metric === "accuracy") return p.questions ? p.right / p.questions : null;
  return p.answers > 0 ? 1 : 0;
}

function pointsFor(days: Day[], metric: Tile["metric"], split: (typeof SPLITS)[number]): Point[] {
  const span = days.slice(-split.days);
  const groups: Day[][] = [];
  if (split.week && metric !== "studied") {
    /* Weeks counted back from today, so the last bar is the latest 7 days. */
    for (let end = span.length; end > 0; end -= 7) groups.unshift(span.slice(Math.max(0, end - 7), end));
  } else span.forEach((day) => groups.push([day]));
  return groups.map((group) => {
    const sum = group.reduce(
      (acc, day) => ({ answers: acc.answers + day.answers, questions: acc.questions + day.questions, right: acc.right + day.right, ms: acc.ms + day.ms }),
      { answers: 0, questions: 0, right: 0, ms: 0 }
    );
    const label = group.length > 1 ? `${shortLabel(group[0].d)} – ${shortLabel(group[group.length - 1].d)}` : dayLabel(group[0].d);
    return { ...sum, days: group.length, label, value: valueOf(metric, sum) };
  });
}

function fmtMinutes(min: number) {
  if (min < 60) return `${min}m`;
  return `${Math.floor(min / 60)}h ${String(min % 60).padStart(2, "0")}m`;
}

function describe(metric: Tile["metric"], p: Point) {
  if (metric === "minutes") return p.ms ? fmtMinutes(Math.round(p.ms / 60000)) : "No study";
  if (metric === "answers") return p.answers ? `${p.answers.toLocaleString()} answered` : "No questions";
  if (metric === "accuracy") return p.questions ? `${Math.round((p.right / p.questions) * 100)}% · ${p.right}/${p.questions} first tries` : "No questions";
  return p.answers ? `Studied · ${p.answers.toLocaleString()} answered` : "Not studied";
}

/* The headline over the shown days. */
function headline(tile: Tile, days: Day[], split: (typeof SPLITS)[number]) {
  const span = days.slice(-split.days);
  const total = span.reduce(
    (acc, day) => ({ answers: acc.answers + day.answers, questions: acc.questions + day.questions, right: acc.right + day.right, ms: acc.ms + day.ms, studied: acc.studied + (day.answers ? 1 : 0) }),
    { answers: 0, questions: 0, right: 0, ms: 0, studied: 0 }
  );
  const within = `last ${split.days} days`;
  if (tile.metric === "minutes") {
    const min = Math.round(total.ms / 60000);
    return { value: fmtMinutes(min), note: total.studied ? `${fmtMinutes(Math.round(min / total.studied))} a study day · ${within}` : within };
  }
  if (tile.metric === "answers") return { value: total.answers.toLocaleString(), note: `${total.questions.toLocaleString()} first tries · ${within}` };
  if (tile.metric === "accuracy") {
    return { value: total.questions ? `${Math.round((total.right / total.questions) * 100)}%` : "—", note: `of ${total.questions.toLocaleString()} questions · ${within}` };
  }
  /* The streak is the streak; the dots say how the shown days went. */
  return { value: tile.value, note: `${tile.note} · ${total.studied} of ${split.days} days` };
}

function useSplit(id: string): [SplitId, (next: SplitId) => void] {
  const read = (): SplitId => {
    try {
      const saved = (JSON.parse(remember(SPLIT_KEY) || "{}") || {})[id];
      return SPLITS.some((s) => s.id === saved) ? saved : "30";
    } catch {
      return "30";
    }
  };
  const [split, setSplit] = useState<SplitId>(read);
  return [
    split,
    (next) => {
      setSplit(next);
      try {
        const all = JSON.parse(remember(SPLIT_KEY) || "{}") || {};
        all[id] = next;
        remember(SPLIT_KEY, JSON.stringify(all));
      } catch {
        // Kept for this visit.
      }
    },
  ];
}

function SplitTabs({ value, onChange }: { value: SplitId; onChange: (next: SplitId) => void }) {
  return (
    <div
      aria-label="Time span"
      className="flex shrink-0 rounded-md bg-zinc-100 p-0.5 dark:bg-zinc-800"
      onPointerDown={(event) => event.stopPropagation()}
      role="radiogroup"
    >
      {SPLITS.map((split) => (
        <button
          aria-checked={split.id === value}
          className={cn(
            "rounded-sm px-1.5 py-0.5 font-medium text-[11px] tabular-nums leading-4 outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-ring",
            split.id === value ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-950 dark:text-zinc-50" : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
          )}
          key={split.id}
          onClick={() => onChange(split.id)}
          role="radio"
          type="button"
        >
          {split.label}
        </button>
      ))}
    </div>
  );
}

/* One chart for every time series: it fills the room it is given, and
   pointing at a bar, dot or stretch of line shows that day's (or week's)
   numbers. */
function SeriesChart({ points, kind, metric }: { points: Point[]; kind: "bars" | "line" | "dots"; metric: Tile["metric"] }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...points.map((p) => p.value ?? 0));
  const last = points.length - 1;
  const shown = hover ?? null;
  const tip =
    shown !== null ? (
      <div
        className="pointer-events-none absolute -top-1 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-md bg-zinc-900 px-2 py-1 text-[11px] text-white leading-4 shadow-md dark:bg-zinc-100 dark:text-zinc-900"
        style={{ left: `${points.length > 1 ? (shown / last) * 100 : 50}%`, ...(shown / Math.max(1, last) > 0.8 ? { transform: "translate(-90%, -100%)" } : shown / Math.max(1, last) < 0.2 ? { transform: "translate(-10%, -100%)" } : {}) }}
      >
        <span className="font-medium">{points[shown].label}</span>
        <span className="opacity-70"> · {describe(metric, points[shown])}</span>
      </div>
    ) : null;

  if (kind === "dots") {
    return (
      <div className="relative" onPointerLeave={() => setHover(null)}>
        {tip}
        <div className={cn("flex flex-wrap", points.length > 30 ? "gap-[3px]" : "gap-1")}>
          {points.map((p, i) => (
            <span
              className={cn(
                "rounded-full transition-transform duration-100",
                points.length > 30 ? "size-2" : "size-3",
                p.value ? "bg-(--wg-accent)" : "bg-zinc-200 dark:bg-zinc-800",
                hover === i && "scale-150"
              )}
              // biome-ignore lint/suspicious/noArrayIndexKey: a fixed run of days
              key={i}
              onPointerEnter={() => setHover(i)}
            />
          ))}
        </div>
      </div>
    );
  }

  if (kind === "line") {
    const known = points.map((p, i) => ({ v: p.value, i })).filter((p): p is { v: number; i: number } => p.v !== null);
    const x = (i: number) => (points.length > 1 ? (i / last) * 100 : 50);
    /* Scaled to the shares shown (down to the nearest 10%), so a week
       between 70% and 90% is not a flat line along the top. */
    const lo = known.length ? Math.max(0, Math.floor((Math.min(...known.map((p) => p.v)) - 0.05) * 10) / 10) : 0;
    const y = (v: number) => 6 + (1 - (v - lo) / Math.max(0.1, 1 - lo)) * 88;
    return (
      <div className="relative h-full min-h-0 w-full" onPointerLeave={() => setHover(null)}>
        {tip}
        <svg aria-hidden="true" className="absolute inset-0 h-full w-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 100 100">
          <line stroke="currentColor" strokeOpacity={0.12} strokeWidth={1} vectorEffect="non-scaling-stroke" x1={0} x2={100} y1={y((1 + lo) / 2)} y2={y((1 + lo) / 2)} />
          {known.length > 1 ? (
            <polyline
              fill="none"
              points={known.map((p) => `${x(p.i)},${y(p.v)}`).join(" ")}
              stroke="var(--wg-accent)"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.75}
              vectorEffect="non-scaling-stroke"
            />
          ) : null}
          {shown !== null ? <line stroke="currentColor" strokeOpacity={0.3} strokeWidth={1} vectorEffect="non-scaling-stroke" x1={x(shown)} x2={x(shown)} y1={0} y2={100} /> : null}
        </svg>
        {known.map((p) => (
          <span
            className={cn("absolute size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-(--wg-accent)", hover === p.i ? "scale-[2]" : known.length > 30 && "opacity-0")}
            key={p.i}
            style={{ left: `${x(p.i)}%`, top: `${y(p.v)}%` }}
          />
        ))}
        {/* Hover strips, one per point. */}
        <div className="absolute inset-0 flex">
          {points.map((_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: a fixed run of days
            <span className="h-full flex-1" key={i} onPointerEnter={() => setHover(i)} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full min-h-0 w-full" onPointerLeave={() => setHover(null)}>
      {tip}
      <div aria-hidden="true" className={cn("flex h-full items-end", points.length > 14 ? "gap-px" : "gap-[3px]")}>
        {points.map((p, i) => (
          <span
            className="flex h-full min-w-0 flex-1 items-end"
            // biome-ignore lint/suspicious/noArrayIndexKey: a fixed run of days
            key={i}
            onPointerEnter={() => setHover(i)}
          >
            <span
              className={cn(
                "d-block w-full rounded-t-[3px] transition-[opacity,height] duration-150",
                p.value ? "bg-(--wg-accent)" : "bg-zinc-200 dark:bg-zinc-800",
                hover !== null && hover !== i && "opacity-45"
              )}
              style={{ height: p.value ? `${Math.max(6, ((p.value ?? 0) / max) * 100)}%` : "3px" }}
            />
          </span>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-zinc-200 dark:bg-zinc-800" />
    </div>
  );
}

function Meter({ share }: { share: number }) {
  return (
    <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
      <div className="h-full rounded-full bg-(--wg-accent)" style={{ width: `${Math.round(Math.max(0, Math.min(1, share)) * 100)}%` }} />
    </div>
  );
}

function StatWidget({ tile, size }: { tile: Tile; size: WidgetSize }) {
  const big = size !== "s";
  const [splitId, setSplit] = useSplit(tile.id);
  const split = SPLITS.find((s) => s.id === splitId) ?? SPLITS[1];
  const series = tile.days && tile.days.length && tile.metric && tile.kind !== "meter";
  const top = series && tile.days ? headline(tile, tile.days, split) : { value: tile.value, note: tile.note };
  const points = series && tile.days ? pointsFor(tile.days, tile.metric, split) : [];
  return (
    <div className="flex h-full min-h-0 flex-col gap-2">
      <div className="flex min-w-0 items-start justify-between gap-2">
        <div className="min-w-0">
          <p className={cn("font-semibold text-zinc-900 tabular-nums leading-none tracking-tight dark:text-zinc-50", big ? "text-[30px]" : "text-[26px]")}>{top.value}</p>
          <p className="mt-1.5 line-clamp-1 text-[13px] text-zinc-500 leading-4 dark:text-zinc-400">{top.note}</p>
        </div>
        {series ? <SplitTabs onChange={setSplit} value={splitId} /> : null}
      </div>
      <div className={cn("flex min-h-0 flex-1 flex-col overflow-visible", tile.kind === "dots" || tile.kind === "meter" ? "justify-end" : "pt-2")}>
        {tile.kind === "meter" && tile.share !== undefined ? (
          <Meter share={tile.share} />
        ) : series ? (
          <SeriesChart kind={tile.kind === "line" ? "line" : tile.kind === "dots" ? "dots" : "bars"} metric={tile.metric} points={points} />
        ) : null}
      </div>
    </div>
  );
}

function StatsGrid({ host }: { host: HTMLElement }) {
  const tiles = useHostData<Tile[]>(host);
  if (!tiles || !tiles.length) return null;
  const items: WidgetGridItem[] = tiles.map((tile) => ({
    id: tile.id,
    title: tile.label,
    icon: ICONS[tile.id],
    defaultSpan: SPANS[tile.id] ?? 2,
    render: (size) => <StatWidget size={size} tile={tile} />,
  }));
  let saved: WidgetLayoutItem[] | undefined;
  try {
    saved = JSON.parse(remember(LAYOUT_KEY) || "null") || undefined;
  } catch {
    saved = undefined;
  }
  return (
    <WidgetGrid
      className="max-w-none [--wg-accent:var(--primary)]"
      defaultLayout={saved}
      items={items}
      onLayoutChange={(layout) => remember(LAYOUT_KEY, JSON.stringify(layout))}
      rowHeight={184}
    />
  );
}

/* ---- activity terrain ----------------------------------------------------- */

function Terrain({ host }: { host: HTMLElement }) {
  const data = useHostData<{ counts: number[]; end: string }>(host);
  if (!data || !data.counts.length) return null;
  const key = "korean.dashboard.terrainView";
  return (
    <ActivityTerrain
      className="max-w-none rounded-2xl"
      data={data.counts}
      defaultFlat={remember(key) !== "terrain"}
      endDate={data.end}
      key={data.end + data.counts.length}
      storageKey={key}
      title="Questions answered"
      unit={["question", "questions"]}
    />
  );
}

/* ---- notifications ----------------------------------------------------------
   The dashboard's notices (and Today's Tasks advice) are published for the
   profile badge's Notifications page (islands/site-nav.tsx), on every page,
   and the dashboard's own notice box is hidden. */

export interface Notice {
  id: string;
  kind: "error" | "offline" | "queue" | "advice" | "info";
  title: string;
  body: string;
  time?: string;
}
export const NOTICES_KEY = "korean.notices";

function publishNotices(host: HTMLElement) {
  const sync = () => {
    let list: Notice[] = [];
    try {
      list = JSON.parse(host.dataset.ui || "[]") || [];
    } catch {
      list = [];
    }
    try {
      localStorage.setItem(NOTICES_KEY, JSON.stringify({ at: Date.now(), list }));
    } catch {
      // Private mode: this page still shows them.
    }
    window.dispatchEvent(new CustomEvent("korean-notices", { detail: list }));
  };
  host.addEventListener("ui-data", sync);
  if (host.dataset.ui) sync();
}

export function mountDashboard() {
  const tiles = document.getElementById("dashTiles");
  if (tiles) mount(siblingRoot(tiles, "ui-dash-widgets"), <StatsGrid host={tiles} />);
  const heat = document.getElementById("dashHeatmap");
  if (heat) mount(siblingRoot(heat, "ui-dash-terrain"), <Terrain host={heat} />);
  const notice = document.getElementById("dashNotice");
  if (notice) {
    notice.classList.add("ui-replaced");
    publishNotices(notice);
  }
}
