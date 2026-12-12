# Timer kinds first, EMOM with no limit, and a light/dark choice

Planned 12 December 2026 from the owner's words, with a mock-up on the
design canvas ("Timer: kinds first, Saved as a kind",
https://claude.ai/artifact/A18GRRVAevQrdNCR2KkCMF). Three small pieces,
built one after another.

**Goal and why.**

1. **Light, dark or match the phone.** The app only follows the phone, so
   a phone in dark mode (or on an evening schedule) always gets the dark
   app. The owner wants to choose.
2. **EMOM with no limit.** "Like AMRAP but for rounds": a new round starts
   every interval and keeps going until you stop, counting the rounds.
3. **The Timer screen breaks the owner's design rule** (now in
   `CLAUDE.md`): the least text and information on screen, deeper things a
   tap or two away, explanations in tooltips. Today the saved timers are a
   long list above the kinds; the kinds should be first, and Saved should
   be one of them.

**Priority.** Polish and a small feature. Still no `docs/prd.md`. It goes
ahead of the warmer-look phone check, which does not depend on it.

## Decided

- **Theme:** Light, Dark or Match phone (the default), in Settings. Kept
  per device in `localStorage`, not in the database, so a phone and the
  computer can differ and sync never carries it. Applied before the first
  paint (a few lines in `index.html`), so the app never flashes the wrong
  colours. `theme-color` follows the choice.
- **EMOM no limit:** on the Rounds stepper, − below 1 gives ∞ (no extra
  switch). Stored as `rounds: 0` in the timer's spec; no database version
  (a new value of an existing, unindexed field). While running: "Round 7"
  with no "of", the round's time left as the large number; Stop ends it
  and the finish line says how many rounds were done. The exercise
  screen's EMOM (from the pill) keeps a number of rounds (under "Ideas
  noticed").
- **Timer screen, idle:** only six tiles, an icon and a word each:
  Stopwatch (dark; one tap starts it, as now), Intervals, EMOM, AMRAP,
  Countdown, Saved (with a count; when there are none it opens to one
  line saying saved timers appear there). No section labels, no spec lines.
- **Saved:** its own page with a back arrow: each timer as its kind's icon,
  its name and a play button. Tapping the name edits it (the details are
  there). Reorder moves behind "⋯".
- **Tooltips:** each kind's sheet gets an ⓘ beside its title that shows one
  sentence about the kind and hides again. The sheet's fields stay as now.

## Out of scope

- The running timer's layout (only the EMOM wording changes).
- The exercise screen's EMOM, its timer button, and Timer options.
- The wide workspace beyond what the shared Timer screen gives it.

## Steps

### 1. Light, dark or match the phone

- [x] `src/lib/theme.ts`: read and save the choice (`'auto' | 'light' |
  'dark'`, unknown → auto) and resolve it against the phone's setting.
  Tests beside it.
- [x] `index.html`: set `data-theme` on `<html>` before the app loads; in
  auto, follow the phone live when it changes.
- [x] `styles.css` and `tokens.css`: the four `prefers-color-scheme: dark`
  blocks become `[data-theme="dark"]` rules.
- [x] Settings: a three-way choice, Light | Dark | Match phone.

Done: each choice checked in the preview with the phone (emulated) in
light and in dark; reload keeps the choice; no flash on load.

**Built 12 December 2026.** Small decisions: Settings has a "Look" card
with the three-way switch (Light | Dark | Match phone); Match phone is
saved by removing the key. index.html sets `data-theme` before
anything is drawn; following the phone live is done from `main.tsx`
(`followPhone`), not in index.html, so the start-up script stays a
few lines. `theme.test.ts` runs index.html's script against a pretend
page and checks it agrees with `theme.ts` for every case. The
stylesheets' `color-scheme` follows the theme too (native controls).
Checked in the preview at 375 px: Match phone on a dark phone is dark;
Light on a dark phone and Dark on a light phone both survive a reload,
with the browser bar colour to match; Match phone follows the phone
switching to dark while open; post-its, space tones and the warning
wash switch with the attribute. No flash: reasoned (the attribute is set
in the page's head before any stylesheet), not watched on a phone. 402
tests and the build pass.

### 2. EMOM with no limit: the logic

- [x] `src/lib/timer.ts`: an EMOM with `rounds: 0` runs round after round
  until stopped ("Round 7", never "of 0"); `shortSpec` gives "EMOM · no
  limit" or "EMOM · every 1:30 · no limit"; adding or taking rounds on the
  fly leaves it open. Whatever runs the phases must not run out; the
  stopwatch's open phase is the pattern to follow.
- [x] Tests in `timer.test.ts`: labels, the short spec, a long run (say
  500 rounds) still going, the rounds-done count when stopped mid-round.

Done: tests pass; old EMOMs with a number of rounds unchanged.

**Built 12 December 2026.** A no-limit EMOM is one phase marked
`repeat`: `positionAt` works out which round the clock is in (each
round a new phase index, so the round-change cue still sounds), and
`unroll` writes the rounds so far out as ordinary phases when one must
be changed (+15 s, skip). Labels follow the numbered EMOM: "Minute 7" once
a minute, "Round 7" otherwise. Small decisions: Stop keeps the count
through `endAt` and `roundsDone`; the round in progress counts, unless
it began under 5 seconds ago (`JUST_BEGUN`). The running timer is kept
over a reload as long as a stopwatch (24 hours). The routine row reads
"EMOM · no limit" (`timerLabel`). An exercise's attached no-limit EMOM
is not turned into the exercise screen's EMOM (it needs a number of
rounds), so it runs as a plain timer. 413 tests and the build pass.

### 3. EMOM with no limit: the screens

- [x] Builder: Rounds − below 1 shows ∞; + from ∞ gives 1.
- [x] Running: "Round 7", no total time left; the finish line "7 rounds".

Done: checked in the preview at 375 px, light and dark: a no-limit EMOM
saved, started, run past a few rounds, paused, stopped.

**Built 12 December 2026.** The builder's Rounds goes 1 → ∞ on −, and
∞ → 1 on +; − is greyed at ∞; the line under it reads "Every 0:10,
until you stop" and Start has no length. Running: "Round 4" under the
clock, "Next: Work · 0:10", no progress bar or total, no Rounds ±
(+15 s, skip and back still work). Stop shows Finished with "Open EMOM ·
4 rounds"; Again builds it afresh from round 1. Small decision: the
finish chime does not sound when Stop ends it. Checked in the preview at
375 px: a 0:10 no-limit EMOM saved ("EMOM · every 10s · no limit"),
started, run to round 3 (light), +15 s, skip to round 4, paused (dark),
resumed, reloaded mid-round (still round 4), stopped (4 rounds); Again,
then Stop 2 s into round 1 gave 0 rounds. 413 tests and the build pass.
Noticed: AMRAP's tile icon is also ∞; the two may read alike.

### 4. The Timer screen

- [x] Idle: the six tiles as on the canvas, two across.
- [x] Saved page: names and play buttons; Reorder behind "⋯".
- [x] Each kind's sheet: an ⓘ with one sentence.

Done: checked in the preview at 375 px and the wide workspace, light and
dark; every saved timer still starts, edits, reorders and deletes; contrast
measured.

**Built 12 December 2026**, to the canvas: the owner approved the mock-up
as it is (asked 12 December), without its "Tap a name to change it." line
under the Saved list. Idle, the tab is six tiles, 132 px tall, two
across; Saved carries a count and opens `/timer/saved` (a route of its
own, so the phone's back gesture works). The Saved page: back arrow,
"Saved", "⋯" (straight into reorder, then Done); each row the kind's
icon, the name and an ink play button (dark, as on the canvas); no
summary line. With none saved: "Timers you save appear here." A kind's
sheet is titled by its kind with an ⓘ (`InfoTip` in `ui.tsx`, also
`Sheet`'s new `info`): one sentence, hidden by a second tap or a tap
anywhere else. Small decisions: the kind chips stay only where no kind
was chosen (the exercise screen's new timer); starting from the Saved
page goes to the Timer tab to show it running. The old stopwatch panel's
and "New" tiles' styles are gone. Checked in the preview at 375 px and
1200 px, light and dark: tiles, the Intervals and EMOM ⓘ (shown, hidden
by a second tap and by a tap elsewhere), saving two timers, the count,
reorder (Countdown moved up), edit, delete (with its question), play from
Saved (runs on the Timer tab), the Stopwatch tile, the empty page.
Contrast measured on the tiles, count, icons, Saved rows, play buttons,
sheet title, ⓘ and its sentence: 5.2 : 1 at least (the ⓘ in light), the
rest 8 : 1 or more. In dark mode the stopwatch tile is only a shade
lighter than the others, as the old stopwatch panel was. 413 tests and
the build pass.

At the end: the full `npm test` and `npm run build`; the phone checklist
added to the top of the playtest list in `STATUS.md`; nothing published
without the owner's say-so.

## How it's checked

- **Automated:** `theme.ts` (a wrong saved choice fails silently) and the
  EMOM logic (a timer that stops early or counts wrongly).
- **The owner, on the phone, a few minutes:**
  1. Settings: pick Light while the phone is dark. Does it stay light after
     closing and reopening the app?
  2. Timer: is the first screen calm enough now? Is Saved where you would
     look for it?
  3. Make an EMOM, take Rounds below 1 to ∞, start it, do three rounds,
     stop. Did it say 3 rounds?
  4. Tap ⓘ on a timer sheet. Is that the right amount of explanation?

## Failing checks

A step is not done while a check it touches fails, unless the owner accepts
it in writing in `STATUS.md`.

## Ideas noticed

- **Next:** EMOM with no limit on the exercise screen too (the pill's
  EMOM), logging the rounds done as sets.
- **Next:** go through the other screens against the new design rule
  (least on screen, the rest a tap away), one screen at a time.
- **Core:** still no `docs/prd.md`; the design rule belongs in it.
