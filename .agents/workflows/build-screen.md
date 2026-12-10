---
description: Build one Kohorts screen from its design board. Usage: /build-screen <Board>, for example /build-screen CohortAttendance
---

Build the screen for the board named in the command.

1. Read `AGENTS.md`, the last 3 entries of `docs/progress-log.md`, and `design/INDEX.md`.
2. In INDEX.md, find the board's PRD screen number and route, plus every other board for that screen (phone, desktop and `Edge…` states).
3. Load the skills `design-to-code` and `screens-and-tests`, plus any skill whose trigger in AGENTS.md matches the screen's feature IDs.
4. For each board: open its PNG in `design/screens/` and its rendered HTML in `design/html/`. Read the script in its `.dc.html` in `design/boards/` for states and sample data. Read PRD 3.4 for the screen and PRD 3.2 for every feature ID it shows.
5. Write a plan (AGENTS 5.1): feature IDs, route, components to reuse or build, data needed, server actions, states to build, tests to add. Wait for the owner's "go" if AGENTS 5.1 step 3 applies.
6. Build it by porting `design/html/<Board>.html` (design-to-code, "Steps: a screen"). Exact values, every state, only `src/components/ui` and tokens. Touch no other screen.
7. Run `node design/tools/design-diff.mjs <Board> <url>` for every board and state. Fix and rerun until each passes (max 5 rounds).
8. Run the 5 Boundary 1 commands and the Playwright test for this route at 360, 768, 1024 and 1440 px.
9. Report in the AGENTS 5.4 format with the compare JSON and each `side-by-side.png`. Then stop: one screen per run.
