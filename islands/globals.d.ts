/* The site's own scripts (shared-vocab/*.js), as the islands see them. */
export {};

type Swatch = { background: string; surface: string; text: string; primary: string } | null;

declare global {
  interface Window {
    SiteTheme?: {
      THEMES: { id: string; label: string; from: string; light: Swatch; dark: Swatch }[];
      MODES: string[];
      current(): string;
      mode(): string;
      resolved(): "light" | "dark";
      palette(): string;
      set(id: string): void;
      setMode(mode: string): void;
    };
    KoreanCloud?: {
      configured: boolean;
      signOut(): Promise<void>;
      syncNow(): Promise<unknown>;
      hasSavedSession(): boolean;
      privateAccess(): boolean;
      status(): { state: string; text: string };
    };
    KoreanBankEdits?: {
      SPECS: Record<string, BankSpec>;
      PREFIX: string;
      keyOf(bank: string): string;
      read(bank: string): Record<string, BankChange>;
      apply(bank: string, list: unknown[]): unknown[];
    };
    ReviewBanks?: {
      BANKS: BankConfig[];
      ALL?: BankConfig[];
      extract(html: string): string;
    };
  }
  interface BankField { key: string; label: string; lang: string; required?: boolean; long?: boolean; lines?: boolean }
  interface BankSpec { noun: string; title?: string; sub?: string; fields: BankField[]; reset?: Record<string, unknown> }
  type BankChange =
    | { op: "edit"; data: Record<string, string>; at: string }
    | { op: "add"; data: Record<string, string>; after: string; at: string }
    | { op: "remove"; at: string };
  interface BankConfig {
    id: string;
    title: string;
    href: string;
    hidden?: boolean;
    private?: boolean;
    scripts?: string[];
    exports: string;
    shape: (raw: unknown) => { words: Record<string, unknown>[]; modes: { id: string; label: string; groups: { id: string; label: string; words: Record<string, unknown>[] }[] }[] };
  }
}
