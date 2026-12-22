# Plan: Week A and Week B

Planned and **built 22 December 2026** on `further-development`, from the
owner's idea: a "Week A, Week B" option, at the top like tabs on a file.
Published the same day (`afdb433`) with the owner's say-so.

## What it does

- Plan's week is a folder. With one week it has a "Week" tab and a "+",
  which adds Week B as a copy of the week there is.
- With two, each tab has its own seven days. Moving, adding or taking off a
  routine changes only the tab in view. Edit routine shows a row of days for
  each week.
- Today says "22 December · Week A", and Week's title is "Week A" or
  "Week B" for whichever week is in view.
- Without a Week B nothing looks or works differently, apart from the "+".

## Decisions

- **A and B alternate every Monday, by the calendar** (the owner, 22
  December 2026). On the tab that is not this week's, "Use now" makes it so,
  and the weeks after take turns from there.
- **A switch never changes weeks already gone.** The setting keeps a list of
  starts ("this Monday is A"), and a switch adds one.
- **Removing Week B** (behind "⋯") asks first. Every week is then Week A.
  Routines and sessions are kept; a single exercise that was only on Week B
  goes, since it is in no list.
- **A programme week used as the schedule** goes on both weeks, since the
  question there says "every week".

## How it is stored

`Routine.days` is Week A's days and the new `Routine.daysB` Week B's:
optional and not indexed, so no new database version. The starts are the
setting `weekAB`; without it there is no Week B. The logic is in
`src/lib/weeks.ts`, with tests.
