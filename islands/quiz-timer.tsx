import { Clock, Pause } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { mount } from "./mount";
import { useSettings } from "./settings";

/* Live working timer mounted into every running quiz's .runtime-actions bar.
   Counts active time while the quiz is visible and automatically pauses when
   the tab is hidden or the user is inactive for `settings.timerIdleSeconds`.
   For Today's Tasks (?task=…), elapsed time persists in localStorage so
   pausing and resuming a task keeps cumulative working time. */

function formatElapsed(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return hrs > 0 ? `${hrs}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}

function taskStorageKey(): string | null {
  try {
    const params = new URLSearchParams(window.location.search);
    if (!params.get("task")) return null;
    return `korean.quizTimer:${window.location.pathname}${window.location.search}`;
  } catch {
    return null;
  }
}

function readStoredElapsed(key: string | null): number {
  if (!key) return 0;
  try {
    const raw = Number(localStorage.getItem(key));
    return Number.isFinite(raw) && raw > 0 ? raw : 0;
  } catch {
    return 0;
  }
}

function writeStoredElapsed(key: string | null, ms: number) {
  if (!key) return;
  try {
    localStorage.setItem(key, String(Math.floor(ms)));
  } catch {
    // Private mode / quota exceeded.
  }
}

function isContainerActive(container: HTMLElement | null): boolean {
  if (!container || !container.isConnected) return false;
  if (document.visibilityState !== "visible") return false;
  if (container.classList.contains("hidden")) return false;
  return container.offsetParent !== null;
}

function isTypingEvent(event: Event, host: HTMLElement): boolean {
  const target = event.target;
  if (target instanceof Node && host.contains(target)) return false;
  if (event.type === "input" || event.type === "compositionstart" || event.type === "compositionupdate") {
    return true;
  }
  if (event.type === "keydown") {
    const ke = event as KeyboardEvent;
    if (ke.ctrlKey || ke.metaKey || ke.altKey) return false;
    return ke.key.length === 1 || ke.key === "Process" || ke.key === "Backspace" || ke.key === "Delete";
  }
  return false;
}

function QuizTimer({ host }: { host: HTMLElement }) {
  const [settings] = useSettings();
  const storageKey = useRef<string | null>(taskStorageKey());
  const [elapsedMs, setElapsedMs] = useState<number>(() => readStoredElapsed(storageKey.current));
  const [idlePaused, setIdlePaused] = useState(false);
  const [manualPaused, setManualPaused] = useState(false);

  const elapsedRef = useRef(elapsedMs);
  const lastActivityRef = useRef(Date.now());
  const lastTickRef = useRef(Date.now());
  const wasActiveRef = useRef(false);
  const manualPausedRef = useRef(false);
  const idleMsRef = useRef(settings.timerIdleSeconds * 1000);

  useEffect(() => {
    idleMsRef.current = Math.max(15, settings.timerIdleSeconds) * 1000;
  }, [settings.timerIdleSeconds]);

  useEffect(() => {
    manualPausedRef.current = manualPaused;
  }, [manualPaused]);

  useEffect(() => {
    const container = host.closest<HTMLElement>(".live, .quiz-card, .quiz-shell, .exercise");
    wasActiveRef.current = isContainerActive(container);
    lastActivityRef.current = Date.now();
    lastTickRef.current = Date.now();

    let lastMoveStamp = 0;
    const onActivity = (event: Event) => {
      const now = Date.now();
      if (event.type === "pointermove" && now - lastMoveStamp < 400) return;
      if (event.type === "pointermove") lastMoveStamp = now;
      lastActivityRef.current = now;
      setIdlePaused((wasIdle) => {
        if (wasIdle) lastTickRef.current = now;
        return false;
      });
      if (manualPausedRef.current && isTypingEvent(event, host)) {
        manualPausedRef.current = false;
        lastTickRef.current = now;
        setManualPaused(false);
      }
    };

    const onVisibility = () => {
      const now = Date.now();
      lastTickRef.current = now;
      if (document.visibilityState === "visible") {
        lastActivityRef.current = now;
        setIdlePaused(false);
      } else {
        writeStoredElapsed(storageKey.current, elapsedRef.current);
      }
    };

    const onPageHide = () => {
      writeStoredElapsed(storageKey.current, elapsedRef.current);
    };

    const events = [
      "pointerdown",
      "pointermove",
      "keydown",
      "input",
      "compositionstart",
      "compositionupdate",
      "touchstart",
      "wheel",
    ];
    events.forEach((ev) => window.addEventListener(ev, onActivity, { passive: true, capture: true }));
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onPageHide);

    let saveTick = 0;
    const id = window.setInterval(() => {
      const now = Date.now();
      const delta = Math.min(1500, Math.max(0, now - lastTickRef.current));
      lastTickRef.current = now;

      const active = isContainerActive(container);
      /* Reset when a non-task quiz starts a new run (hidden -> visible). */
      if (active && !wasActiveRef.current) {
        lastActivityRef.current = now;
        setIdlePaused(false);
        if (!storageKey.current) {
          elapsedRef.current = 0;
          setElapsedMs(0);
          setManualPaused(false);
        }
      }
      wasActiveRef.current = active;

      if (!active || manualPausedRef.current) return;

      if (now - lastActivityRef.current >= idleMsRef.current) {
        setIdlePaused(true);
        writeStoredElapsed(storageKey.current, elapsedRef.current);
        return;
      }

      setIdlePaused(false);
      elapsedRef.current += delta;
      setElapsedMs(elapsedRef.current);

      saveTick += 1;
      if (saveTick >= 5) {
        saveTick = 0;
        writeStoredElapsed(storageKey.current, elapsedRef.current);
      }
    }, 1000);

    return () => {
      window.clearInterval(id);
      events.forEach((ev) => window.removeEventListener(ev, onActivity, true));
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onPageHide);
      writeStoredElapsed(storageKey.current, elapsedRef.current);
    };
  }, [host]);

  if (!settings.showQuizTimer) return null;

  const paused = manualPaused || idlePaused;
  const label = manualPaused
    ? "Timer paused — start typing or click to resume"
    : idlePaused
      ? `Auto-paused after ${settings.timerIdleSeconds}s of inactivity — interact or click to resume`
      : `Active quiz time (auto-pauses after ${settings.timerIdleSeconds}s idle) — click to pause`;

  return (
    <button
      aria-label={label}
      className={cn(
        "inline-flex h-10 items-center gap-1.5 rounded-md border px-2.5 font-medium text-xs tabular-nums transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring",
        paused
          ? "border-border bg-muted text-muted-foreground"
          : "border-border bg-background text-foreground hover:bg-muted"
      )}
      onClick={() => {
        if (idlePaused) {
          lastActivityRef.current = Date.now();
          setIdlePaused(false);
          setManualPaused(false);
        } else {
          setManualPaused((p) => !p);
          lastActivityRef.current = Date.now();
          lastTickRef.current = Date.now();
        }
      }}
      title={label}
      type="button"
    >
      {paused ? <Pause aria-hidden="true" className="size-3.5 shrink-0" /> : <Clock aria-hidden="true" className="size-3.5 shrink-0" />}
      <span>{formatElapsed(elapsedMs)}</span>
      {paused ? <span className="text-[11px] opacity-80">Paused</span> : null}
    </button>
  );
}

/* Mounts the live timer at the start of every running quiz's .runtime-actions bar. */
export function wireQuizTimers(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>(".runtime-actions").forEach((row) => {
    if (row.dataset.uiTimer) return;
    row.dataset.uiTimer = "1";
    const host = document.createElement("span");
    host.className = "ui-quiz-timer-host ui-page-content";
    row.prepend(host);
    mount(host, <QuizTimer host={host} />);
  });
}
