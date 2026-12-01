import { BellRing, CalendarDays, Clock3, Flame, ListChecks, Star, Target, TriangleAlert, WifiOff } from "lucide-react";
import type { ReactNode } from "react";
import ActivityTerrain from "@/components/kokonutui/activity-terrain";
import WidgetGrid, { type WidgetGridItem, type WidgetLayoutItem, type WidgetSize } from "@/components/kokonutui/bento-grid";
import NotificationStack, { type StackNotification } from "@/components/kokonutui/notification-stack";
import { cn } from "@/lib/utils";
import { remember, siblingRoot, useHostData } from "./bridge";
import { mount } from "./mount";

/* The home page's dashboard, drawn with Kokonut:
     #dashTiles    the stat tiles → Widget Grid (drag to reorder, resize
                   from the corner; the layout is kept on this browser)
     #dashHeatmap  the 26-week activity grid → Activity Terrain
     #dashNotice   the dashboard's notices → Notification Stack
   index.html writes each one's data with uiData() and keeps its own HTML
   underneath as the fallback. */

/* ---- stat widgets --------------------------------------------------------- */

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
}

const ICONS: Record<string, ReactNode> = {
  streak: <Flame className="size-3.5" />,
  days: <CalendarDays className="size-3.5" />,
  time: <Clock3 className="size-3.5" />,
  questions: <ListChecks className="size-3.5" />,
  accuracy: <Target className="size-3.5" />,
  words: <Star className="size-3.5" />,
};
const SPANS: Record<string, number> = { streak: 2, days: 2, time: 2, questions: 3, accuracy: 3, words: 6 };
const LAYOUT_KEY = "korean.dashboard.widgets";

function Bars({ series, tall }: { series: number[]; tall: boolean }) {
  const max = Math.max(1, ...series);
  return (
    <div aria-hidden="true" className={cn("flex items-end gap-[3px]", tall ? "h-16" : "h-10")}>
      {series.map((v, i) => (
        <span
          className={cn("min-w-0 flex-1 rounded-[3px]", v ? "bg-(--wg-accent)" : "bg-zinc-200 dark:bg-zinc-800")}
          // biome-ignore lint/suspicious/noArrayIndexKey: a fixed run of days
          key={i}
          style={{ height: `${v ? Math.max(10, (v / max) * 100) : 8}%`, opacity: i === series.length - 1 ? 1 : 0.55 + (0.45 * i) / series.length }}
        />
      ))}
    </div>
  );
}

function Line({ series, tall }: { series: number[]; tall: boolean }) {
  const known = series.map((v, i) => ({ v, i })).filter((p) => p.v >= 0);
  if (known.length < 2) return null;
  const points = known.map(({ v, i }) => `${(i / (series.length - 1)) * 100},${(1 - v) * 30 + 1}`).join(" ");
  return (
    <svg aria-hidden="true" className={cn("w-full overflow-visible", tall ? "h-16" : "h-10")} preserveAspectRatio="none" viewBox="0 0 100 32">
      <polyline fill="none" points={points} stroke="var(--wg-accent)" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function Dots({ series }: { series: number[] }) {
  return (
    <div aria-hidden="true" className="flex flex-wrap gap-1">
      {series.map((v, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: a fixed run of days
        <span className={cn("size-3 rounded-full", v ? "bg-(--wg-accent)" : "bg-zinc-200 dark:bg-zinc-800")} key={i} />
      ))}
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
  const chart =
    tile.kind === "meter" && tile.share !== undefined ? (
      <Meter share={tile.share} />
    ) : tile.series && tile.series.length ? (
      tile.kind === "line" ? (
        <Line series={tile.series} tall={size === "l"} />
      ) : tile.kind === "dots" ? (
        <Dots series={size === "s" ? tile.series.slice(-7) : tile.series} />
      ) : (
        <Bars series={size === "s" ? tile.series.slice(-7) : tile.series} tall={size === "l"} />
      )
    ) : null;
  return (
    <div className="flex h-full flex-col justify-between gap-2">
      <div className="min-w-0">
        <p className={cn("font-semibold text-zinc-900 tabular-nums tracking-tight dark:text-zinc-50", big ? "text-3xl" : "text-2xl")}>{tile.value}</p>
        <p className={cn("mt-0.5 text-sm text-zinc-500 dark:text-zinc-400", size === "s" ? "line-clamp-2" : "line-clamp-1")}>{tile.note}</p>
      </div>
      {chart}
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
      rowHeight={168}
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

/* ---- notifications -------------------------------------------------------- */

interface Notice {
  id: string;
  kind: "error" | "offline" | "queue" | "advice" | "info";
  title: string;
  body: string;
  time?: string;
}

const NOTICE_ICON: Record<Notice["kind"], { icon: ReactNode; tone: string }> = {
  error: { icon: <TriangleAlert className="size-4" />, tone: "bg-warn text-on-warn" },
  offline: { icon: <WifiOff className="size-4" />, tone: "bg-warn text-on-warn" },
  queue: { icon: <Clock3 className="size-4" />, tone: "bg-fill text-on-fill" },
  advice: { icon: <CalendarDays className="size-4" />, tone: "bg-fill text-on-fill" },
  info: { icon: <BellRing className="size-4" />, tone: "bg-ink text-background" },
};
const DISMISSED_KEY = "korean.dashboard.dismissed";

function dismissedSet(): Set<string> {
  try {
    return new Set(JSON.parse(sessionStorage.getItem(DISMISSED_KEY) || "[]"));
  } catch {
    return new Set();
  }
}

function Notices({ host }: { host: HTMLElement }) {
  const list = useHostData<Notice[]>(host);
  const gone = dismissedSet();
  const shown = (list || []).filter((n) => !gone.has(n.id));
  if (!shown.length) return null;
  const notifications: StackNotification[] = shown.map((n) => ({
    id: n.id,
    app: n.kind === "advice" ? "Today's Tasks" : "Study log",
    title: n.title,
    body: n.body,
    time: n.time ?? "now",
    icon: (
      <span className={cn("flex size-8 items-center justify-center rounded-lg", NOTICE_ICON[n.kind].tone)}>
        {NOTICE_ICON[n.kind].icon}
      </span>
    ),
  }));
  return (
    <NotificationStack
      className="max-w-none"
      key={notifications.map((n) => n.id).join("|")}
      notifications={notifications}
      onDismiss={(id) => {
        const next = dismissedSet();
        next.add(id);
        try {
          sessionStorage.setItem(DISMISSED_KEY, JSON.stringify([...next]));
        } catch {
          // The card is gone for this view either way.
        }
      }}
    />
  );
}

export function mountDashboard() {
  const tiles = document.getElementById("dashTiles");
  if (tiles) mount(siblingRoot(tiles, "ui-dash-widgets"), <StatsGrid host={tiles} />);
  const heat = document.getElementById("dashHeatmap");
  if (heat) mount(siblingRoot(heat, "ui-dash-terrain"), <Terrain host={heat} />);
  const notice = document.getElementById("dashNotice");
  if (notice) mount(siblingRoot(notice, "ui-dash-notices"), <Notices host={notice} />);
}
