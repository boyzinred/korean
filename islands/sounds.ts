import { readSettings } from "./settings";

/* A short sound on every answer, one of RIGHT_SOUNDS when it's right and
   one of WRONG_SOUNDS when it's wrong, as picked in Settings (a chime and a
   soft low thud to begin with). Synthesised with Web Audio (no files to
   load). Every quiz on the site shows its verdict in a .feedback box, marked
   .good or .bad (or, on the older pages, only in words), so one watcher on
   the document covers them all. Settings can turn it off or down. */

let context: AudioContext | null = null;

function audio() {
  if (!context) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    context = new Ctor();
  }
  if (context.state === "suspended") context.resume().catch(() => undefined);
  return context;
}

function note(ctx: AudioContext, out: AudioNode, { freq, start, length, type, peak, slideTo }: { freq: number; start: number; length: number; type: OscillatorType; peak: number; slideTo?: number }) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + length);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(gain).connect(out);
  osc.start(start);
  osc.stop(start + length + 0.02);
}

type Voice = (ctx: AudioContext, out: AudioNode, t: number) => void;

/* The sounds to pick from in Settings (rightSound / wrongSound). */
export const RIGHT_SOUNDS: { id: string; label: string; play: Voice }[] = [
  {
    id: "chime",
    label: "Chime",
    play: (ctx, out, t) => {
      note(ctx, out, { freq: 880, start: t, length: 0.14, type: "sine", peak: 0.6 });
      note(ctx, out, { freq: 1318.5, start: t + 0.08, length: 0.26, type: "sine", peak: 0.5 });
    },
  },
  {
    id: "marimba",
    label: "Marimba",
    play: (ctx, out, t) => {
      [523.25, 783.99].forEach((freq, i) => {
        note(ctx, out, { freq, start: t + i * 0.09, length: 0.18, type: "sine", peak: 0.7 });
        note(ctx, out, { freq: freq * 4, start: t + i * 0.09, length: 0.05, type: "sine", peak: 0.15 });
      });
    },
  },
  {
    id: "bell",
    label: "Bell",
    play: (ctx, out, t) => {
      note(ctx, out, { freq: 1046.5, start: t, length: 0.9, type: "sine", peak: 0.5 });
      note(ctx, out, { freq: 2637, start: t, length: 0.5, type: "sine", peak: 0.12 });
      note(ctx, out, { freq: 1568, start: t, length: 0.7, type: "sine", peak: 0.18 });
    },
  },
  {
    id: "pop",
    label: "Pop",
    play: (ctx, out, t) => note(ctx, out, { freq: 420, start: t, length: 0.09, type: "sine", peak: 0.8, slideTo: 980 }),
  },
  {
    id: "arcade",
    label: "Arcade",
    play: (ctx, out, t) => {
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => note(ctx, out, { freq, start: t + i * 0.055, length: 0.07, type: "square", peak: 0.18 }));
    },
  },
  {
    id: "sparkle",
    label: "Sparkle",
    play: (ctx, out, t) => {
      [1318.5, 1760, 2349.3].forEach((freq, i) => note(ctx, out, { freq, start: t + i * 0.06, length: 0.22, type: "sine", peak: 0.32 }));
    },
  },
];

export const WRONG_SOUNDS: { id: string; label: string; play: Voice }[] = [
  {
    id: "thud",
    label: "Thud",
    play: (ctx, out, t) => {
      note(ctx, out, { freq: 220, start: t, length: 0.24, type: "triangle", peak: 0.7, slideTo: 150 });
      note(ctx, out, { freq: 207.65, start: t + 0.1, length: 0.22, type: "triangle", peak: 0.45, slideTo: 140 });
    },
  },
  {
    id: "boop",
    label: "Boop",
    play: (ctx, out, t) => {
      note(ctx, out, { freq: 392, start: t, length: 0.13, type: "sine", peak: 0.6 });
      note(ctx, out, { freq: 311.13, start: t + 0.12, length: 0.22, type: "sine", peak: 0.55 });
    },
  },
  {
    id: "buzz",
    label: "Buzz",
    play: (ctx, out, t) => note(ctx, out, { freq: 140, start: t, length: 0.26, type: "sawtooth", peak: 0.22 }),
  },
  {
    id: "wobble",
    label: "Wobble",
    play: (ctx, out, t) => {
      note(ctx, out, { freq: 330, start: t, length: 0.12, type: "triangle", peak: 0.55, slideTo: 290 });
      note(ctx, out, { freq: 290, start: t + 0.11, length: 0.12, type: "triangle", peak: 0.5, slideTo: 250 });
      note(ctx, out, { freq: 250, start: t + 0.22, length: 0.2, type: "triangle", peak: 0.45, slideTo: 200 });
    },
  },
  {
    id: "knock",
    label: "Knock",
    play: (ctx, out, t) => {
      note(ctx, out, { freq: 180, start: t, length: 0.06, type: "square", peak: 0.25, slideTo: 90 });
      note(ctx, out, { freq: 170, start: t + 0.12, length: 0.06, type: "square", peak: 0.22, slideTo: 85 });
    },
  },
  {
    id: "soft",
    label: "Soft",
    play: (ctx, out, t) => note(ctx, out, { freq: 196, start: t, length: 0.35, type: "sine", peak: 0.5, slideTo: 165 }),
  },
];

export function playAnswerSound(kind: "good" | "bad", volume = readSettings().soundVolume, id?: string) {
  const ctx = audio();
  if (!ctx || volume <= 0) return;
  const out = ctx.createGain();
  out.gain.value = volume * 0.5;
  out.connect(ctx.destination);
  const t = ctx.currentTime + 0.01;
  const settings = readSettings();
  const list = kind === "good" ? RIGHT_SOUNDS : WRONG_SOUNDS;
  const pick = id ?? (kind === "good" ? settings.rightSound : settings.wrongSound);
  (list.find((sound) => sound.id === pick) ?? list[0]).play(ctx, out, t);
}

/* The verdict a .feedback box shows now: "good", "bad" or none. */
function verdict(feedback: HTMLElement): "" | "good" | "bad" {
  if (!(feedback.textContent || "").trim()) return "";
  if (feedback.classList.contains("bad")) return "bad";
  if (feedback.classList.contains("good")) return "good";
  const text = feedback.textContent || "";
  if (/아니에요|Marked as missed|Here it is|Not quite|Incorrect|Wrong/i.test(text)) return "bad";
  if (/맞아요|Correct|Right|정답/i.test(text)) return "good";
  return "";
}

const heard = new WeakMap<HTMLElement, string>();

function listen(feedback: HTMLElement) {
  /* The Throw Deck's flying copy of the card and its ghosts are pictures. */
  if (feedback.closest(".ui-deck-flying, .ui-deck-ghost")) return;
  const now = verdict(feedback);
  /* Only a new verdict sounds: the box is cleared for each question, and
     what is added to it after the verdict (the answer diff, a note) is the
     same answer. */
  const before = heard.get(feedback);
  heard.set(feedback, now);
  if (!now || now === before || before === undefined) return;
  if (!readSettings().answerSounds) return;
  playAnswerSound(now);
}

export function watchAnswerSounds() {
  /* What is on screen at load has been answered already. */
  document.querySelectorAll<HTMLElement>(".feedback").forEach((el) => {
    heard.set(el, verdict(el));
  });
  new MutationObserver((records) => {
    const seen = new Set<HTMLElement>();
    for (const record of records) {
      const target = record.target instanceof HTMLElement ? record.target : record.target.parentElement;
      const feedback = target?.closest<HTMLElement>(".feedback");
      if (feedback) seen.add(feedback);
      record.addedNodes.forEach((node) => {
        if (node instanceof HTMLElement) {
          if (node.matches(".feedback")) seen.add(node);
          node.querySelectorAll<HTMLElement>(".feedback").forEach((el) => {
            if (!heard.has(el)) heard.set(el, "");
            seen.add(el);
          });
        }
      });
    }
    seen.forEach((feedback) => {
      if (!heard.has(feedback)) heard.set(feedback, "");
      listen(feedback);
    });
  }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["class"] });
  /* Browsers only let sound start after the page has been touched. */
  const unlock = () => {
    audio();
    window.removeEventListener("pointerdown", unlock, true);
    window.removeEventListener("keydown", unlock, true);
  };
  window.addEventListener("pointerdown", unlock, true);
  window.addEventListener("keydown", unlock, true);
}
