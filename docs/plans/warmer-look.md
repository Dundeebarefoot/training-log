# Warmer look: paper and post-its

Planned 11 December 2026, from the design canvas the owner approved
("Training Log: warmer design",
https://claude.ai/artifact/A18GRRVAevQrdNCR2KkCMF). Looks only: nothing
stored changes, no database version.

**Goal and why.** The app works the way the owner wants; it now feels cold.
This turns the cool greys into warm paper and makes each workout a post-it
note in its space's paper colour, as in Three Hats, so the app feels
physical. The layout, the tokens' sizes and the tab bar (Today, Timer, More)
stay as the design review left them.

**Priority.** Polish. There is still no `docs/prd.md` to check tiers
against. It jumps ahead of the open playtests in `STATUS.md` (ladder
straight through, ladder and EMOM from the pill, a whole session on the
exercise screen). None of those depends on colour, so they can be played
before or after.

**Worth saying once.** On 28 November the tidy-up took out cream and the
Week post-its on purpose. What is different now: the design review found it
was the post-its' *fixed anatomy* (tag, title, one line, meta) that made
Three Hats look neat, and this plan keeps that anatomy and the token sizes
rather than going back to the old loose notes.

## Decided

- **Note colours: a fixed post-it set** (the owner, 11 December 2026),
  with **Home the same as Three Hats' Home**: Three Hats' `#b8792b` washed
  80% to white, `#f1e4d5`. The six papers, light mode:

  | Paper | Fill | Ink | Tag ink | Stored colour it replaces |
  |---|---|---|---|---|
  | Sand (Three Hats' Home) | `#f1e4d5` | `#46321a` | `#755630` | amber `#b4740a` |
  | Yellow | `#fff1a8` | `#3d3618` | `#6a5d22` | slate `#5b6676` |
  | Blue | `#d8e7f6` | `#1e3a55` | `#3d5f80` | cobalt `#3456d1` |
  | Green | `#d9eedb` | `#1f3d29` | `#3b6a49` | teal `#0e8576` |
  | Pink | `#f8dcdc` | `#5a2328` | `#8a3d42` | rose `#c2366b` |
  | Lilac | `#e8def5` | `#3a2856` | `#5f4a85` | violet `#7a4cc2` |

  Spaces keep storing the strong colour they store now. A pure
  `paperFor(stored)` maps it (through `displayColour`) to its paper. The
  strong colour still does what it does now (icons, the in-progress ring,
  `--tone`); the paper is only the note. Picking a colour in Spaces shows
  the six papers. Amber is nearly Three Hats' brown, so an amber space
  becomes sand on its own; any other space can be moved to sand in Spaces.
- **Font: Nunito**, bundled with the app (`@fontsource-variable/nunito`,
  SIL Open Font Licence) so it works offline and nothing is fetched from
  Google. The service worker already caches `.woff2`.
- **Tilt:** a steady tilt per note from its id, −0.6° to 0.6°, as Three
  Hats does (`rotOf`); the large note on the exercise screen −0.8°.
- **Done:** a pen line through the title and a stamped tick, as on the
  canvas.
- **Dark mode:** paper becomes a warm dark brown-black; notes become their
  colour washed into the dark surface with light ink, as Three Hats' dark
  note (`#3a3520` / `#f3e7a8`). Exact values settled in step 1 and 2 by
  measuring contrast.

## Out of scope

- The tab bar, the layout of any screen, the token sizes.
- The app icon (the ink tile stays; it sits well on paper).
- Review's "New best" note and the "3 of 4 this week" line on the canvas:
  both are new features, not looks (under "Ideas noticed").
- The wide Plan workspace's layout (colours only).
- Map route colours.

## Steps

### 1. Paper and ink

- [x] `styles.css` `:root`, light and dark: ground `#f6f1e7`, surface
  `#fffdf7`, surface-2 `#efe8da`, line `#e8e1d3`, edge `#cfc6b3`, ink
  `#26231d`, muted `#6b6455`, faint `#8a8270`, done `#2f6f5e`; the hairline
  shadow tinted brown. Dark: warm equivalents of today's dark tokens.
- [x] Nunito bundled and set on `body`; weights 400, 600, 700 (the tokens'
  three), 800 only if a title needs it.
- [x] `theme-color` in `index.html` and `background_color` / `theme_color`
  in `vite.config.ts` follow the new grounds.
- [x] Any hex left in `styles.css` that is a cool grey becomes a token.

Done: no cool grey left on any screen, light or dark; every text at least
4.5 : 1 (measured, as in the tidy-up); `npm test` and `npm run build` pass.

**Built 11 December 2026.** Dark: ground `#14110d`, surface `#1f1b16`,
surface-2 `#2a251e`, ink `#f3ede2`, muted `#aba28f`, line `#302a22`, edge
`#564d40`. Light done-as-text `--ok-ink` `#2a6354`. Shadows, the sheet scrim
and the pocket screen are tokens now (`--shade`, `--pocket-bg`). Nunito is
`@fontsource-variable/nunito` (`wght.css`, credited in `THIRD_PARTY.md`),
about 140 KB of fonts in the offline cache. Checked in the preview at 375 px,
light and dark, on 14 screens with made-up data: no text under 4.5 : 1 and no
cool grey left except the slate, cobalt and teal space colours themselves.
371 tests and the build pass.

### 2. The post-it

- [x] `src/lib/paper.ts`: `paperFor(stored)` (the table above, light and
  dark; an unknown colour gets the nearest paper) and `tiltFor(id)`. Tests
  beside it: every `SPACE_COLORS` entry and every old palette colour gives
  a paper; unknown and missing colours give one too; the tilt is steady
  and within ±0.6°.
- [x] One `.postit` class in `styles.css`: `--paper`, `--paper-ink`,
  `--paper-tag` set by the screen; corner `3px 3px var(--r-lg) 3px`; the
  two-layer soft shadow; `rotate(var(--tilt))`; the fixed anatomy (tag
  `--text-label`, title `--text-body` 700 or larger where the screen says,
  one line `--text-small`, meta row). A `.postit.done` (pen line, stamp)
  and an optional `.postit.taped`.
- [x] Spaces' colour picker shows the six papers (stores the strong
  colour as now).

Done: tests pass; the class is used by nothing yet but renders correctly
on a scratch page in the preview.

**Built 11 December 2026.** `paperFor` returns the whole paper (light and
dark); `paperStyle` turns it into the six custom properties a `.postit`
reads (`--paper-l`, `--paper-d` and their inks), and the stylesheet picks
the mode. Small decisions: a missing, unreadable or grey colour gets
**yellow**, the classic post-it (as slate does); an unknown colour gets the
paper nearest round the colour wheel. Dark papers: sand `#3a2f22`, yellow
`#3a3520`, blue `#1f2e3d`, green `#1f3326`, pink `#3d2326`, lilac `#2f2740`,
each with light ink; every ink and tag ink at least 5.1 : 1 on its fill. The
stamp is done green (`--ok-ink`) on every paper. Spaces' picker is six small
named notes with the space colour as a dot. A fresh install's Home space is
now amber, so it starts on sand (stored data unchanged). Checked on a scratch
page in the preview at 375 px, light and dark (tilts, taped, done), and the
picker; 382 tests and the build pass.

### 3. Today

- [x] Today's cards become post-its (taped for the next one to do); done
  and skipped use `.postit.done`; in progress keeps the ringed play button
  in the space's strong colour. The week strip and the "+" slot on paper.

Done: checked in the preview at 375 px, light and dark, with a done, an in
progress, a skipped and a programme-day card.

**Built 11 December 2026.** Each card is a `.postit` in its space's paper:
the tag is the space and kind ("Home · Strength"), then the name, then one
line (`cardLine` in `src/lib/today.ts`: "3 exercises", a single's target
such as "3 × 10" or "5 km", "In progress", "Skipped"), and the mark on the
right. Small decisions, following the canvas: the activity icon square is
gone (the tag names the kind); no "Last time" or minutes line (new data, not
looks). Done has the pen line and a green tick stamp; skipped the pen line
and a dash stamp in the note's own tag ink. The tape goes on the session
already going, else the first not started (`nextUpIndex`). The week strip
is a sheet with a hairline edge. Checked in the preview at 375 px, light
and dark, with an open, an in-progress, a done, a skipped and a programme-day
card; no text under 4.5 : 1; tapping a note still opens it.

### 4. Week and Plan

- [x] Week: the rows on a surface sheet with faint ruled lines and a thin
  margin line; each day's pieces are small post-its; today's row lightly
  highlighted.
- [x] Plan: the routine pieces in each space become small post-its.

Done: checked in the preview at 375 px and the wide workspace at 1200 px,
light and dark; reordering and dragging still work.

**Built 11 December 2026.** Week is one sheet with hairlines between days,
a thin margin line after the dates (`--margin-line`) and today's row in a
light highlighter (`--today-row`). Each routine is a small post-it: the
space as its tag, the name, and its mark (green tick, a dash in the note's
tag ink, the in-progress dot); as on the canvas the activity icon went.
"Rest" is written on the line in italic instead of a grey strip. On Plan the
week's pieces are small leaning post-its (the jigsaw tabs went, as tabs on a
post-it made no sense; small decision). "Routine pieces" was read as these
pieces; the routines folded into spaces stay list rows. The wide Plan's
chips take the paper colours only (`.paper`). Checked in the preview at
375 px and 1200 px, light and dark: no text under 4.5 : 1; tapping a piece
opens the move sheet; the wide table reorders with Alt + ↓ and back. A
mouse drag in the wide table did not move a row in the preview tool (one
jump, no moves between); the drag code is untouched and real mouse dragging
was already listed as not verified.

### 5. The exercise screen

- [x] The block holding the name, set dots, reps hero and the weight line
  becomes one large post-it in the space's paper (tilt −0.8°, taped); the
  − and + sit on it; Log stays ink with a pressed edge. Rest, Finish and
  ⓘ stay off the note. Time and distance exercises the same.

Done: checked in the preview at 375 px, light and dark, with reps, time,
distance, a ladder and an EMOM.

**Built 11 December 2026.** `.ex-sheet.postit.taped` wraps the name, the
format pill, the dots, the large number and the weight (also AMRAP before
Start and when its total waits); the session screen sets the space's paper
(`paperStyle`). Inside the note the colour tokens point at the paper, so
the controls keep their own rules; the weight sits under a dashed line, as
on the canvas. The main button under the note keeps ink with a darker
bottom edge (`--press-edge`). Small decision: a running EMOM, intervals or
AMRAP shows its clock ring on the page, off the note, like Rest. Checked in
the preview at 375 px, light and dark: weight and reps (+ still works),
time, distance, a ladder and an EMOM before and while running; no text
under 4.5 : 1.

### 6. Sweep

- [x] Timer, Review, Library, Settings, History, Calendar, sheets and
  dialogs on paper; the Timer's dark panel kept, warmed.
- [x] Contrast measured on every screen, light and dark.

Done: full `npm test` and `npm run build`; the owner's phone checklist
below.

**Built 11 December 2026.** Nothing more to change: every screen draws its
colours from the tokens step 1 warmed, so Timer, Review, Library, Settings,
History, Calendar, sheets and dialogs were already on paper, and the
Timer's dark panel is the warm ink. Only the pass barcode stays black on
white, on purpose. Contrast measured on 20 screens with made-up data, light
and dark (every page checked to have rendered), plus Today's "+" sheet and
a delete confirm: no text under 4.5 : 1. Full suite (386 tests, 33 files)
and the build pass. Not published; not yet on the phone.

## How it's checked

- **Automated:** only `paper.ts` (a wrong mapping would show silently).
  `npm test` and `npm run build` after each step; the full suite at the end.
- **Preview:** each step at 375 px, light and dark, plus contrast measured.
- **The owner, on the phone (the real check), a few minutes:**
  1. Open Today. Does it feel warmer, and do the notes look stuck on rather
     than drawn?
  2. Is your Home space sand, like Three Hats? If not, pick sand in Spaces.
  3. Do a whole exercise. Is the big note calm enough, or is the tilt
     distracting while you are tired?
  4. Switch the phone to dark mode. Still warm, still readable?

## Failing checks

A step is not done while a check it touches fails, unless the owner accepts
it in writing in `STATUS.md`.

## Ideas noticed

- **Core:** still no `docs/prd.md`.
- **Next:** Review's "New best" note for a personal best (on the canvas).
- **Next:** Today's line "3 of 4 sessions this week" (on the canvas).
- **Later:** a gentle "peel" when a note is ticked done.
