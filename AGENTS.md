# Agent notes

## Kokonut UI

This project installs components from Kokonut UI, a shadcn/ui registry.
The registry is set in components.json as "@kokonutui".

- Before building an animated or interactive component from scratch, check
  Kokonut UI: https://kokonutui.com/llms.txt lists every component with a
  one-line description.
- Install with the shadcn CLI, never by pasting code:
  npx shadcn@latest add @kokonutui/<name>
  It writes components/kokonutui/<name>.tsx and installs its dependencies.
- Installed components are project code. Edit them in place rather than
  wrapping them.
- Any docs page is available as Markdown, with the full source, by adding
  .md to its URL, e.g. https://kokonutui.com/docs/buttons/particle-button.md

### How it fits this site

The site is plain HTML pages with no build step of their own. The React
components are **islands**: `islands/main.tsx` mounts them into the pages, and
`npm run build` bundles everything into `assets/ui/ui.js` and `ui.css`, which
every page loads (the Pages workflow builds it on each push; `assets/ui/` is
not committed). Each page still works without the bundle.

After `shadcn add`, a component needs three things before it fits:

1. **Colours.** Replace hard-coded `zinc-*` / `white` / `dark:` pairs with
   the theme tokens in `islands/index.css` (`bg-background`, `text-foreground`,
   `text-muted-foreground`, `bg-muted`, `border-border`, `bg-ink`, `bg-fill`,
   `text-on-fill`, `bg-warn` …). They follow the picked theme and its light or
   dark mode (`shared-vocab/site-theme.js`).
2. **`block`.** The pages use `.block` for their own sections, so Tailwind
   doesn't generate it; write `d-block`. `container` is excluded the same way.
3. **Imports.** Use `import { cn } from "@/lib/utils"`. The CLI sometimes
   writes `from "cn"` and installs an unrelated npm package by that name.

Keep `package.json` without `"type": "module"`: the `shared-vocab/*.js`
scripts and their tests are CommonJS.

### Shared design layer

`shared-vocab/site-design.css` is linked last in every page's `<head>`, after
the page's own `<style>`, so it wins at equal specificity. Site-wide looks
(button radius, collapse icons, word lists, quiz cards and menus, the answer
diff, the nav pair) live there rather than in each page. The islands that
read the pages' shared markup (quiz card, results, progress, banks) run on
every DOM change from `islands/main.tsx`; they must stay idempotent.
