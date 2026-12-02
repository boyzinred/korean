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
                     (shared-vocab/auto-keyboard.js reads korean.autoKeyboard) */

export interface Settings {
  quizAnimations: boolean;
  answerSounds: boolean;
  soundVolume: number;
  partOfSpeech: boolean;
  typingHelper: boolean;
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
};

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
  };
}

export function applySettings(settings = readSettings()) {
  const html = document.documentElement;
  html.classList.toggle("ui-no-quiz-motion", !settings.quizAnimations);
  html.classList.toggle("ui-no-pos", !settings.partOfSpeech);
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
