import { useEffect, useState } from "react";

/* The site's settings (settings.html), kept on this browser under
   localStorage "korean.settings". Each one is read where it is used:

     quizAnimations  the Throw Deck, the receipt printing, the progress
                     nudges and the quizzes' CSS transitions
                     (html.ui-no-quiz-motion when off)
     answerSounds    a sound on every right or wrong answer (islands/sounds.ts)
     soundVolume     0–1
     partOfSpeech    the part of speech above the word (html.ui-no-pos when off)
     typingHelper    the built-in 2-set keyboard in Korean answer boxes
                     (shared-vocab/auto-keyboard.js reads korean.autoKeyboard)
     threeTries      a missed question comes back, answer hidden, until the
                     third try (each quiz's retry switch follows it; the
                     pages' plain scripts read korean.settings directly)
     rightSound,     the sound for a right and a wrong answer (islands/sounds.ts
     wrongSound      RIGHT_SOUNDS / WRONG_SOUNDS)
     quizColors      the quizzes' background and text: a preset from
                     QUIZ_COLORS, or "custom" with quizBg / quizText
                     (html[data-quiz-colors] and --qc-bg / --qc-text)
     showQuizTimer   live active timer in every quiz's runtime bar
     timerIdleSeconds seconds of inactivity before the timer pauses
     studyPlan       Today's Tasks quiz algorithm & UX overrides (read by
                     shared-vocab/study-plan.js's configFor) */

export type RestartPolicy = "checkpoint" | "immediate" | "step-back" | "finish-attempt";
export type DirectionMode = "en>ko" | "ko>en";
export type ReviewMode = "grouped-srs" | "grouped-only" | "spaced-only" | "single-pass";

export interface StudyPlanPrefs {
  grammarQuestions: number;
  grammarExpandBreakdown: boolean;
  retentionPercent: number;
  compIncludeSRS: boolean;
  compBaseGroupSize: number;
  compCumulativeGrouping: boolean;
  compPreserveOrder: boolean;
  compRequirePerfectPass: boolean;
  compRestartPolicy: RestartPolicy;
  compCheckpointSegment: number;
  compCheckpointMinGroup: number;
  compRestartStepBack: number;
  compMaxGroupAttempts: number;
  compSrsRetireAt: number;
  compRelearnAfterMisses: number;
  revMode: ReviewMode;
  revBaseGroupSize: number;
  revCumulativeGrouping: boolean;
  revRequirePerfectPass: boolean;
  revRestartPolicy: RestartPolicy;
  revRestartStepBack: number;
  revCheckpointSegment: number;
  revMaxGroupAttempts: number;
  revSrsRetireAt: number;
  revRelearnAfterMisses: number;
  revTargetWords: number;
  revWeakTarget: number;
  revDevelopingTarget: number;
  revMasteredTarget: number;
  revFlippedPercent: number;
  revMaxConsecutive: number;
  revAdaptiveQuotas: boolean;
  compDirection: DirectionMode;
  revDirection: DirectionMode;
  allowMultipleStudyDays: boolean;
}

export const DEFAULT_STUDY_PLAN_PREFS: StudyPlanPrefs = {
  grammarQuestions: 30,
  grammarExpandBreakdown: true,
  retentionPercent: 90,
  compIncludeSRS: true,
  compBaseGroupSize: 5,
  compCumulativeGrouping: true,
  compPreserveOrder: true,
  compRequirePerfectPass: true,
  compRestartPolicy: "checkpoint",
  compCheckpointSegment: 5,
  compCheckpointMinGroup: 6,
  compRestartStepBack: 2,
  compMaxGroupAttempts: 0,
  compSrsRetireAt: 3,
  compRelearnAfterMisses: 3,
  revMode: "grouped-srs",
  revBaseGroupSize: 0,
  revCumulativeGrouping: false,
  revRequirePerfectPass: true,
  revRestartPolicy: "step-back",
  revRestartStepBack: 2,
  revCheckpointSegment: 5,
  revMaxGroupAttempts: 0,
  revSrsRetireAt: 1,
  revRelearnAfterMisses: 0,
  revTargetWords: 55,
  revWeakTarget: 30,
  revDevelopingTarget: 15,
  revMasteredTarget: 10,
  revFlippedPercent: 15,
  revMaxConsecutive: 3,
  revAdaptiveQuotas: true,
  compDirection: "en>ko",
  revDirection: "en>ko",
  allowMultipleStudyDays: false,
};

export interface Settings {
  quizAnimations: boolean;
  answerSounds: boolean;
  soundVolume: number;
  partOfSpeech: boolean;
  typingHelper: boolean;
  threeTries: boolean;
  quizColors: string;
  quizBg: string;
  quizText: string;
  rightSound: string;
  wrongSound: string;
  showQuizTimer: boolean;
  timerIdleSeconds: number;
  studyPlan: StudyPlanPrefs;
}

/* The quiz colour presets. "theme" follows the site theme. */
export const QUIZ_COLORS: { id: string; label: string; bg: string; text: string }[] = [
  { id: "theme", label: "Theme", bg: "", text: "" },
  { id: "paper", label: "Paper", bg: "#FBF7EF", text: "#2A2520" },
  { id: "sepia", label: "Sepia", bg: "#F1E4CE", text: "#46372A" },
  { id: "mint", label: "Mint", bg: "#E6F4EC", text: "#173A2B" },
  { id: "sky", label: "Sky", bg: "#E8F0FB", text: "#18294A" },
  { id: "night", label: "Night", bg: "#151B28", text: "#E6EAF2" },
  { id: "contrast", label: "High contrast", bg: "#FFFFFF", text: "#000000" },
  { id: "custom", label: "Custom", bg: "", text: "" },
];

/** The background and text a quiz colour setting comes to, or null for the theme's. */
export function quizColorPair(settings: Pick<Settings, "quizColors" | "quizBg" | "quizText">): { bg: string; text: string } | null {
  if (settings.quizColors === "custom") return { bg: settings.quizBg, text: settings.quizText };
  const preset = QUIZ_COLORS.find((p) => p.id === settings.quizColors);
  return preset && preset.bg ? { bg: preset.bg, text: preset.text } : null;
}

export const SETTINGS_KEY = "korean.settings";
const EVENT = "korean-settings";
const KEYBOARD_KEY = "korean.autoKeyboard";

export const DEFAULT_SETTINGS: Settings = {
  quizAnimations: true,
  answerSounds: true,
  soundVolume: 0.5,
  partOfSpeech: true,
  typingHelper: true,
  threeTries: false,
  quizColors: "theme",
  quizBg: "#FBF7EF",
  quizText: "#2A2520",
  rightSound: "chime",
  wrongSound: "thud",
  showQuizTimer: true,
  timerIdleSeconds: 60,
  studyPlan: { ...DEFAULT_STUDY_PLAN_PREFS },
};

const HEX = /^#[0-9a-f]{6}$/i;
const RESTART_POLICIES: RestartPolicy[] = ["checkpoint", "immediate", "step-back", "finish-attempt"];
const REVIEW_MODES: ReviewMode[] = ["grouped-srs", "grouped-only", "spaced-only", "single-pass"];
const DIRECTIONS: DirectionMode[] = ["en>ko", "ko>en"];

function clampInt(val: unknown, min: number, max: number, fallback: number): number {
  const n = Math.round(Number(val));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
}

function readStudyPlanPrefs(raw: Partial<StudyPlanPrefs> | undefined): StudyPlanPrefs {
  const s = raw || {};
  const d = DEFAULT_STUDY_PLAN_PREFS;
  return {
    grammarQuestions: clampInt(s.grammarQuestions, 5, 60, d.grammarQuestions),
    grammarExpandBreakdown: s.grammarExpandBreakdown !== false,
    retentionPercent: clampInt(s.retentionPercent, 80, 95, d.retentionPercent),
    compIncludeSRS: s.compIncludeSRS !== false,
    compBaseGroupSize: clampInt(s.compBaseGroupSize, 2, 50, d.compBaseGroupSize),
    compCumulativeGrouping: s.compCumulativeGrouping !== false,
    compPreserveOrder: s.compPreserveOrder !== false,
    compRequirePerfectPass: s.compRequirePerfectPass !== false,
    compRestartPolicy: RESTART_POLICIES.includes(s.compRestartPolicy as RestartPolicy) ? (s.compRestartPolicy as RestartPolicy) : d.compRestartPolicy,
    compCheckpointSegment: clampInt(s.compCheckpointSegment, 2, 25, d.compCheckpointSegment),
    compCheckpointMinGroup: clampInt(s.compCheckpointMinGroup, 2, 50, d.compCheckpointMinGroup),
    compRestartStepBack: clampInt(s.compRestartStepBack, 1, 15, d.compRestartStepBack),
    compMaxGroupAttempts: clampInt(s.compMaxGroupAttempts, 0, 20, d.compMaxGroupAttempts),
    compSrsRetireAt: clampInt(s.compSrsRetireAt, 1, 5, d.compSrsRetireAt),
    compRelearnAfterMisses: clampInt(s.compRelearnAfterMisses, 0, 10, d.compRelearnAfterMisses),
    revMode: REVIEW_MODES.includes(s.revMode as ReviewMode) ? (s.revMode as ReviewMode) : d.revMode,
    revBaseGroupSize: clampInt(s.revBaseGroupSize, 0, 50, d.revBaseGroupSize),
    revCumulativeGrouping: s.revCumulativeGrouping === true,
    revRequirePerfectPass: s.revRequirePerfectPass !== false,
    revRestartPolicy: RESTART_POLICIES.includes(s.revRestartPolicy as RestartPolicy) ? (s.revRestartPolicy as RestartPolicy) : d.revRestartPolicy,
    revRestartStepBack: clampInt(s.revRestartStepBack, 1, 15, d.revRestartStepBack),
    revCheckpointSegment: clampInt(s.revCheckpointSegment, 2, 25, d.revCheckpointSegment),
    revMaxGroupAttempts: clampInt(s.revMaxGroupAttempts, 0, 20, d.revMaxGroupAttempts),
    revSrsRetireAt: clampInt(s.revSrsRetireAt, 1, 5, d.revSrsRetireAt),
    revRelearnAfterMisses: clampInt(s.revRelearnAfterMisses, 0, 10, d.revRelearnAfterMisses),
    revTargetWords: clampInt(s.revTargetWords, 10, 120, d.revTargetWords),
    revWeakTarget: clampInt(s.revWeakTarget, 0, 120, d.revWeakTarget),
    revDevelopingTarget: clampInt(s.revDevelopingTarget, 0, 120, d.revDevelopingTarget),
    revMasteredTarget: clampInt(s.revMasteredTarget, 0, 120, d.revMasteredTarget),
    revFlippedPercent: clampInt(s.revFlippedPercent, 0, 100, d.revFlippedPercent),
    revMaxConsecutive: clampInt(s.revMaxConsecutive, 1, 10, d.revMaxConsecutive),
    revAdaptiveQuotas: s.revAdaptiveQuotas !== false,
    compDirection: DIRECTIONS.includes(s.compDirection as DirectionMode) ? (s.compDirection as DirectionMode) : d.compDirection,
    revDirection: DIRECTIONS.includes(s.revDirection as DirectionMode) ? (s.revDirection as DirectionMode) : d.revDirection,
    allowMultipleStudyDays: s.allowMultipleStudyDays === true,
  };
}

export function readSettings(): Settings {
  let saved: Partial<Settings> = {};
  try {
    saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}") || {};
  } catch {
    saved = {};
  }
  let typingHelper = DEFAULT_SETTINGS.typingHelper;
  try {
    typingHelper = localStorage.getItem(KEYBOARD_KEY) !== "off";
  } catch {
    // Private mode: the default.
  }
  const volume = Number(saved.soundVolume);
  return {
    quizAnimations: saved.quizAnimations !== false,
    answerSounds: saved.answerSounds !== false,
    soundVolume: Number.isFinite(volume) ? Math.min(1, Math.max(0, volume)) : DEFAULT_SETTINGS.soundVolume,
    partOfSpeech: saved.partOfSpeech !== false,
    typingHelper,
    threeTries: saved.threeTries === true,
    quizColors: QUIZ_COLORS.some((p) => p.id === saved.quizColors) ? String(saved.quizColors) : DEFAULT_SETTINGS.quizColors,
    quizBg: HEX.test(String(saved.quizBg)) ? String(saved.quizBg) : DEFAULT_SETTINGS.quizBg,
    quizText: HEX.test(String(saved.quizText)) ? String(saved.quizText) : DEFAULT_SETTINGS.quizText,
    rightSound: typeof saved.rightSound === "string" && saved.rightSound ? saved.rightSound : DEFAULT_SETTINGS.rightSound,
    wrongSound: typeof saved.wrongSound === "string" && saved.wrongSound ? saved.wrongSound : DEFAULT_SETTINGS.wrongSound,
    showQuizTimer: saved.showQuizTimer !== false,
    timerIdleSeconds: clampInt(saved.timerIdleSeconds, 15, 600, DEFAULT_SETTINGS.timerIdleSeconds),
    studyPlan: readStudyPlanPrefs(saved.studyPlan),
  };
}

export function applySettings(settings = readSettings()) {
  const html = document.documentElement;
  html.classList.toggle("ui-no-quiz-motion", !settings.quizAnimations);
  html.classList.toggle("ui-no-pos", !settings.partOfSpeech);
  const pair = quizColorPair(settings);
  if (pair) {
    html.dataset.quizColors = settings.quizColors;
    html.style.setProperty("--qc-bg", pair.bg);
    html.style.setProperty("--qc-text", pair.text);
  } else {
    delete html.dataset.quizColors;
    html.style.removeProperty("--qc-bg");
    html.style.removeProperty("--qc-text");
  }
}

export function writeSettings(patch: Partial<Settings>) {
  const next = { ...readSettings(), ...patch };
  try {
    const { typingHelper, ...rest } = next;
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(rest));
    if (typingHelper) localStorage.removeItem(KEYBOARD_KEY);
    else localStorage.setItem(KEYBOARD_KEY, "off");
  } catch {
    // Private mode: this visit only.
  }
  applySettings(next);
  window.dispatchEvent(new CustomEvent(EVENT, { detail: next }));
  return next;
}

export function resetSettings() {
  try {
    localStorage.removeItem(SETTINGS_KEY);
    localStorage.removeItem(KEYBOARD_KEY);
  } catch {
    // Nothing kept.
  }
  return writeSettings(DEFAULT_SETTINGS);
}

/** Whether quizzes may animate: the setting, and the device's reduced motion. */
export function quizMotion() {
  if (!readSettings().quizAnimations) return false;
  return !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

export function useSettings(): [Settings, (patch: Partial<Settings>) => void] {
  const [settings, setSettings] = useState(readSettings);
  useEffect(() => {
    const sync = () => setSettings(readSettings());
    window.addEventListener(EVENT, sync);
    /* Another tab changed them. */
    const storage = (event: StorageEvent) => {
      if (event.key === SETTINGS_KEY || event.key === KEYBOARD_KEY) {
        applySettings();
        sync();
      }
    };
    window.addEventListener("storage", storage);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", storage);
    };
  }, []);
  return [settings, (patch) => setSettings(writeSettings(patch))];
}

/** Calls `fn` with the settings whenever they change, here or in another tab. */
export function onSettings(fn: (settings: Settings) => void) {
  const local = () => fn(readSettings());
  const storage = (event: StorageEvent) => {
    if (event.key === SETTINGS_KEY || event.key === KEYBOARD_KEY) {
      applySettings();
      fn(readSettings());
    }
  };
  window.addEventListener(EVENT, local);
  window.addEventListener("storage", storage);
  return () => {
    window.removeEventListener(EVENT, local);
    window.removeEventListener("storage", storage);
  };
}
