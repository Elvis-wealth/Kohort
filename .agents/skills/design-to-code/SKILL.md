---
name: design-to-code
description: Use when building or changing any Kohorts screen, component, token, layout, navigation or PWA file so the result matches the Kohorts UI boards in design/. Keywords: design, board, canvas, mockup, pixel, layout, spacing, token, colour, font, Inter, badge, button, sidebar, tab bar, bottom nav, hamburger, menu, PWA, manifest, service worker, responsive, phone, desktop. Paths: design/, src/components/, src/styles/, src/app/ layouts, public/manifest.
---

Load when: the task touches a PRD 3.4 screen, a shared component, `src/styles/tokens.css`, a layout file, navigation, or the PWA manifest or service worker.
Skip when: the change is server logic with no visible output.

## Purpose
Turn a board in `design/` into a screen that looks and reads the same, at every PRD 4.1 width, using only Kohorts components and tokens.

## Before you start
1. Open `design/INDEX.md`. Note every board for the screen: phone, desktop and each `Edge…` state.
2. Open `design/html/<Board>.html`. This is the board fully rendered as plain HTML: shared parts (sidebar, headers, tab bars) inlined, lists expanded, sample data filled in. It is your source for structure, every size, every colour and every word. It renders identical to `design/screens/<Board>.png`.
3. Use `design/boards/<Board>.dc.html` only for what the static HTML cannot show: the script at the bottom (sample data, Tweak options with `"editor":"enum"`, open and closed states, click handlers).
4. Read `design/TOKENS.md`.

## The app shell is the owner's (v1.5)
The tutor and admin shell in the app is already built and final: a top bar (Kohorts logo, Dashboard link, notifications bell, avatar menu) and a narrow icon sidebar. It replaces the `Sidebar` and `AdminSidebar` boards.
- Never change the shell, never port `Sidebar.html` or `AdminSidebar.html`, never add a second sidebar.
- On tutor and admin screens, port only what is inside the board's `<main>` element, into the shell's content area, which must be a `<main>` element.
- `CohortHeader` and everything else inside `<main>` on the boards is still ported exactly.
- Learner and public screens keep their board shells (`PhoneBar`, `PhoneTabBar`, `LearnerTopBar`) unless the owner says otherwise.

## Steps: components first
1. Build the primitives in `src/components/ui/` once, from `TOKENS.md` "Components seen on the boards": Button (primary, secondary, danger, link), Badge (solid, grey, outline, dashed), Field with error, CodeInput (6 boxes, paste fills all, `autocomplete="one-time-code"` on the first), ProgressBar, PillTabs, SegmentedFilter, StepBar, Switch, StatCard, Card, SidePanel, Drawer, Sheet, Dialog, StateCard.
2. Build the shared frames from the component boards: `CohortHeader`, `PhoneBar`, `PhoneTabBar`, `LearnerTopBar`. Their props match the board's `data-props` (for example `active`, `title`, `back`, `menu`).
3. Show every component and state on `/dev/components` (development only) so the owner can compare it with the `Main` board.

## Steps: a screen
1. Port, don't redraw. Start from `design/html/<Board>.html`: copy its markup into the page as JSX, then swap repeated blocks for the shared components and sample data for real data. Keep the element order, nesting, flex and grid settings exactly as they are.
2. Every value is exact. Convert each inline style to Tailwind: use the token class when the value equals a token; otherwise use an arbitrary value with the exact number (`gap-[14px]`, `rounded-[14px]`, `text-[13px]`). Never round to the nearest Tailwind step or token. Colours are the one exception: every colour on the boards is in `tokens.css`, so use the token.
3. Copy text exactly, including button labels, empty states and error messages. Replace sample data with real data in the same format (dates like "Tue 8 Dec, 7 PM", money like "₦150,000").
4. Learner screens: phone layout below 1024 px (`PhoneBar` on top, `PhoneTabBar` fixed at the bottom with safe-area padding, content padded so the tab bar never covers it); desktop layout from 1024 px (`LearnerTopBar`, content max 1200 px). Main tabs show the logo in `PhoneBar`; inner screens pass `back` and `title`. Public and signed-out screens pass `menu="false"`.
5. Tutor screens use `Sidebar` with the right `active` value; cohort screens add `CohortHeader` with its `active` tab. Admin screens use `AdminSidebar`.
6. Drawers (PRD 3.4, D18): a board that shows a page dimmed with a panel on the right is a drawer, not a page. Build one `Drawer` primitive (desktop) and one `Sheet` (phone), drive them from a query on the parent route, keep the parent mounted underneath, and never add a route or nav item for them.
7. Build each Tweak option and each `Edge…` board as a state of the same route, driven by real data or errors, never by a query flag.
8. Status always shows a word in a Badge; never colour alone. Errors use the Field error pattern.
9. Every focusable element shows the focus ring from `TOKENS.md`. Every tap target is 44 px or larger, even where the board shows a smaller text link: grow the hit area, not the look.

10. Check with the compare script, then fix, then check again (see "Pixel check" below). Do not report a screen done until it passes.

## Pixel check
1. Once: add dev deps `playwright pixelmatch pngjs`, and a `prisma/seed-design.ts` (script `pnpm db:seed:design`) that loads the boards' sample data: the same names, cohorts, dates, amounts and counts the boards show. Screens are compared with this data so the words line up.
2. Run `node design/tools/design-diff.mjs <Board> <url>` with the app running on the design seed. For boards with a `<main>` it compares only the `<main>` content, with the design resized to the app's content width, so the shell is ignored. For phone and public boards it compares the whole page with the PNG. It writes `design-diff/<Board>/design.png`, `app.png`, `diff.png` and `side-by-side.png` (design, app, diff). Pass: mismatch 1.5% or less and the same height (within 8 px).
3. For a drawer, Tweak or open state, pass `--state "<selector>"` to click it first.
4. On a fail, open `side-by-side.png`, look at the red areas in the diff, fix the largest difference first, and run it again. Up to 5 rounds. Still failing: stop and report what is left, with the image.
5. Add `design-diff/` to `.gitignore`.

## Steps: PWA (once, then keep working)
1. `public/manifest.webmanifest`: name "Kohorts", short_name "Kohorts", start_url `/learn`, display `standalone`, background and theme colour from `--color-surface`, icons 192 and 512 px (owner supplies the art; use a placeholder "K" mark until then).
2. A service worker that caches the app shell and serves the `EdgeSystemOffline` screen when there is no connection. Never cache API responses with personal data.
3. Test: Lighthouse PWA install check passes; offline reload shows the offline screen.

## Never
- Invent a screen, section, button or state that no board or PRD line shows.
- Use a hex value, a font or a shadow outside `tokens.css`.
- Copy the `x-dc`, `sc-if`, `sc-for`, `dc-import` or `helmet` tags from `design/boards/` into the app. Port from `design/html/` instead.
- Round a size, gap, radius or font size to a nearby value. Change a layout because another seems neater.
- Touch a screen that is not in the current task, even to tidy it.
- Load fonts from Google at runtime; use `next/font`.

## Done checklist
- [ ] Every board and `Edge…` state listed in INDEX.md for this screen is built.
- [ ] `design-diff.mjs` passes for every board and state of the screen (paste its JSON output in the report, with `side-by-side.png`).
- [ ] Playwright screenshots at 360, 768, 1024 and 1440 px show no overflow or overlap.
- [ ] No hex values outside `tokens.css` (search the diff).
- [ ] Copy matches the board word for word, except sample data.
- [ ] Navigation `active` values are correct on every route touched.

## Example
Task: build screen 9, My Bootcamps. INDEX.md gives `MyBootcamps` (phone) and `MyBootcampsDesktop`. The phone build uses `PhoneBar` (logo, hamburger), the black next-class card with a white "Join class" button and a "Details" link, the next-assignment card with a dashed "Not submitted" badge, the current cohort card with two progress bars, a grey "Near threshold" badge and a "Join the WhatsApp community" button, the past cohort row, and `PhoneTabBar` with `active="bootcamps"`. The report shows both screenshots next to both PNGs.
