# Graph Report - korean  (2026-12-04)

## Corpus Check
- 113 files · ~1,400,880 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 1, .csv 1)

## Summary
- 1644 nodes · 2942 edges · 95 communities (82 shown, 13 thin omitted)
- Extraction: 93% EXTRACTED · 7% INFERRED · 0% AMBIGUOUS · INFERRED: 194 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `bc7d4af7`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- create
- test-study-plan.js
- shared-vocab.js
- build-shared-vocab.js
- study-plan.js
- Interactive Quiz UI
- static.yml
- cloud-sync.js
- korean-grammar.js
- bank-edits.js
- card-stack.tsx
- open
- test-grammar-templates.js
- build-topik-i.js
- test-romanization.js
- create
- quiz-popout.js
- study-log.js
- build-topik-1500.js
- profile-dropdown.tsx
- create
- reading-sentences.js
- review-selector.js
- site-theme.js
- activity-terrain.tsx
- word-notes.js
- auto-keyboard.js
- build-topik-i-pdf.js
- currency-transfer.tsx
- reading-vocab.js
- ref_fs
- test-review-banks.js
- nest
- Archive
- action-search-bar.tsx
- buildBank
- package.json
- liquid-slider.tsx
- smooth-tab.tsx
- promise-toast.tsx
- globals.d.ts
- ManageApp
- components.json
- hold-button.tsx
- select.tsx
- bento-grid.tsx
- cn
- compilerOptions
- carousel-cards.tsx
- undo-button.tsx
- utils.ts
- main.tsx
- site-nav.tsx
- create
- NotificationStack
- quiz.tsx
- dashboard.tsx
- receipt-printer.tsx
- particle-button.tsx
- switch-button.tsx
- cart-button.tsx
- signature-pad.tsx
- stack-panel.tsx
- GridEngine
- ai-diff-review.tsx
- WidgetGrid
- wordbank.tsx
- quiz-auto.tsx
- grammar-drill.js
- remember
- signaturePad
- test-grammar-drill.js
- menu-advanced.ts
- test-auto-keyboard.js
- test-grammar-breakdown.js
- scripts
- scroll-index.tsx
- stepBody
- popover.tsx
- RevenueWidget
- button.tsx
- create
- StackPanelDemo
- runTask
- review-banks.js

## God Nodes (most connected - your core abstractions)
1. `cn()` - 105 edges
2. `react` - 39 edges
3. `create()` - 31 edges
4. `ActionSearchBar()` - 26 edges
5. `ActivityTerrain()` - 23 edges
6. `lucide-react` - 23 edges
7. `ManageApp()` - 21 edges
8. `mount()` - 21 edges
9. `ProfileDropdown()` - 19 edges
10. `SmoothTab()` - 17 edges

## Surprising Connections (you probably didn't know these)
- `Quizzes fit the screen` --references--> `fitCards()`  [INFERRED]
  AGENTS.md → islands/quiz-auto.tsx
- `Word bank rails` --references--> `CarouselCards()`  [INFERRED]
  AGENTS.md → components/kokonutui/carousel-cards.tsx
- `Quiz menus: Advanced and "This quiz"` --references--> `gateStarts()`  [INFERRED]
  AGENTS.md → islands/quiz-auto.tsx
- `Grammar Practice (Today's Tasks)` --references--> `choiceHints()`  [INFERRED]
  AGENTS.md → shared-vocab/grammar-drill.js
- `Grammar Practice (Today's Tasks)` --references--> `hintText()`  [INFERRED]
  AGENTS.md → shared-vocab/grammar-drill.js

## Import Cycles
- None detected.

## Communities (95 total, 13 thin omitted)

### Community 0 - "create"
Cohesion: 0.11
Nodes (47): buildCorpus(), addSentence(), distractorsFor(), create(), blankQuestions(), chunkQuestions(), conceptQuestions(), oddOne() (+39 more)

### Community 1 - "test-study-plan.js"
Cohesion: 0.08
Nodes (20): addDays(), bankConfig, BOOK_ORDER, built, candidate(), CONFIG, context, failures (+12 more)

### Community 2 - "shared-vocab.js"
Cohesion: 0.06
Nodes (33): Features, FINISHED TASKS, Structure, TODO, 한국어, asArray(), bucketBySource(), forLesson() (+25 more)

### Community 3 - "build-shared-vocab.js"
Cohesion: 0.08
Nodes (33): build(), addEntry(), CHO, CHO_J, csvCell(), emit(), emitted, fs (+25 more)

### Community 4 - "study-plan.js"
Cohesion: 0.10
Nodes (21): answer(), configFor(), createRun(), current(), dayTasks(), enter(), findTask(), groupFrom() (+13 more)

### Community 5 - "Interactive Quiz UI"
Cohesion: 0.07
Nodes (29): 10. Content and naming rules, 11. CSS token starter, 12. Base page-shell CSS, 13. Reproduction checklist, 1. Color system, 2. Design principles, 3. Typography, 4. Geometry, spacing, and motion (+21 more)

### Community 6 - "static.yml"
Cohesion: 0.07
Nodes (27): concurrency, cancel-in-progress, group, environment, runs-on, steps, name, url (+19 more)

### Community 7 - "cloud-sync.js"
Cohesion: 0.14
Nodes (29): announce(), better(), client(), clock(), hasSavedSession(), load(), paintSignedIn(), paintStatus() (+21 more)

### Community 8 - "korean-grammar.js"
Cohesion: 0.08
Nodes (32): build(), fillSlots(), fillsSlot(), normalizeForm(), slotsFor(), supports(), templateFor(), attachEu() (+24 more)

### Community 9 - "bank-edits.js"
Cohesion: 0.29
Nodes (9): apply(), fill(), getField(), mount(), read(), setField(), signedIn(), storage() (+1 more)

### Community 10 - "card-stack.tsx"
Cohesion: 0.07
Nodes (38): ACCENT, Art(), Body, CardStack(), handlePointerUp(), CardStackProps, cardState(), clearance() (+30 more)

### Community 11 - "open"
Cohesion: 0.23
Nodes (12): better(), collection(), open(), put(), readAll(), settle(), task(), tasks() (+4 more)

### Community 12 - "test-grammar-templates.js"
Cohesion: 0.13
Nodes (13): adjectives, forms, fs, missing, nouns, PAGES, path, places (+5 more)

### Community 13 - "build-topik-i.js"
Cohesion: 0.18
Nodes (10): build(), CONJUNCTIONS, decode(), fs, niklEntries(), path, POS_FROM_NIKL, tidy() (+2 more)

### Community 14 - "test-romanization.js"
Cohesion: 0.15
Nodes (12): CHO, expected(), fs, JONG, JUNG, offRule, PAGES, path (+4 more)

### Community 15 - "create"
Cohesion: 0.27
Nodes (13): create(), accepts(), changed(), down(), drawSegment(), drawStroke(), fit(), move() (+5 more)

### Community 16 - "quiz-popout.js"
Cohesion: 0.32
Nodes (12): closePopout(), confirmEnd(), dismissConfirm(), ensureExitBar(), fitToViewport(), focusTarget(), labelToggles(), openPopout() (+4 more)

### Community 17 - "study-log.js"
Cohesion: 0.37
Nodes (12): amend(), answer(), flush(), lastError(), load(), localDay(), runOf(), save() (+4 more)

### Community 18 - "build-topik-1500.js"
Cohesion: 0.17
Nodes (9): buckets, fs, line(), ORDER, out, path, perDay, source (+1 more)

### Community 19 - "profile-dropdown.tsx"
Cohesion: 0.07
Nodes (39): Account, AccountStatus, AccountTheme, Avatar(), AVATAR_TONES, EASE_OUT, face(), HoldSignOut() (+31 more)

### Community 20 - "create"
Cohesion: 0.35
Nodes (9): create(), accepted(), check(), checkIn(), otherWordMeant(), spacingOff(), wordIn(), normalize() (+1 more)

### Community 21 - "reading-sentences.js"
Cohesion: 0.35
Nodes (8): demand(), fillSlots(), groupByPos(), has(), make(), particleSwaps(), supports(), variantFits()

### Community 22 - "review-selector.js"
Cohesion: 0.33
Nodes (10): accuracy(), assess(), isObject(), merge(), poolStats(), score(), seeded(), select() (+2 more)

### Community 23 - "site-theme.js"
Cohesion: 0.29
Nodes (10): apply(), contrast(), initial(), luminance(), mountPicker(), read(), save(), set() (+2 more)

### Community 24 - "activity-terrain.tsx"
Cohesion: 0.09
Nodes (31): ActivityTerrain(), handleKeyDown(), handlePointerDown(), handlePointerLeave(), handlePointerMove(), hover(), localPoint(), ActivityTerrainProps (+23 more)

### Community 25 - "word-notes.js"
Cohesion: 0.29
Nodes (8): get(), groupFor(), groupForKorean(), groupIdFor(), has(), noteForKorean(), posForKorean(), resolve()

### Community 26 - "auto-keyboard.js"
Cohesion: 0.31
Nodes (7): compose(), convertValue(), enabled(), jamoFor(), toHangul(), toLatin(), units()

### Community 27 - "build-topik-i-pdf.js"
Cohesion: 0.24
Nodes (7): body, days, esc(), fs, kr(), path, sizes

### Community 28 - "currency-transfer.tsx"
Cohesion: 0.10
Nodes (31): CurrencyTransfer(), CurrencyTransferProps, DEFAULT_FROM, DEFAULT_TO, face(), formatNumber(), getCurrencySymbol(), initialsOf() (+23 more)

### Community 29 - "reading-vocab.js"
Cohesion: 0.39
Nodes (8): buildBank(), scanEnglish(), scanKorean(), isSyllable(), romanize(), romanizeRun(), romanizeSyllable(), scanWithMap()

### Community 30 - "ref_fs"
Cohesion: 0.29
Nodes (5): body, days, esc(), fs, { WORDS }

### Community 31 - "test-review-banks.js"
Cohesion: 0.25
Nodes (5): fs, path, problems, ROOT, vm

### Community 32 - "nest"
Cohesion: 0.39
Nodes (7): injectStyle(), nest(), draw(), has(), head(), sync(), wire()

### Community 33 - "Archive"
Cohesion: 0.40
Nodes (4): Archive, Bringing one back, What is here, What they still depend on

### Community 34 - "action-search-bar.tsx"
Cohesion: 0.09
Nodes (32): Action, ActionSearchBar(), choose(), finishRun(), handleEnter(), handleNavKey(), moveHighlight(), popPage() (+24 more)

### Community 45 - "package.json"
Cohesion: 0.12
Nodes (21): description, devDependencies, tailwindcss@^4.3.5, @tailwindcss/vite@^4.3.5, @types/node@^26.6.11, @types/react@^19.3.3, @types/react-dom@^19.3.0, typescript@^7.0.2 (+13 more)

### Community 46 - "liquid-slider.tsx"
Cohesion: 0.16
Nodes (18): bodyPath(), Bubble, clamp(), COLUMN_X, DEPTH, f(), FLAT, haptic() (+10 more)

### Community 47 - "smooth-tab.tsx"
Cohesion: 0.10
Nodes (17): ACTIVITY, BARS, clamp(), DEFAULT_TABS, Drag, EASE_OUT, indicatorRect(), lerp() (+9 more)

### Community 48 - "promise-toast.tsx"
Cohesion: 0.11
Nodes (24): ActionButton(), Counted(), countTo(), DEMO_TASKS, DemoTask, EASE_OUT, ICON_TONE, linesFor() (+16 more)

### Community 49 - "globals.d.ts"
Cohesion: 0.09
Nodes (6): BankChange, BankConfig, BankField, BankSpec, Swatch, Window

### Community 50 - "ManageApp"
Cohesion: 0.14
Nodes (28): Bank, bare, editableBanks(), Entry, getField(), GRAMMAR, Group, loadBank() (+20 more)

### Community 51 - "components.json"
Cohesion: 0.10
Nodes (19): aliases, components, hooks, lib, ui, utils, iconLibrary, registries (+11 more)

### Community 52 - "hold-button.tsx"
Cohesion: 0.17
Nodes (17): DrawnCheck(), EASE_OUT, HOLD_KEYS, HoldButton(), complete(), endHold(), handleKeyDown(), handleKeyUp() (+9 more)

### Community 53 - "select.tsx"
Cohesion: 0.15
Nodes (13): COPIED, done, eligible(), enhance(), enhanceSelects(), visit(), hostLook(), Listener (+5 more)

### Community 54 - "bento-grid.tsx"
Cohesion: 0.06
Nodes (31): BAR_KEYS, Bars(), Body, CellProps, Check(), DAY_LABELS, DEMO_WIDGETS, DragState (+23 more)

### Community 55 - "cn"
Cohesion: 0.18
Nodes (14): Loader(), LoaderProps, RINGS, SIZE_CONFIG, Drawer(), DrawerContent(), DrawerDescription(), DrawerFooter() (+6 more)

### Community 56 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, allowJs, isolatedModules, jsx, lib, module, moduleResolution, noEmit (+5 more)

### Community 57 - "carousel-cards.tsx"
Cohesion: 0.14
Nodes (19): CardDetails(), CarouselCardsProps, clamp(), DEFAULT_ITEMS, FavoriteButton(), maxScroll(), nearestIndex(), RailCard() (+11 more)

### Community 58 - "undo-button.tsx"
Cohesion: 0.27
Nodes (7): Countdown(), EASE_OUT, isEditable(), Phase, pillPath(), UndoButton(), UndoButtonProps

### Community 59 - "utils.ts"
Cohesion: 0.15
Nodes (13): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, lucide-react@^1.85.0, motion@^14.14.0, tailwind-merge@^3.7.2, vaul@^1.1.2, class-variance-authority (+5 more)

### Community 60 - "main.tsx"
Cohesion: 0.19
Nodes (17): mountTabs(), remember(), wireExportMenus(), enhance(), titleIcons(), mount(), ready(), scoped() (+9 more)

### Community 61 - "site-nav.tsx"
Cohesion: 0.18
Nodes (15): StackPage, Notice, Avatar(), dismissed(), initialsOf(), NOTICE_LOOK, readName(), SiteNav() (+7 more)

### Community 62 - "create"
Cohesion: 0.27
Nodes (14): create(), answerSentence(), compound(), explain(), formIndex(), joinNote(), nounWithParticles(), order() (+6 more)

### Community 64 - "NotificationStack"
Cohesion: 0.15
Nodes (21): DEFAULT_NOTIFICATIONS, dismissDirection(), Drag, NotificationContent(), NotificationStack(), dismiss(), finishDismiss(), handleCardKeyDown() (+13 more)

### Community 65 - "quiz.tsx"
Cohesion: 0.11
Nodes (24): ReceiptLine, armThrow(), autoParticles(), watchThrows(), deckUp(), FLIGHT, fly(), HOME (+16 more)

### Community 66 - "dashboard.tsx"
Cohesion: 0.13
Nodes (23): WidgetGridItem, WidgetLayoutItem, WidgetSize, dateOf(), Day, dayLabel(), describe(), fmtMinutes() (+15 more)

### Community 67 - "receipt-printer.tsx"
Cohesion: 0.14
Nodes (17): BARS, damp(), DEFAULT_ITEMS, haptic(), Phase, Receipt(), ReceiptItem, ReceiptPrinter() (+9 more)

### Community 68 - "particle-button.tsx"
Cohesion: 0.17
Nodes (16): Burst(), burstColor(), Check(), createParticles(), EASE_OUT, isPromiseLike(), LABEL_TRANSITION, Particle (+8 more)

### Community 69 - "switch-button.tsx"
Cohesion: 0.09
Nodes (38): ANIMATED_PROPS, ensureRevealStyle(), morph(), prefersReducedMotion(), RAY_ANGLES, RAYS, revealFrom(), SIZES (+30 more)

### Community 70 - "cart-button.tsx"
Cohesion: 0.18
Nodes (10): AddToCartButton(), AddToCartButtonProps, CartButton(), CartButtonProps, CartItem, DEFAULT_ITEMS, EASE_OUT, MinusGlyph() (+2 more)

### Community 71 - "signature-pad.tsx"
Cohesion: 0.19
Nodes (13): schedule(), clamp(), paint(), Point, quad(), SignaturePad(), handlePointerDown(), handlePointerMove() (+5 more)

### Community 72 - "stack-panel.tsx"
Cohesion: 0.14
Nodes (15): EASE_OUT, HEIGHT, Origin, Page(), PUSH, RowView(), StackPanel(), onDragEnd() (+7 more)

### Community 73 - "GridEngine"
Cohesion: 0.18
Nodes (7): createBody(), GridEngine, isSettled(), near(), r2(), r3(), snapBody()

### Community 74 - "ai-diff-review.tsx"
Cohesion: 0.09
Nodes (24): AIDiffReview(), decide(), decideAll(), AIDiffReviewProps, blockColor(), ChangeBar(), Collapse(), countLines() (+16 more)

### Community 75 - "WidgetGrid"
Cohesion: 0.24
Nodes (8): clampSpan(), contains(), moveItem(), narrowSpan(), normalizeLayout(), sizeForSpan(), WidgetCell(), WidgetGrid()

### Community 76 - "wordbank.tsx"
Cohesion: 0.15
Nodes (18): Word bank rails, CarouselCards(), RailItem, Art(), BankData, Book, Found, GenericBank() (+10 more)

### Community 77 - "quiz-auto.tsx"
Cohesion: 0.11
Nodes (31): addDontKnow(), answered(), autoReceipts(), boxesOf(), CARD_START(), diff(), diffAnswers(), diffHtml() (+23 more)

### Community 78 - "grammar-drill.js"
Cohesion: 0.11
Nodes (29): Grammar Practice (Today's Tasks), align(), carries(), check(), choiceHints(), diagnose(), dialogueGap(), distance() (+21 more)

### Community 79 - "remember"
Cohesion: 0.26
Nodes (10): readData(), remember(), siblingRoot(), useHostData(), mountDashboard(), publishNotices(), StatsGrid(), Terrain() (+2 more)

### Community 81 - "test-grammar-drill.js"
Cohesion: 0.15
Nodes (9): assert, data, fs, path, records, ROOT, t, twoUnits (+1 more)

### Community 82 - "menu-advanced.ts"
Cohesion: 0.12
Nodes (26): Agent notes, Caching, How it fits this site, Kokonut UI, Quiz menus: Advanced and "This quiz", Quizzes fit the screen, Shared design layer, boxNames() (+18 more)

### Community 83 - "test-auto-keyboard.js"
Cohesion: 0.24
Nodes (6): assert, fire(), listeners, makeBox(), path, type()

### Community 84 - "test-grammar-breakdown.js"
Cohesion: 0.15
Nodes (7): assert, B, data, fs, path, ROOT, words

### Community 85 - "scripts"
Cohesion: 0.50
Nodes (4): scripts, build, dev, typecheck

### Community 86 - "scroll-index.tsx"
Cohesion: 0.36
Nodes (6): easeInOut(), markTicks(), SampleArticle(), ScrollIndex(), ScrollIndexProps, Section

### Community 87 - "stepBody"
Cohesion: 0.67
Nodes (3): clampTilt(), integrate(), stepBody()

### Community 88 - "popover.tsx"
Cohesion: 0.29
Nodes (8): ExportMenu(), Dropdown(), EASE_OUT, moveFocus(), Place, placeFor(), Popover(), PopoverProps

### Community 90 - "button.tsx"
Cohesion: 0.33
Nodes (6): Button(), buttonVariants, radix-ui@^1.8.1, react@^19.3.1, radix-ui, react

### Community 91 - "create"
Cohesion: 0.24
Nodes (5): create(), gapFor(), grade(), next(), shuffle()

### Community 92 - "StackPanelDemo"
Cohesion: 0.50
Nodes (4): StackPanelDemo(), choice(), flip(), toggleRow()

### Community 93 - "runTask"
Cohesion: 0.33
Nodes (9): assert, drive(), learner(), realistic(), runTask(), seeded(), simulate(), starLevel() (+1 more)

### Community 95 - "review-banks.js"
Cohesion: 0.60
Nodes (3): build(), extract(), romanize()

## Knowledge Gaps
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `card-stack.tsx`, `profile-dropdown.tsx`, `activity-terrain.tsx`, `currency-transfer.tsx`, `action-search-bar.tsx`, `liquid-slider.tsx`, `smooth-tab.tsx`, `promise-toast.tsx`, `ManageApp`, `hold-button.tsx`, `select.tsx`, `bento-grid.tsx`, `carousel-cards.tsx`, `undo-button.tsx`, `utils.ts`, `site-nav.tsx`, `NotificationStack`, `dashboard.tsx`, `receipt-printer.tsx`, `particle-button.tsx`, `switch-button.tsx`, `cart-button.tsx`, `signature-pad.tsx`, `stack-panel.tsx`, `ai-diff-review.tsx`, `WidgetGrid`, `wordbank.tsx`, `scroll-index.tsx`, `popover.tsx`, `RevenueWidget`, `button.tsx`?**
  _High betweenness centrality (0.315) - this node is a cross-community bridge._
- **Are the 14 inferred relationships involving `create()` (e.g. with `drill-questions.js` and `blankQuestions()`) actually correct?**
  _`create()` has 14 INFERRED edges - model-reasoned connections that need verification._
- **Should `create` be split into smaller, more focused modules?**
  _Cohesion score 0.1138763197586727 - nodes in this community are weakly interconnected._
- **Why does `Agent notes` connect `menu-advanced.ts` to `wordbank.tsx`, `grammar-drill.js`?**
  _High betweenness centrality (0.298) - this node is a cross-community bridge._
- **Should `test-study-plan.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07586206896551724 - nodes in this community are weakly interconnected._
- **Why does `Grammar Practice (Today's Tasks)` connect `grammar-drill.js` to `menu-advanced.ts`?**
  _High betweenness centrality (0.297) - this node is a cross-community bridge._
- **Should `shared-vocab.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05550416281221091 - nodes in this community are weakly interconnected._