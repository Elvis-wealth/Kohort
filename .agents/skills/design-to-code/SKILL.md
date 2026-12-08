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
2. Look at each PNG in `design/screens/`. Read each `.dc.html` in `design/boards/`: inline styles give exact sizes, the script at the bottom gives sample data, Tweak options (`"editor":"enum"`) and interactive states.
3. Read `design/TOKENS.md`. Check that each value you need has a token.

## Steps: components first
1. Build the primitives in `src/components/ui/` once, from `TOKENS.md` "Components seen on the boards": Button (primary, secondary, danger, link), Badge (solid, grey, outline, dashed), Field with error, CodeInput (6 boxes, paste fills all, `autocomplete="one-time-code"` on the first), ProgressBar, PillTabs, SegmentedFilter, StepBar, Switch, StatCard, Card, SidePanel, Sheet, Dialog, StateCard.
2. Build the shared frames from the component boards: `Sidebar`, `AdminSidebar`, `CohortHeader`, `PhoneBar`, `PhoneTabBar`, `LearnerTopBar`. Their props match the board's `data-props` (for example `active`, `title`, `back`, `menu`).
3. Show every component and state on `/dev/components` (development only) so the owner can compare it with the `Main` board.

## Steps: a screen
1. Match the board's structure top to bottom. Translate inline styles to Tailwind classes that use tokens. A value with no token: use the nearest token and list it in the report.
2. Copy text exactly, including button labels, empty states and error messages. Replace sample data with real data in the same format (dates like "Tue 8 Dec, 7 PM", money like "₦150,000").
3. Learner screens: phone layout below 1024 px (`PhoneBar` on top, `PhoneTabBar` fixed at the bottom with safe-area padding, content padded so the tab bar never covers it); desktop layout from 1024 px (`LearnerTopBar`, content max 1200 px). Main tabs show the logo in `PhoneBar`; inner screens pass `back` and `title`. Public and signed-out screens pass `menu="false"`.
4. Tutor screens use `Sidebar` with the right `active` value; cohort screens add `CohortHeader` with its `active` tab. Admin screens use `AdminSidebar`.
5. Build each Tweak option and each `Edge…` board as a state of the same route, driven by real data or errors, never by a query flag.
6. Status always shows a word in a Badge; never colour alone. Errors use the Field error pattern.
7. Every focusable element shows the focus ring from `TOKENS.md`. Every tap target is 44 px or larger, even where the board shows a smaller text link: grow the hit area, not the look.

## Steps: PWA (once, then keep working)
1. `public/manifest.webmanifest`: name "Kohorts", short_name "Kohorts", start_url `/learn`, display `standalone`, background and theme colour from `--color-surface`, icons 192 and 512 px (owner supplies the art; use a placeholder "K" mark until then).
2. A service worker that caches the app shell and serves the `EdgeSystemOffline` screen when there is no connection. Never cache API responses with personal data.
3. Test: Lighthouse PWA install check passes; offline reload shows the offline screen.

## Never
- Invent a screen, section, button or state that no board or PRD line shows.
- Use a hex value, a font or a shadow outside `tokens.css`.
- Copy the `.dc.html` markup or its `x-dc`, `sc-if`, `sc-for` and `dc-import` tags into the app.
- Load fonts from Google at runtime; use `next/font`.

## Done checklist
- [ ] Every board and `Edge…` state listed in INDEX.md for this screen is built.
- [ ] Screenshots at 390 px and 1440 px (and 360, 768, 1024 in Playwright) compared with the PNGs; each difference listed in the report with a reason.
- [ ] No hex values outside `tokens.css` (search the diff).
- [ ] Copy matches the board word for word, except sample data.
- [ ] Navigation `active` values are correct on every route touched.

## Example
Task: build screen 9, My Bootcamps. INDEX.md gives `MyBootcamps` (phone) and `MyBootcampsDesktop`. The phone build uses `PhoneBar` (logo, hamburger), the black next-class card with a white "Join class" button and a "Details" link, the next-assignment card with a dashed "Not submitted" badge, the current cohort card with two progress bars, a grey "Near threshold" badge and a "Join the WhatsApp community" button, the past cohort row, and `PhoneTabBar` with `active="bootcamps"`. The report shows both screenshots next to both PNGs.
