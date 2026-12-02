import { BellRing, CalendarDays, ChevronsUpDown, Clock3, TriangleAlert, WifiOff } from "lucide-react";
import type { ReactNode } from "react";
import NotificationStack from "@/components/kokonutui/notification-stack";
import { useEffect, useId, useRef, useState } from "react";
import HoldButton from "@/components/kokonutui/hold-button";
import { type StackPage, StackPanel } from "@/components/kokonutui/stack-panel";
import SwitchButton from "@/components/kokonutui/switch-button";
import { cn } from "@/lib/utils";
import type { Notice } from "./dashboard";
import { Popover } from "./popover";

/* The nav bar on every page: one profile badge. Signed out it reads Guest.
   It opens Kokonut's Stack Panel, a settings panel that drills into pages:
   the account (Sign in, or Manage entries and Sync now), Notifications,
   Settings (settings.html), Appearance (the
   Switch Button for light and dark, Follow device, and a Themes page), and,
   signed in, a hold-to-confirm Sign out. The brand on the left goes home,
   so there is no Home button. It replaces the header's links, whatever they
   were. */

function readName() {
  try {
    const prefs = JSON.parse(localStorage.getItem("korean.dashboard.v1") || "{}") || {};
    return typeof prefs.name === "string" && prefs.name.trim() ? prefs.name.trim() : "";
  } catch {
    return "";
  }
}

function useCloud() {
  const read = () => ({
    signedIn: Boolean(window.KoreanCloud?.configured && window.KoreanCloud.hasSavedSession()),
    status: window.KoreanCloud?.status().text ?? "",
    name: readName(),
  });
  const [state, setState] = useState(read);
  useEffect(() => {
    const on = () => setState(read());
    for (const name of ["korean-cloud-status", "storage", "korean-cloud-sync"]) window.addEventListener(name, on);
    return () => {
      for (const name of ["korean-cloud-status", "storage", "korean-cloud-sync"]) window.removeEventListener(name, on);
    };
  }, []);
  return state;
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
    <span aria-hidden="true" className="relative grid size-6 shrink-0 place-items-center overflow-hidden rounded-full ring-1 ring-border" style={{ background: colors.background }}>
      <span className="absolute inset-y-0 right-0 w-1/2" style={{ background: colors.surface }} />
      <span className="relative size-2 rounded-full" style={{ background: colors.primary }} />
    </span>
  );
}

function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase();
}

function Avatar({ name, guest }: { name: string; guest: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-8 shrink-0 select-none place-items-center rounded-full font-semibold text-[12px] tracking-wide",
        guest ? "bg-muted text-muted-foreground ring-1 ring-border ring-inset" : "bg-fill text-on-fill"
      )}
    >
      {guest ? "G" : initialsOf(name) || "?"}
    </span>
  );
}

/* ---- notifications: published by the home page (islands/dashboard.tsx) -- */

const NOTICES_KEY = "korean.notices";
const DISMISSED_KEY = "korean.notices.dismissed";
const NOTICE_LOOK: Record<Notice["kind"], { icon: ReactNode; tone: string; app: string }> = {
  error: { icon: <TriangleAlert className="size-4" />, tone: "bg-warn text-on-warn", app: "Study log" },
  offline: { icon: <WifiOff className="size-4" />, tone: "bg-warn text-on-warn", app: "Study log" },
  queue: { icon: <Clock3 className="size-4" />, tone: "bg-fill text-on-fill", app: "Sync" },
  advice: { icon: <CalendarDays className="size-4" />, tone: "bg-fill text-on-fill", app: "Today's Tasks" },
  info: { icon: <BellRing className="size-4" />, tone: "bg-ink text-background", app: "Today's Tasks" },
};

function dismissed(): Set<string> {
  try {
    return new Set(JSON.parse(sessionStorage.getItem(DISMISSED_KEY) || "[]"));
  } catch {
    return new Set();
  }
}

function useNotices() {
  const read = (): Notice[] => {
    try {
      const held = JSON.parse(localStorage.getItem(NOTICES_KEY) || "null");
      const gone = dismissed();
      return (held?.list ?? []).filter((n: Notice) => !gone.has(n.id));
    } catch {
      return [];
    }
  };
  const [list, setList] = useState(read);
  useEffect(() => {
    const on = () => setList(read());
    window.addEventListener("korean-notices", on);
    window.addEventListener("storage", on);
    return () => {
      window.removeEventListener("korean-notices", on);
      window.removeEventListener("storage", on);
    };
  }, []);
  const dismiss = (id: string) => {
    const gone = dismissed();
    gone.add(id);
    try {
      sessionStorage.setItem(DISMISSED_KEY, JSON.stringify([...gone]));
    } catch {
      // Gone for this view either way.
    }
    setList(read());
  };
  return { list, dismiss };
}

export function SiteNav() {
  const uid = useId();
  const cloud = useCloud();
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const guest = !cloud.signedIn;
  const name = guest ? "Guest" : cloud.name || "You";
  const sub = guest ? "Not signed in" : cloud.status && cloud.status !== "Sign in" ? cloud.status : "Signed in";
  const notices = useNotices();
  const themes = window.SiteTheme?.THEMES ?? [];
  const current = themes.find((t) => t.id === theme.id);
  const go = (href: string) => () => {
    location.href = href;
  };

  const pages: Record<string, StackPage> = {
    root: {
      title: name,
      sections: [
        guest
          ? {
              title: "Account",
              rows: [{ id: "sign-in", label: "Sign in", onSelect: go("./login.html") }],
              footer: "Your stars and progress are kept on this device until you sign in.",
            }
          : {
              title: "Account",
              rows: [
                { id: "who", label: name, detail: sub },
                { id: "manage", label: "Manage entries", onSelect: go("./manage-entries.html") },
                {
                  id: "sync",
                  label: "Sync now",
                  onSelect: () => {
                    window.KoreanCloud?.syncNow().catch(() => undefined);
                  },
                },
              ],
            },
        {
          rows: [
            {
              id: "notices",
              label: "Notifications",
              detail: notices.list.length ? String(notices.list.length) : "None",
              to: "notices",
            },
            { id: "settings", label: "Settings", detail: "Quizzes, sound", onSelect: go("./settings.html") },
          ],
        },
        {
          title: "Appearance",
          rows: [
            {
              id: "dark",
              label: theme.resolved === "dark" ? "Dark mode" : "Light mode",
              trailing: (
                <SwitchButton
                  onThemeChange={(next) => window.SiteTheme?.setMode(next)}
                  showLabel={false}
                  size="sm"
                  theme={theme.resolved}
                />
              ),
            },
            {
              id: "auto",
              label: "Follow device",
              checked: theme.mode === "auto",
              onSelect: () => window.SiteTheme?.setMode(theme.mode === "auto" ? theme.resolved : "auto"),
            },
            { id: "themes", label: "Theme", detail: current?.label ?? "", to: "themes" },
          ],
          footer: theme.mode === "auto" ? `Following your device: ${theme.resolved} right now.` : undefined,
        },
      ],
    },
    notices: {
      title: "Notifications",
      sections: [
        {
          rows: [],
          content: notices.list.length ? (
            <NotificationStack
              className="max-w-none"
              key={notices.list.map((n) => n.id).join("|")}
              notifications={notices.list.map((n) => ({
                id: n.id,
                app: NOTICE_LOOK[n.kind].app,
                title: n.title,
                body: n.body,
                time: n.time ?? "now",
                icon: (
                  <span className={cn("flex size-8 items-center justify-center rounded-lg", NOTICE_LOOK[n.kind].tone)}>
                    {NOTICE_LOOK[n.kind].icon}
                  </span>
                ),
              }))}
              onDismiss={notices.dismiss}
            />
          ) : (
            <p className="rounded-xl bg-muted px-3 py-4 text-center text-muted-foreground text-sm">Nothing new.</p>
          ),
          footer: notices.list.length ? "Swipe one away, or click it, to dismiss it." : "Notices about syncing and Today's Tasks show up here.",
        },
      ],
    },
    themes: {
      title: "Theme",
      sections: [
        {
          rows: themes.map((t) => ({
            id: `theme-${t.id}`,
            label: t.label,
            selected: t.id === theme.id,
            trailing: <Swatch colors={theme.resolved === "dark" ? t.dark : t.light} />,
            onSelect: () => window.SiteTheme?.set(t.id),
          })),
          footer: "Each theme has a light and a dark half; the switch picks which.",
        },
      ],
    },
  };

  return (
    <nav aria-label="Site" className="ui-nav flex items-center gap-2">
      <button
        aria-controls={open ? `${uid}-profile` : undefined}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="ui-profile-badge flex h-11 max-w-[15rem] items-center gap-2.5 rounded-md border border-border bg-background py-1 pr-2.5 pl-1.5 text-left outline-none transition-colors duration-150 hover:border-input hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring"
        onClick={() => setOpen((o) => !o)}
        ref={triggerRef}
        type="button"
      >
        <span className="relative">
          <Avatar guest={guest} name={name} />
          {notices.list.length ? (
            <span
              aria-label={`${notices.list.length} notification${notices.list.length === 1 ? "" : "s"}`}
              className="absolute -top-1 -right-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-warn px-1 font-semibold text-[11px] text-on-warn leading-none ring-2 ring-background"
            >
              {notices.list.length}
            </span>
          ) : null}
        </span>
        <span className="flex min-w-0 flex-col max-sm:hidden">
          <span className="truncate font-medium text-foreground text-sm leading-5">{name}</span>
          <span className="truncate text-muted-foreground text-xs leading-4">{sub}</span>
        </span>
        <ChevronsUpDown aria-hidden="true" className="size-4 shrink-0 text-muted-foreground max-sm:hidden" />
      </button>
      <Popover
        align="end"
        anchor={triggerRef.current}
        className="p-0"
        closeOnTab={false}
        id={`${uid}-profile`}
        label="Profile and settings"
        onClose={() => {
          setOpen(false);
          triggerRef.current?.focus({ preventScroll: true });
        }}
        open={open}
        width={340}
      >
        <StackPanel className="max-w-none rounded-none border-0" pages={pages} root="root" />
        {guest ? null : (
          <div className="border-border border-t p-2.5">
            <HoldButton
              className="w-full"
              completeLabel="Signing out"
              holdDuration={900}
              onHoldComplete={() => {
                window.KoreanCloud?.signOut().finally(() => location.reload());
              }}
              variant="orange"
            >
              Hold to sign out
            </HoldButton>
          </div>
        )}
      </Popover>
    </nav>
  );
}
