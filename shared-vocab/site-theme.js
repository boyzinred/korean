/*
  site-theme.js
  ----------------------------------------------------------------------------
  One theme for the whole site, picked from the nav bar: a theme (Forest,
  TOPIK Navy, Beige, …) and a mode — Light, Dark or Auto (follow the
  system). Every theme has a light and a dark palette.

  Every page used to carry its own palette — the TOPIK pages navy, the home
  page forest, HowToStudyKorean lemon, each 숭실대 class its own — and a
  floating ☾/☀ button that flipped between that palette and a dark one. The
  palettes now live here, every page wears whichever one is picked, and the
  choice follows you from page to page and tab to tab.

  Load it as the first script in <head>, before the page's <style>: it writes
  the colour variables and sets the theme before anything is painted, so a
  page never flashes in the wrong colours. Once the page is parsed it adds a
  plain Theme + Mode picker to the header, which the nav island
  (islands/site-nav.tsx, built into assets/ui) replaces with its own menu.

  What it sets on <html>
    data-palette     the palette in use ("forest", "forest-dark", …)
    data-theme       "light" or "dark" — what pages' own dark-only rules key on
    data-theme-mode  "light", "dark" or "auto", as picked
    color-scheme     the same as data-theme, for form controls and scrollbars

  Storage
    korean.siteTheme     the theme (family) id; an old palette id is read as
                         its family and mode
    korean.siteMode      "light", "dark" or "auto"
    koreanQuizThemeV2    "light"/"dark", still written so the pages under
                         archive/, which keep their own palettes, follow the
                         light/dark half of the choice

  The variable contract every page's CSS follows (korean-ui-design-system.md):
    --background / --foreground          the page and the text on it; also the
                                         text on the soft backgrounds below
    --muted, --muted-strong, --blue-soft,
    --secondary-soft, --accent-soft      soft backgrounds (inputs, pills, rule
                                         cards, feedback) under --foreground
    --surface, --surface-muted /
    --surface-text                       cards and tables, and their text
    --primary, --secondary, --accent     fills, each with its text colour:
    --on-primary, --on-secondary,
    --on-accent (and --on-fill = --on-primary)
    --inverse / --inverse-text           exercise headers
    --hero-heading, --hero-text,
    --hero-kicker                        the hero, and the small line above its title
    --inverse-kicker, --surface-kicker   small coloured labels on an exercise header
                                         and on a card (derived: the primary where it
                                         reads, else the text colour)
    --subtle, --border                   secondary text, rules
    --chip / --on-chip                   the white chip and its text
    --handwrite*, --speak*               the handwriting and speaking buttons

  API: window.SiteTheme = { THEMES (each with light/dark swatches), MODES,
  current() the theme id, mode(), resolved() "light"/"dark", palette(),
  set(themeId), setMode(mode) }, and a "site-theme-change" event on window
  after every change.
*/
(function () {
  "use strict";

  const KEY = "korean.siteTheme";
  const LEGACY_KEY = "koreanQuizThemeV2";
  const MODE_KEY = "korean.siteMode";
  const DEFAULT_FAMILY = "forest";
  /* Palette ids from before each theme had a light and a dark half. */
  const LEGACY_IDS = { dark: ["mono", "dark"], "dark-navy": ["topik", "dark"], "dark-forest": ["forest", "dark"] };

  /* Each palette as the page it came from had it. A value a page never
     defined is filled in from the palette's own colours. */
  const THEMES = [
    {
      id: "forest", family: "forest", label: "Forest", from: "Home page", mode: "light",
      v: {
        background: "#214E34", foreground: "#FBF5F3",
        primary: "#5C7457", "primary-hover": "#4E6449",
        secondary: "#C1BCAC", "secondary-soft": "#4F6E58",
        accent: "#EFD0CA", "accent-soft": "#7C4C47",
        muted: "#EFD0CA", "muted-strong": "#C1BCAC", "blue-soft": "#5C7457",
        border: "#979B8D", subtle: "#C1BCAC",
        "on-primary": "#FFFFFF", "on-secondary": "#214E34", "on-accent": "#214E34", "on-muted": "#214E34",
        surface: "#FBF5F3", "surface-text": "#214E34", "surface-muted": "#F4E4E0",
        inverse: "#214E34", "inverse-text": "#EFD0CA",
        "hero-heading": "#FFFFFF", "hero-text": "#EFD0CA", chip: "#FFFFFF",
        handwrite: "#979B8D", "handwrite-hover": "#878B7E", "on-handwrite": "#10261A",
        speak: "#C1BCAC", "speak-hover": "#B0AB9B", "on-speak": "#214E34"
      }
    },
    {
      id: "topik", family: "topik", label: "TOPIK Navy", from: "TOPIK and reading pages", mode: "light",
      v: {
        background: "#28468A", foreground: "#F5F5F5",
        primary: "#BCE0E6", "primary-hover": "#ADC6CB",
        secondary: "#AD8FE6", "secondary-soft": "#705CAE",
        accent: "#C74E33", "accent-soft": "#A24B36",
        muted: "#A0E090", "muted-strong": "#99C588", "blue-soft": "#4C60C8",
        border: "#6674C8", subtle: "#DEEAAE",
        "on-primary": "#192B5D", "on-secondary": "#192B5D", "on-accent": "#FFFFFF", "on-muted": "#192B5D",
        surface: "#F5F5F5", "surface-text": "#28468A", "surface-muted": "#E8ECF4",
        inverse: "#20386E", "inverse-text": "#F5F5F5",
        "hero-heading": "#FFFFFF", "hero-text": "#EFF6FF", chip: "#FFFFFF", "on-chip": "#192B5D",
        handwrite: "#E3B448", "handwrite-hover": "#D2A43A", "on-handwrite": "#28468A",
        speak: "#8CC7B0", "speak-hover": "#79B59E", "on-speak": "#28468A"
      }
    },
    {
      id: "beige", family: "beige", label: "Beige", from: "Tue-Wed Korean", mode: "light",
      v: {
        background: "#EFE3D6", foreground: "#70593C",
        primary: "#8C6A47", "primary-hover": "#7B5F42",
        secondary: "#C6B29A", "secondary-soft": "#EFE7DC",
        accent: "#7B5F42", "accent-soft": "#ECE1D4",
        muted: "#E6D9C8", "muted-strong": "#D8C7B2", "blue-soft": "#F3EBE1",
        border: "#D4C2AC", subtle: "#E6D9C8",
        "on-primary": "#FFF8EE", "on-secondary": "#2B1F12", "on-accent": "#FFF8EE", "on-muted": "#70593C",
        surface: "#FBF7F2", "surface-text": "#70593C", "surface-muted": "#F3EBE1",
        inverse: "#70593C", "inverse-text": "#EFE3D6",
        "hero-heading": "#70593C", "hero-text": "#70593C", chip: "#FFFFFF",
        handwrite: "#76683F", "handwrite-hover": "#665A36", "on-handwrite": "#FFF8EE",
        speak: "#577166", "speak-hover": "#4A6157", "on-speak": "#FFF8EE"
      }
    },
    {
      id: "sand", family: "sand", label: "Sand & Fern", from: "공학 학술한국어", mode: "light",
      v: {
        background: "#F2E8CF", foreground: "#1B2A1E",
        primary: "#386641", "primary-hover": "#2B5033",
        secondary: "#A7C957", "secondary-soft": "#EEF3DA",
        accent: "#BC4749", "accent-soft": "#F4DEDC",
        muted: "#E9DFC4", "muted-strong": "#DCD0B0", "blue-soft": "#F7F1E1",
        border: "#D9CDAE", subtle: "#A7C957",
        "on-primary": "#FFFFFF", "on-secondary": "#1B2A1E", "on-accent": "#FFFFFF", "on-muted": "#1B2A1E",
        surface: "#FBF8EF", "surface-text": "#1B2A1E", "surface-muted": "#F3EDDC",
        inverse: "#1B2A1E", "inverse-text": "#F2E8CF",
        "hero-heading": "#1B2A1E", "hero-text": "#1B2A1E", chip: "#FFFFFF",
        handwrite: "#71A353", "handwrite-hover": "#639248", "on-handwrite": "#1B2A1E",
        speak: "#3D6E7A", "speak-hover": "#325C66", "on-speak": "#FFFFFF"
      }
    },
    {
      id: "ivory", family: "ivory", label: "Ivory & Ember", from: "강태홍", mode: "light",
      v: {
        background: "#FFFCF2", foreground: "#252422",
        primary: "#EB5E28", "primary-hover": "#D14F1C",
        secondary: "#CCC5B9", "secondary-soft": "#EDE9E1",
        accent: "#403D39", "accent-soft": "#E6E1D8",
        muted: "#F3EFE4", "muted-strong": "#E2DCCF", "blue-soft": "#F7F3EA",
        border: "#D9D2C5", subtle: "#CCC5B9",
        "on-primary": "#252422", "on-secondary": "#252422", "on-accent": "#FFFCF2", "on-muted": "#252422",
        surface: "#FFFEFA", "surface-text": "#252422", "surface-muted": "#F6F2E8",
        inverse: "#252422", "inverse-text": "#FFFCF2",
        "hero-heading": "#252422", "hero-text": "#403D39", chip: "#FFFFFF",
        handwrite: "#6F685D", "handwrite-hover": "#5E5850", "on-handwrite": "#FFFCF2",
        speak: "#5C6B73", "speak-hover": "#4D5A61", "on-speak": "#FFFCF2"
      }
    },
    {
      id: "mint", family: "mint", label: "Mint & Plum", from: "문지현", mode: "light",
      v: {
        background: "#EFF9F0", foreground: "#13070C",
        primary: "#6B4D57", "primary-hover": "#5A3F48",
        secondary: "#DDC8C4", "secondary-soft": "#F2E8E6",
        accent: "#896A67", "accent-soft": "#EADCDA",
        muted: "#E3EEE4", "muted-strong": "#D3DDD4", "blue-soft": "#F6EFEE",
        border: "#D6C4C0", subtle: "#DDC8C4",
        "on-primary": "#FFFFFF", "on-secondary": "#13070C", "on-accent": "#FFFFFF", "on-muted": "#13070C",
        surface: "#FBFEFB", "surface-text": "#13070C", "surface-muted": "#F2F7F2",
        inverse: "#13070C", "inverse-text": "#EFF9F0",
        "hero-heading": "#13070C", "hero-text": "#13070C", chip: "#FFFFFF",
        handwrite: "#5E7D66", "handwrite-hover": "#4F6C57", "on-handwrite": "#FFFFFF",
        speak: "#5B6C8A", "speak-hover": "#4C5B75", "on-speak": "#FFFFFF"
      }
    },
    {
      id: "lemon", family: "lemon", label: "Lemon", from: "HowToStudyKorean", mode: "light",
      v: {
        background: "#F6F8AA", foreground: "#1D7735",
        primary: "#D86546", "primary-hover": "#C4553A",
        secondary: "#7FB5D7", "secondary-soft": "#DCEBF5",
        accent: "#D86546", "accent-soft": "#FBEBE6",
        muted: "#EEF19C", "muted-strong": "#DDE187", "blue-soft": "#E6F1F8",
        border: "#C2D39A", subtle: "#D8EBB4",
        "on-primary": "#082611", "on-secondary": "#082611", "on-accent": "#082611", "on-muted": "#1D7735",
        surface: "#FFFFF4", "surface-text": "#1D7735", "surface-muted": "#F9FAD2",
        inverse: "#1D7735", "inverse-text": "#F6F8AA",
        "hero-heading": "#1D7735", "hero-text": "#1D7735", chip: "#FFFFFF",
        handwrite: "#1D7735", "handwrite-hover": "#17622B", "on-handwrite": "#FFFFF4",
        speak: "#2F5F8A", "speak-hover": "#264E72", "on-speak": "#FFFFF4"
      }
    },
    {
      id: "sky", family: "sky", label: "Sky", from: "Yonsei University Press", mode: "light",
      v: {
        background: "#EAF4FB", foreground: "#0B3A75",
        primary: "#2AA9E4", "primary-hover": "#1494D0",
        secondary: "#9DBFE4", "secondary-soft": "#DDEAF7",
        accent: "#EE8A5E", "accent-soft": "#FBE2D6",
        muted: "#D5E9F6", "muted-strong": "#BBD9EF", "blue-soft": "#E2EFF9",
        border: "#A8C9E5", subtle: "#C8E0F2",
        "on-primary": "#062246", "on-secondary": "#062246", "on-accent": "#062246", "on-muted": "#0B3A75",
        surface: "#FFFFFF", "surface-text": "#0B3A75", "surface-muted": "#F1F7FC",
        inverse: "#0B3A75", "inverse-text": "#EAF4FB",
        "hero-heading": "#0B3A75", "hero-text": "#0B3A75", chip: "#FFFFFF",
        handwrite: "#0B3A75", "handwrite-hover": "#082C5B", "on-handwrite": "#FFFFFF",
        speak: "#5B4E9C", "speak-hover": "#4A3F83", "on-speak": "#FFFFFF"
      }
    },
    {
      id: "mono-dark", family: "mono", label: "Mono", from: "neutral greys", mode: "dark",
      v: {
        background: "#0A0A0A", foreground: "#F5F5F5",
        primary: "#E5E5E5", "primary-hover": "#CFCFCF",
        secondary: "#A3A3A3", "secondary-soft": "#262626",
        accent: "#808080", "accent-soft": "#1C1C1C",
        muted: "#262626", "muted-strong": "#404040", "blue-soft": "#262626",
        border: "#3A3A3A", subtle: "#A3A3A3",
        "on-primary": "#0A0A0A", "on-secondary": "#0A0A0A", "on-accent": "#0A0A0A", "on-muted": "#F5F5F5",
        surface: "#171717", "surface-text": "#F5F5F5", "surface-muted": "#262626",
        inverse: "#000000", "inverse-text": "#F5F5F5",
        "hero-heading": "#FFFFFF", "hero-text": "#D4D4D4", chip: "#F5F5F5",
        handwrite: "#525252", "handwrite-hover": "#5E5E5E", "on-handwrite": "#F5F5F5",
        speak: "#3E4A55", "speak-hover": "#4A5763", "on-speak": "#F5F5F5"
      }
    },
    {
      id: "topik-dark", family: "topik", label: "TOPIK Navy", from: "TOPIK and reading pages' dark mode", mode: "dark",
      v: {
        background: "#111827", foreground: "#F9FAFB",
        primary: "#6CC2D0", "primary-hover": "#5BB3C2",
        secondary: "#7C4CD7", "secondary-soft": "#201933",
        accent: "#E29D8D", "accent-soft": "#391B13",
        muted: "#2C3A4E", "muted-strong": "#3B4A60", "blue-soft": "#12193B",
        border: "#374151", subtle: "#CBD5E1",
        "on-primary": "#111827", "on-secondary": "#F9FAFB", "on-accent": "#111827", "on-muted": "#F9FAFB",
        surface: "#1F2937", "surface-text": "#F9FAFB", "surface-muted": "#111827",
        inverse: "#0F172A", "inverse-text": "#F9FAFB",
        "hero-heading": "#FFFFFF", "hero-text": "#E5E7EB", chip: "#F9FAFB",
        handwrite: "#D4A93F", "handwrite-hover": "#C29834", "on-handwrite": "#111827",
        speak: "#6FAE97", "speak-hover": "#5F9D86", "on-speak": "#111827"
      }
    },
    {
      id: "forest-dark", family: "forest", label: "Forest", from: "Home page's dark mode", mode: "dark",
      v: {
        background: "#0E2216", foreground: "#EFD0CA",
        primary: "#C1BCAC", "primary-hover": "#D0CCBF",
        secondary: "#979B8D", "secondary-soft": "#2A4535",
        accent: "#EFD0CA", "accent-soft": "#3A3230",
        muted: "#1F452A", "muted-strong": "#2E5A3C", "blue-soft": "#214E34",
        border: "#3A5A45", subtle: "#C1BCAC",
        "on-primary": "#10261A", "on-secondary": "#10261A", "on-accent": "#10261A", "on-muted": "#EFD0CA",
        surface: "#17331F", "surface-text": "#EFD0CA", "surface-muted": "#10261A",
        inverse: "#0A1A10", "inverse-text": "#EFD0CA",
        "hero-heading": "#FBF5F3", "hero-text": "#EFD0CA", chip: "#EFD0CA",
        handwrite: "#2A4535", "handwrite-hover": "#335240", "on-handwrite": "#EFD0CA",
        speak: "#3A5A45", "speak-hover": "#456A52", "on-speak": "#EFD0CA"
      }
    },
    {
      id: "mono", family: "mono", label: "Mono", from: "neutral greys", mode: "light",
      v: {
        background: "#F5F5F5", foreground: "#171717",
        primary: "#262626", "primary-hover": "#404040",
        secondary: "#A3A3A3", "secondary-soft": "#EDEDED",
        accent: "#525252", "accent-soft": "#E5E5E5",
        muted: "#EBEBEB", "muted-strong": "#D4D4D4", "blue-soft": "#F0F0F0",
        border: "#D4D4D4", subtle: "#737373",
        "on-primary": "#FAFAFA", "on-secondary": "#171717", "on-accent": "#FAFAFA", "on-muted": "#171717",
        surface: "#FFFFFF", "surface-text": "#171717", "surface-muted": "#F5F5F5",
        inverse: "#171717", "inverse-text": "#F5F5F5",
        "hero-heading": "#0A0A0A", "hero-text": "#262626", chip: "#FFFFFF",
        handwrite: "#525252", "handwrite-hover": "#404040", "on-handwrite": "#FAFAFA",
        speak: "#3E4A55", "speak-hover": "#33404A", "on-speak": "#FAFAFA"
      }
    },
    {
      id: "beige-dark", family: "beige", label: "Beige", from: "Tue-Wed Korean, at night", mode: "dark",
      v: {
        background: "#1E1812", foreground: "#EFE3D6",
        primary: "#C9A57E", "primary-hover": "#D7B793",
        secondary: "#8C6A47", "secondary-soft": "#2E241A",
        accent: "#D9B48C", "accent-soft": "#3A2C1F",
        muted: "#2A2119", "muted-strong": "#3A2E23", "blue-soft": "#241C15",
        border: "#4A3B2D", subtle: "#BFAE98",
        "on-primary": "#1E1812", "on-secondary": "#FFF8EE", "on-accent": "#1E1812", "on-muted": "#EFE3D6",
        surface: "#271F17", "surface-text": "#EFE3D6", "surface-muted": "#30261C",
        inverse: "#140F0A", "inverse-text": "#EFE3D6",
        "hero-heading": "#F7EEE3", "hero-text": "#E0D2C1", chip: "#EFE3D6",
        handwrite: "#6B5E3A", "handwrite-hover": "#7A6C45", "on-handwrite": "#FFF8EE",
        speak: "#4C655A", "speak-hover": "#577366", "on-speak": "#FFF8EE"
      }
    },
    {
      id: "sand-dark", family: "sand", label: "Sand & Fern", from: "공학 학술한국어, at night", mode: "dark",
      v: {
        background: "#141C15", foreground: "#F2E8CF",
        primary: "#A7C957", "primary-hover": "#B6D46E",
        secondary: "#386641", "secondary-soft": "#1E2B20",
        accent: "#E07A7C", "accent-soft": "#3A1F20",
        muted: "#1F2A20", "muted-strong": "#2C3A2D", "blue-soft": "#19231A",
        border: "#33453A", subtle: "#C9D5A8",
        "on-primary": "#141C15", "on-secondary": "#F2E8CF", "on-accent": "#141C15", "on-muted": "#F2E8CF",
        surface: "#1B251C", "surface-text": "#F2E8CF", "surface-muted": "#233024",
        inverse: "#0E140F", "inverse-text": "#F2E8CF",
        "hero-heading": "#FBF8EF", "hero-text": "#E6DDC2", chip: "#F2E8CF",
        handwrite: "#4E7A3A", "handwrite-hover": "#5A8944", "on-handwrite": "#F2E8CF",
        speak: "#2F5A64", "speak-hover": "#376873", "on-speak": "#F2E8CF"
      }
    },
    {
      id: "ivory-dark", family: "ivory", label: "Ivory & Ember", from: "강태홍, at night", mode: "dark",
      v: {
        background: "#1A1917", foreground: "#F2EEE4",
        primary: "#EB5E28", "primary-hover": "#F07443",
        secondary: "#6F685D", "secondary-soft": "#2A2824",
        accent: "#CCC5B9", "accent-soft": "#2E2B27",
        muted: "#262420", "muted-strong": "#34312C", "blue-soft": "#211F1C",
        border: "#3F3B35", subtle: "#CCC5B9",
        "on-primary": "#1A1917", "on-secondary": "#F2EEE4", "on-accent": "#1A1917", "on-muted": "#F2EEE4",
        surface: "#22201D", "surface-text": "#F2EEE4", "surface-muted": "#2B2925",
        inverse: "#121110", "inverse-text": "#F2EEE4",
        "hero-heading": "#FFFCF2", "hero-text": "#DCD6CA", chip: "#F2EEE4",
        handwrite: "#5E5850", "handwrite-hover": "#6A645B", "on-handwrite": "#FFFCF2",
        speak: "#4D5A61", "speak-hover": "#58666E", "on-speak": "#FFFCF2"
      }
    },
    {
      id: "mint-dark", family: "mint", label: "Mint & Plum", from: "문지현, at night", mode: "dark",
      v: {
        background: "#161114", foreground: "#EFF9F0",
        primary: "#C9A3B0", "primary-hover": "#D6B5C0",
        secondary: "#6B4D57", "secondary-soft": "#2A1F24",
        accent: "#DDC8C4", "accent-soft": "#33282A",
        muted: "#231B1F", "muted-strong": "#33282D", "blue-soft": "#1E171A",
        border: "#43353B", subtle: "#C9B9B6",
        "on-primary": "#161114", "on-secondary": "#EFF9F0", "on-accent": "#161114", "on-muted": "#EFF9F0",
        surface: "#1F181B", "surface-text": "#EFF9F0", "surface-muted": "#281F23",
        inverse: "#0F0B0D", "inverse-text": "#EFF9F0",
        "hero-heading": "#FBFEFB", "hero-text": "#DCE8DD", chip: "#EFF9F0",
        handwrite: "#4F6C57", "handwrite-hover": "#5A7B63", "on-handwrite": "#FFFFFF",
        speak: "#4C5B75", "speak-hover": "#576882", "on-speak": "#FFFFFF"
      }
    },
    {
      id: "lemon-dark", family: "lemon", label: "Lemon", from: "HowToStudyKorean, at night", mode: "dark",
      v: {
        background: "#141A0C", foreground: "#F6F8AA",
        primary: "#E8846A", "primary-hover": "#EE9881",
        secondary: "#7FB5D7", "secondary-soft": "#1B2833",
        accent: "#E8846A", "accent-soft": "#3A2119",
        muted: "#1F2712", "muted-strong": "#2C3719", "blue-soft": "#17222B",
        border: "#3B4A22", subtle: "#D8EBB4",
        "on-primary": "#141A0C", "on-secondary": "#141A0C", "on-accent": "#141A0C", "on-muted": "#F6F8AA",
        surface: "#1A2210", "surface-text": "#F6F8AA", "surface-muted": "#222C15",
        inverse: "#0E1308", "inverse-text": "#F6F8AA",
        "hero-heading": "#FFFFF4", "hero-text": "#EEF19C", chip: "#F6F8AA",
        handwrite: "#2F6B3F", "handwrite-hover": "#377A49", "on-handwrite": "#FFFFF4",
        speak: "#2F5F8A", "speak-hover": "#376C9C", "on-speak": "#FFFFF4"
      }
    },
    {
      id: "sky-dark", family: "sky", label: "Sky", from: "Yonsei University Press, at night", mode: "dark",
      v: {
        background: "#0A1628", foreground: "#EAF4FB",
        primary: "#2AA9E4", "primary-hover": "#4DB8EA",
        secondary: "#2E5C8F", "secondary-soft": "#122640",
        accent: "#EE8A5E", "accent-soft": "#3A2116",
        muted: "#132338", "muted-strong": "#1D3350", "blue-soft": "#0F1E33",
        border: "#27426A", subtle: "#9DBFE4",
        "on-primary": "#062246", "on-secondary": "#EAF4FB", "on-accent": "#0A1628", "on-muted": "#EAF4FB",
        surface: "#10213A", "surface-text": "#EAF4FB", "surface-muted": "#172B48",
        inverse: "#06101E", "inverse-text": "#EAF4FB",
        "hero-heading": "#FFFFFF", "hero-text": "#D5E9F6", chip: "#EAF4FB",
        handwrite: "#1D3350", "handwrite-hover": "#27426A", "on-handwrite": "#EAF4FB",
        speak: "#3E3570", "speak-hover": "#4A4084", "on-speak": "#EAF4FB"
      }
    }
  ];
  const BY_ID = new Map(THEMES.map(theme => [theme.id, theme]));

  /* The palette names pages used to define themselves — --light-background
     and friends — are kept as aliases, so nothing that still reads one
     breaks. */
  const ALIASED = ["background", "foreground", "primary", "primary-hover", "secondary", "secondary-soft",
    "accent", "accent-soft", "muted", "muted-strong", "blue-soft", "border", "subtle"];

  /* WCAG contrast between two #RRGGBB colours. */
  function luminance(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [n >> 16, (n >> 8) & 255, n & 255]
      .map(c => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); })
      .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
  }
  function contrast(a, b) {
    const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  }
  /* The primary where it reads against `bg`, else that background's text. A
     palette's primary was picked for its own page's backgrounds — TOPIK's
     pale cyan on navy, the beige page's brown on cream — and small coloured
     labels need it to stay legible on every page's backgrounds. */
  const readable = (v, bg, text) => (contrast(v.primary, v[bg]) >= 3 ? v.primary : v[text]);

  function rule(theme) {
    const v = Object.assign({}, theme.v);
    v["on-fill"] = v["on-fill"] || v["on-primary"];
    v["hero-kicker"] = v["hero-kicker"] || readable(v, "background", "hero-text");
    v["inverse-kicker"] = readable(v, "inverse", "inverse-text");
    v["surface-kicker"] = readable(v, "surface", "surface-text");
    v["on-chip"] = v["on-chip"] || (theme.mode === "dark" ? v.background : (v["surface-text"]));
    const lines = Object.keys(v).map(name => "--" + name + ":" + v[name] + ";");
    ALIASED.forEach(name => lines.push("--light-" + name + ":" + v[name] + ";"));
    return 'html[data-palette="' + theme.id + '"]{color-scheme:' + theme.mode + ";" + lines.join("") + "}";
  }

  /* Site-wide fixes every page shares, and the plain fallback picker, which
     the nav island (assets/ui, islands/site-nav.tsx) replaces with its own.
     `html .progress` beats a page's own .progress rule: in Forest the old
     fill (--secondary) and track (--muted-strong) were the same colour, so
     the bar could not be seen. */
  const BASE_CSS = ""
    + "html .progress{background:color-mix(in srgb,var(--surface-text) 16%,var(--surface));border-radius:999px;}"
    + "html .progress>div,html .progress>.progress-fill,html .progress-fill{background:var(--surface-text);border-radius:999px;}"
    + ".theme-picker{position:relative;display:inline-flex;align-items:center;gap:6px;flex:none;}"
    + ".theme-picker select{appearance:none;-webkit-appearance:none;box-sizing:border-box;width:auto;min-width:0;"
    + "height:auto;min-height:40px;margin:0;padding:0 13px;color:var(--surface-text);background:var(--surface-muted);"
    + "border:1px solid transparent;border-radius:var(--radius-md,6px);box-shadow:none;"
    + "font-family:inherit;font-size:inherit;font-weight:700;line-height:normal;cursor:pointer;}"
    + ".theme-picker select:hover{border-color:var(--primary);}"
    + ".theme-picker select:focus-visible{outline:2px solid var(--primary);outline-offset:2px;}"
    + ".theme-picker-label{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;}"
    + ".site-header .brand{flex:1 1 auto;min-width:0;}"
    + ".site-header .header-link{white-space:nowrap;}"
    + "@media print{.theme-picker{display:none;}}";

  const style = document.createElement("style");
  style.id = "site-theme";
  style.textContent = THEMES.map(rule).join("\n") + "\n" + BASE_CSS;
  (document.head || document.documentElement).appendChild(style);

  function read(key) {
    try { return localStorage.getItem(key); } catch (_) { return null; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, value); } catch (_) {}
  }
  const darkQuery = (() => { try { return window.matchMedia("(prefers-color-scheme: dark)"); } catch (_) { return null; } })();
  const systemMode = () => (darkQuery && darkQuery.matches ? "dark" : "light");

  /* A theme is a family with a light and a dark palette. */
  const FAMILIES = [];
  THEMES.forEach(theme => {
    let family = FAMILIES.find(f => f.id === theme.family);
    if (!family) {
      family = { id: theme.family, label: theme.label, from: theme.from };
      FAMILIES.push(family);
    }
    family[theme.mode] = theme;
  });
  const FAMILY_BY_ID = new Map(FAMILIES.map(f => [f.id, f]));
  const MODES = ["light", "dark", "auto"];

  /* What was picked: the theme and the mode. Before themes had two modes
     each, the key held one palette; that palette's family and mode carry
     over. Nothing picked: Forest, following the system. */
  function initial() {
    const savedMode = read(MODE_KEY);
    const saved = read(KEY);
    let family = saved && FAMILY_BY_ID.has(saved) ? saved : null;
    let mode = MODES.includes(savedMode) ? savedMode : null;
    if (!family && saved && BY_ID.has(saved)) {
      family = BY_ID.get(saved).family;
      mode = mode || BY_ID.get(saved).mode;
    }
    if (!family && saved && LEGACY_IDS[saved]) {
      family = LEGACY_IDS[saved][0];
      mode = mode || LEGACY_IDS[saved][1];
    }
    const legacy = read(LEGACY_KEY);
    if (!family) family = DEFAULT_FAMILY;
    /* No mode saved yet but a theme was: a choice from before modes, when
       picking a theme also picked its light or dark half. Keep that half
       rather than switching the reader to Auto. */
    if (!mode && saved) {
      if (legacy === "dark" || legacy === "light") mode = legacy;
      else if (BY_ID.has(saved)) mode = BY_ID.get(saved).mode;
    }
    if (!mode && (legacy === "dark" || legacy === "light")) mode = legacy;
    return { family, mode: mode || "auto" };
  }

  let current = { family: DEFAULT_FAMILY, mode: "auto", resolved: "light", palette: DEFAULT_FAMILY };
  function apply(choice) {
    const family = FAMILY_BY_ID.get(choice.family) || FAMILY_BY_ID.get(DEFAULT_FAMILY);
    const mode = MODES.includes(choice.mode) ? choice.mode : "auto";
    const resolved = mode === "auto" ? systemMode() : mode;
    const palette = family[resolved] || family.light || family.dark;
    current = { family: family.id, mode, resolved: palette.mode, palette: palette.id };
    const root = document.documentElement;
    root.dataset.palette = palette.id;
    root.dataset.theme = palette.mode;
    root.dataset.themeMode = mode;
    root.style.colorScheme = palette.mode;
    document.querySelectorAll("select[data-site-theme]").forEach(select => { select.value = family.id; });
    document.querySelectorAll("select[data-site-mode]").forEach(select => { select.value = mode; });
    try {
      window.dispatchEvent(new CustomEvent("site-theme-change", {
        detail: { id: family.id, family: family.id, mode, resolved: palette.mode, palette: palette.id }
      }));
    } catch (_) {}
  }
  function save() {
    write(KEY, current.family);
    write(MODE_KEY, current.mode);
    /* The archive pages only know light and dark. */
    write(LEGACY_KEY, current.resolved);
  }
  function set(family) {
    if (FAMILY_BY_ID.has(family)) { apply({ family, mode: current.mode }); save(); return; }
    /* A palette id, as the old API took: its family, in its mode. */
    if (BY_ID.has(family)) { const theme = BY_ID.get(family); apply({ family: theme.family, mode: theme.mode }); save(); }
  }
  function setMode(mode) {
    if (!MODES.includes(mode)) return;
    apply({ family: current.family, mode });
    save();
  }

  apply(initial());

  /* Another tab picked a theme or a mode: follow it. */
  window.addEventListener("storage", event => {
    if (event.key === KEY || event.key === MODE_KEY) apply(initial());
  });
  /* Auto follows the system's light/dark switch. */
  if (darkQuery) {
    const follow = () => { if (current.mode === "auto") apply({ family: current.family, mode: "auto" }); };
    if (darkQuery.addEventListener) darkQuery.addEventListener("change", follow);
    else if (darkQuery.addListener) darkQuery.addListener(follow);
  }

  function mountPicker() {
    if (document.querySelector("select[data-site-theme]") || document.querySelector("[data-ui-nav]")) return;
    const host = document.querySelector(".site-header .header-actions")
      || document.querySelector(".site-header .header-inner")
      || document.querySelector(".header-actions");
    if (!host) return;
    const label = document.createElement("span");
    label.className = "theme-picker";
    label.innerHTML = '<label><span class="theme-picker-label">Theme</span>'
      + '<select data-site-theme aria-label="Colour theme" title="Colour theme">'
      + FAMILIES.map(f => '<option value="' + f.id + '">' + f.label + "</option>").join("")
      + "</select></label>"
      + '<label><span class="theme-picker-label">Mode</span>'
      + '<select data-site-mode aria-label="Light or dark" title="Light or dark">'
      + '<option value="light">Light</option><option value="dark">Dark</option><option value="auto">Auto</option>'
      + "</select></label>";
    host.appendChild(label);
    const theme = label.querySelector("select[data-site-theme]");
    const mode = label.querySelector("select[data-site-mode]");
    theme.value = current.family;
    mode.value = current.mode;
    theme.addEventListener("change", () => set(theme.value));
    mode.addEventListener("change", () => setMode(mode.value));
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountPicker);
  else mountPicker();

  /* Each theme's colours for a swatch: the page, a card, and the fill. */
  const swatch = theme => theme ? { background: theme.v.background, surface: theme.v.surface, text: theme.v["surface-text"], primary: theme.v.primary } : null;
  window.SiteTheme = {
    THEMES: FAMILIES.map(f => ({ id: f.id, label: f.label, from: f.from, light: swatch(f.light), dark: swatch(f.dark) })),
    MODES,
    current: () => current.family,
    mode: () => current.mode,
    resolved: () => current.resolved,
    palette: () => current.palette,
    set,
    setMode
  };
}());
