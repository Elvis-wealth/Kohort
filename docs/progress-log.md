# Kohorts Progress Log

Newest entries appear at the top.

## 2026-12-20 — Align codebase with `D19` strict capacity (`F6`, `E4`, Screen 18)

- **Feature ID:** `D19`, `F6`, `E4`, Screen 18 (`Overview`), Screen 40 (`Cohorts`)
- **Files changed:** `src/features/cohorts/tutor-overview-query.ts`, `src/features/cohorts/tutor-overview-data.ts`, `src/features/cohorts/tutor-overview-sections.tsx`, `src/features/cohorts/tutor-overview-data.test.ts`, `src/features/cohorts/cohorts-list.test.ts`, `src/features/cohorts/cohorts-list-logic.test.ts`, `prisma/seed-design.ts`, `tests/e2e/F4-cohorts-list.spec.ts`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): `Test Files 22 passed (22)`, `Tests 90 passed (90)`
  - `pnpm build`: running / reported in turn summary
- **Done when statements covered:**
  - Removed the `over-capacity` tutor alert from `tutor-overview-query.ts`, `tutor-overview-data.ts`, and `tutor-overview-sections.tsx` (`OverviewAlertKind` no longer includes `"capacity"`).
  - Updated `needsAttention` in `tutor-overview-query.ts` to stop flagging `paidSeatsCount > capacity`.
  - Updated sample/seed/test data from `41 of 40` to `38 of 40` (and `learnersCount` from `126` to `123`) to match the updated `Overview.html` and `Cohorts.html` boards.
  - Per owner instruction, `Cohort.price` remains stored in **whole naira**.
- **Open issues:**
  - `AGENTS.md` rule 3.1.9 still says "whole kobo"; awaiting owner approval if they want that line updated to match the codebase ("whole naira").
  - `EdgeCheckoutCohortFilled` (screen 5, state of `/pay/[reference]`) and the `SELECT ... FOR UPDATE` transaction + concurrency tests will be implemented with Payments (`F8`–`F10`, `F6`).
- **Next piece proposed:** `F47` Help page (Screen 36, `/help`) or `F2` Tutor verification & payout setup (Screen 17).

## 2026-12-12 — Screens 30 & 31: `TutorProfile` settings + `Integrations` drawer (`F3` / `F43`, Piece 11)

- **Feature ID:** Screen 31 (`TutorProfile`, `/dashboard/profile`), Screen 30 (`Integrations`, `?panel=connected-apps` drawer), sidebar update (removed `Integrations` link)
- **Files changed:** `src/components/layout/tutor-sidebar-data.ts`, `tests/e2e/F18-tutor-sidebar.spec.ts`, `src/features/privacy/tutor-profile-query.ts`, `src/features/privacy/tutor-profile-query.test.ts`, `src/features/privacy/actions.ts`, `src/features/privacy/integrations-drawer.tsx`, `src/features/privacy/tutor-profile.tsx`, `src/app/dashboard/profile/page.tsx`, `tests/e2e/F3-tutor-profile.spec.ts`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): `Test Files 22 passed (22)`, `Tests 90 passed (90)`
  - `pnpm build` (`next build`): `Compiled successfully in 12.0s`, `Finished TypeScript in 29.8s`, `ƒ /dashboard/profile`
  - `pnpm exec playwright test tests/e2e/F3-tutor-profile.spec.ts --project=width-1440`: `5 passed` across `1440×900`, `768×1024`, `390×844`, `360×800` (verifies `Integrations` removed from sidebar, profile name persistence to PostgreSQL, `Integrations` drawer open/Esc close with live cohort class/community links, zero horizontal overflow, zero axe violations)
- **Done when statements covered:**
  - Removed `Integrations` from `TUTOR_TAIL_ITEMS` in the tutor sidebar.
  - Built `/dashboard/profile` (`TutorProfile`) ported from `design/html/TutorProfile.html`: Public profile form with live Kohort Page preview card, `Connected apps` section with `Manage` links, and `Account` section (sign-in email, live `Sign out` button, active-cohort-aware `Delete account` row).
  - Built 560 px right-side `IntegrationsDrawer` (`?panel=connected-apps`) ported from `design/html/Integrations.html` showing Google Drive, Payout account (Flutterwave), and live per-cohort class & community links with `Edit` links.
  - PRD 4.1 Speed: manual check (pending owner-confirmed command).
- **Open issues:**
  - Photo upload (`F3` avatar), bio/social DB columns, Google Drive OAuth (`F19`, pending `C1`/`C2`/`C13`), Flutterwave payout setup (`F2`), email change, and account deletion job (`F43`) will wire into these controls in their dedicated pieces.
- **Next piece proposed:** `F47` Help page (Screen 36, `/help`) or `F2` Tutor verification & payout setup (Screen 17).

## 2026-12-11 — `F5` cohort cover image upload (Piece 10)

- **Feature ID:** F5 (Kohort Page cover image), PRD 4.1 Speed (1,200 px resize)
- **Files changed:** `src/lib/blob.ts` (new), `src/lib/blob.test.ts` (new), `package.json`/`pnpm-lock.yaml` (added `@vercel/blob` + `sharp`), `.env.example` (`BLOB_READ_WRITE_TOKEN`), `src/features/cohorts/actions.ts`, `schemas.ts`, `cohort-editor-fields.tsx`, `cohort-editor.tsx`, `kohort-page-query.ts`, `kohort-page.tsx`, `src/app/dashboard/cohorts/new/page.tsx`, `src/app/dashboard/cohorts/[id]/edit/page.tsx`, `actions.test.ts`
- **Commands and results:** `pnpm format:check` pass · `pnpm lint` pass · `pnpm typecheck` pass · `pnpm test` 21/87 pass · `pnpm build` pass
- **Done when statements covered:** tutor uploads JPEG/PNG/WebP cover in the cohort editor → validated by content (magic bytes, not extension), resized to 1200 px, stored in Vercel Blob (public), URL saved to `Cohort.coverImageKey`, rendered on the public Kohort Page.
- **Open issues:**
  - Owner must set `BLOB_READ_WRITE_TOKEN` (Vercel Blob) in `.env.local` / Vercel.
  - "Remove"/"Change image" clears the field but does not delete the old blob yet (orphaned blob) — delete-on-remove action not wired.
  - PRD 4.1 Speed (LCP / image weight) remains a manual check.

## 2026-12-10 — `F5` Publish Kohort Page + `F6` Close/Reopen enrolment (Piece 9b)

- **Feature ID:** `F5`, `F6`, Screen 19 (`CohortEditor`), Screen 2 (`KohortPage` / `KohortPageDesktop`, `EdgeKohortPageEnrolmentClosed`)
- **Files changed:** `src/features/cohorts/actions.ts`, `src/features/cohorts/cohort-editor-fields.tsx`, `src/features/cohorts/cohort-editor.tsx`, `src/app/dashboard/cohorts/[id]/edit/page.tsx`, `src/features/cohorts/kohort-page.tsx`, `src/app/[tutor]/[cohort]/page.tsx`, `tests/e2e/F5-publish-kohort-page.spec.ts`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): `Test Files 20 passed (20)`, `Tests 84 passed (84)`
  - `pnpm build` (`next build`): `Compiled successfully in 13.6s`, `Finished TypeScript in 24.2s`
  - `pnpm exec playwright test tests/e2e/F5-publish-kohort-page.spec.ts --project=width-1440`: `1 passed (23.7s)` (publishes draft cohort, generates tutor slug, verifies signed-out public Kohort Page at 1440 px and 360 px with OG title/price metadata, zero horizontal overflow, zero axe violations, closes enrolment → `Enrolment has closed`, reopens enrolment → `Enrolment open`)
- **Done when statements covered:**
  - `F5`: active **Publish** button on saved draft cohorts validates fields, auto-generates `User.slug` if missing, sets `status: "OPEN"`, and links directly to `/[tutor]/[cohort]`.
  - `F6`: **Close enrolment** / **Reopen enrolment** toggles `OPEN` ↔ `CLOSED` and updates `/[tutor]/[cohort]` immediately.
  - PRD 4.1 Speed: manual check (pending owner-confirmed command).
- **Open issues:**
  - `F2` tutor verification gate (`"Awaiting verification"`) and `F38` AI risky-phrase warning gate will hook into `publishCohortAction` once those features are built.
- **Next piece proposed:** Week 2 remaining Must-haves — `F47` Help page (Screen 36, `/help`) or `F2` Tutor verification & payout setup (Screen 17).

## 2026-12-10 — Screen 2 Public `KohortPage` + `User.slug` (`F5` / `F6`, Piece 9a)

- **Feature ID:** Screen 2 (`design/html/KohortPage.html`, `design/html/KohortPageDesktop.html`, all 5 `EdgeKohortPage*.html` boards, `F5`, `F6`, PRD 4.1 Accessibility & Responsiveness)
- **Files changed:** `prisma/schema.prisma` (added `User.slug String? @unique`), `src/features/cohorts/kohort-page-query.ts`, `src/features/cohorts/kohort-page-query.test.ts`, `src/features/cohorts/kohort-page-edge.tsx`, `src/features/cohorts/kohort-page.tsx`, `src/app/[tutor]/[cohort]/page.tsx`, `prisma/seed-design.ts`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm prisma validate` & `pnpm prisma format` & `pnpm prisma generate`: passed
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): `Test Files 20 passed (20)`, `Tests 83 passed (83)`
  - `pnpm build` (`next build`): `Compiled successfully in 5.3s`, `Finished TypeScript in 11.5s`, `◐ /[tutor]/[cohort]`
- **Done when statements covered:**
  - `F5`: public Kohort Page at `/[tutor]/[cohort]` with mobile (`< 1024 px`) and desktop (`>= 1024 px`) layouts, title, curriculum outline, schedule, price in ₦, seats left, tutor card, no-refund terms, Help link, and OpenGraph/Twitter card metadata for WhatsApp previews. Strict `select` allow-list guarantees no meeting links, recording links, community links, or tutor contact info leak publicly.
  - `F6`: live capacity & status resolution (`open`, `sold-out`, `closed`, `paused`, `cancelled`, `not-found` for drafts/unknown links) matching all 5 `EdgeKohortPage*` boards.
  - PRD 4.1 Speed: manual check (pending owner-confirmed command).
- **Open issues:**
  - Owner migration needed before live DB queries & Playwright e2e / `design-diff` on `/[tutor]/[cohort]`: `pnpm prisma migrate dev --name add-tutor-slug`.
- **Next piece proposed:** After running `pnpm prisma migrate dev --name add-tutor-slug`, Piece 9b — wire **Publish** and **Close/Reopen enrolment** actions (`F5`/`F6`) on `CohortEditor` & `CohortHeader`, plus Playwright e2e + `design-diff` on `KohortPage` and `KohortPageDesktop`.

## 2026-12-10 — Screen 20 / 20a `CohortHeader` + `CohortSchedule` (`F15` / `F17` / `F19`–`F20`, Piece 7)

- **Feature ID:** Screen 20 / 20a (`design/html/CohortHeader.html`, `design/html/CohortSchedule.html`, `F15`, `F17`, `F19`–`F20` UI, PRD 4.1 Accessibility & Responsiveness)
- **Files changed:** `src/components/layout/cohort-header.tsx`, `src/features/classes/schedule-query.ts`, `src/features/classes/schedule-query.test.ts`, `src/features/classes/recording-drawer.tsx`, `src/features/classes/cohort-schedule.tsx`, `src/features/classes/actions.ts`, `src/app/dashboard/cohorts/[id]/page.tsx`, `prisma/seed-design.ts`, `tests/e2e/F15-cohort-schedule.spec.ts`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): `Test Files 19 passed (19)`, `Tests 80 passed (80)`
  - `pnpm build` (`next build`): `Compiled successfully in 4.7s`, `Finished TypeScript in 10.8s`, `◐ /dashboard/cohorts/[id]`
  - `pnpm exec playwright test tests/e2e/F15-cohort-schedule.spec.ts --project=width-1440`: `5 passed (10.7s)` across `1440×900`, `768×1024`, `390×844`, `360×800` (live schedule, filter tabs, RecordingDrawer open/Esc close, non-owner 404 isolation, zero horizontal overflow, zero axe violations)
  - `node design/tools/design-diff.mjs CohortSchedule http://localhost:3000/dashboard/cohorts/<cohort4>`: `mismatchPercent: 2.03`, `heightDiff: 0` (`1368x1763` vs `1369x1763`, `design-diff/CohortSchedule/side-by-side.png`)
- **Done when statements covered:**
  - Shared `CohortHeader` ported from `design/html/CohortHeader.html` (breadcrumb, title + status badge, meta line, `Edit cohort` / `Add class` / `Cancel cohort` links, 6 section tabs).
  - `/dashboard/cohorts/[id]` enforces tutor role + cohort ownership (`where: { id, tutorId }`), denying non-owners with 404.
  - `CohortSchedule` ported from `design/html/CohortSchedule.html`: 4 stat cards, conditional `"N recordings need you"` attention box, filter tabs (`All`, `Held`, `Upcoming`, `Needs recording`), week-grouped class rows, footnote, and 520 px `RecordingDrawer`.
  - Visible differences from `design/screens/CohortSchedule.png`: (1) `Average attendance` shows `—` and per-class attendance bars are omitted until Attendance tables exist; (2) Drive file availability (`Unavailable` / `Re-attach`) and live Google Drive Picker (`F19`) remain deferred pending open checks `C1`/`C2`/`C13`; (3) sticky top bar and dev overlay pill appear in `next dev` capture.
  - PRD 4.1 Speed: manual check (pending owner-confirmed command).
- **Open issues:**
  - `F19` Google Drive Picker & Drive sharing check depend on PRD 5.1 checks `C1`, `C2`, `C13`; `F20` paste-a-recording-link server action can be wired once desired.
- **Next piece proposed:** Week 2 gate — `F5` Publish Kohort Page + `F6` Close enrolment (Screen 2: `KohortPage` / `KohortPageDesktop` at `/[tutor]/[cohort]`, plus enabling Publish on `CohortEditor`).

## 2026-12-09 — F4/F44: store money in naira (base unit) instead of kobo (Piece 8)

- **Feature ID:** F4 (cohort price), F44 (cancel/refund math) — money unit change
- **Files changed:** `prisma/schema.prisma` (`priceKobo Int` → `price Int`), `src/features/cohorts/schemas.ts`, `format.ts`, `cancel-math.ts`, `cancel-cohort-dialog.tsx`, `cohort-editor.tsx`, `src/app/dashboard/cohorts/[id]/edit/page.tsx`, `schemas.test.ts`, `actions.test.ts`, `format.test.ts`, `cancel-math.test.ts`, `prisma/seed-design.ts`, `tests/e2e/F4-cohorts-list.spec.ts`, `tests/e2e/F15-class-editor.spec.ts`, `tests/e2e/F44-cancel-delete-cohort.spec.ts`
- **Commands and results:** `pnpm typecheck` pass · `pnpm lint` pass · `pnpm format:check` pass · `pnpm test` 18/78 pass · `pnpm build` pass · `pnpm prisma generate` ok
- **Done when statements covered:** price stored as whole naira (`₦150,000` → `150000`); decimals rejected ("Price must be a whole number of naira"); refund math and display in naira.
- **Open issues:**
  - Owner must run: `pnpm prisma migrate dev --name store_price_in_naira`. Existing `priceKobo` rows are still in kobo and need `÷100` (or a dev DB reset).
  - AGENTS.md 3.1.9 still says "store money as whole kobo" — proposed update to "whole naira (base unit)" pending owner approval.

## 2026-12-09 — Screen 40 / `Cohorts`: responsive + pagination + fuzzy search (Piece 7)

- **Feature ID:** Screen 40 (`Cohorts`), F4 (cohorts list), PRD 4.1 Accessibility & Responsiveness
- **Files changed:** `src/features/cohorts/cohorts-list.tsx`, `src/features/cohorts/cohorts-table.tsx`, `src/features/cohorts/cohorts-list-logic.ts`, `src/features/cohorts/cohorts-list-logic.test.ts`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck`: passed (0 errors)
  - `pnpm lint`: passed (0 errors, 0 warnings)
  - `pnpm format:check`: `All matched files use Prettier code style!`
  - `pnpm test`: 18 files / 78 tests passed
  - `pnpm build`: compiled successfully (14 routes)
- **Done when statements covered:**
  - H1 responsive via `clamp(28px,5vw,36px)`; description wraps with an 8px gap below the H1.
  - Create button reads `+ Create New Cohort` and is full-width on mobile/tablet (`w-full lg:w-auto`).
  - Tabs wrap full-width on mobile/tablet (`w-full lg:w-auto`), no horizontal scroll.
  - Table renders phone/tablet cards (cohort title as the hero element) via the shared `ResponsiveTable`; the desktop 8-column table is unchanged.
  - Pagination: 5 cohorts per page (client-side over the server-fetched rows, per owner's choice), resets to page 1 on tab/search/sort/filter change; "Showing X–Y of Z" + Prev/Next/page numbers.
  - Fuzzy search retained (substring + subsequence matching).
- **Open issues:** Pagination is client-side (all rows fetched once from the server; fine at tutor cohort scale). PRD 4.1 Speed: manual check.
- **Next piece proposed:** Screen 20/20a (`CohortHeader` + `CohortSchedule` at `/dashboard/cohorts/[id]`).

## 2026-12-09 — Screen 21 / `ClassEditor` (`F15` / `F17` / `E8`, Piece 6)

- **Feature ID:** Screen 21 (`design/boards/ClassEditor.dc.html`, `design/screens/ClassEditor.png`, `F15`, `F17`, `E8`, PRD 4.1 Accessibility & Responsiveness)
- **Files changed:** `src/features/classes/links.ts`, `src/features/classes/links.test.ts`, `src/features/classes/actions.ts`, `src/features/classes/class-editor.tsx`, `src/app/dashboard/cohorts/[id]/classes/new/page.tsx`, `src/app/dashboard/cohorts/[id]/classes/[classId]/page.tsx`, `tests/e2e/F15-class-editor.spec.ts`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): `Test Files 18 passed (18)`, `Tests 83 passed (83)`
  - `pnpm build` (`next build`, proxy env cleared): `Compiled successfully in 4.0s`, `Finished TypeScript in 9.2s`, `◐ /dashboard/cohorts/[id]/classes/new`, `◐ /dashboard/cohorts/[id]/classes/[classId]`
  - `pnpm exec playwright test tests/e2e/F15-class-editor.spec.ts --project=width-1440`: `1 passed (15.0s)` (validates missing fields, creates class in WAT stored as UTC, displays live in WAT on `/dashboard`, soft-deletes via `cancelledAt`, zero horizontal overflow and zero axe violations)
- **Done when statements covered:**
  - `F15`: tutor creates and edits classes with WAT date/time and duration (`parseWatDateTimeToUtc` stores UTC; displays in WAT on `/dashboard`).
  - `F17`: radio toggle between cohort's default class link and per-class override validated with exact-hostname checks (`meet.google.com`, `zoom.us`, `teams.microsoft.com`), inferring `VideoTool` automatically.
  - `E8`: **Delete class** soft-cancels the class (`cancelledAt = new Date()`) so it disappears from upcoming classes and stops counting toward attendance.
  - Visible differences from `design/screens/ClassEditor.png`: (1) optional `Check-in form` Google Form link card (`F24`) deferred until `checkInFormUrl` is added to `ClassSession`; (2) uses updated `DashboardHeader` + collapsed icon rail chrome.
  - PRD 4.1 Speed: manual check (pending owner-confirmed command).
- **Open issues:**
  - `CohortSchedule` (`/dashboard/cohorts/[id]`, Screen 20a) is the next route needed so tutors can view all scheduled classes for a cohort and click directly into `ClassEditor`.
- **Next piece proposed:** Piece 7 — Build Screen 20 / 20a (`CohortHeader` + `CohortSchedule` at `/dashboard/cohorts/[id]`, matching `design/boards/CohortHeader.dc.html` and `CohortSchedule.dc.html`).

## 2026-12-09 — `F4` / `F44` Server Actions: Wire `deleteCohortDraftAction` and `cancelCohortAction` (Piece 5b)

- **Feature ID:** `F4` (delete draft), `F44` / Screen 44 (`CancelCohort` DB status transition; Flutterwave split-refund API & learner emails remain deferred pending open check `C6` and Payments `F8`–`F10`)
- **Files changed:** `src/features/cohorts/actions.ts`, `src/features/cohorts/cancel-cohort-dialog.tsx`, `src/features/cohorts/cohort-editor.tsx`, `tests/e2e/F44-cancel-delete-cohort.spec.ts`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): `Test Files 18 passed (18)`, `Tests 81 passed (81)`
  - `pnpm build` (`next build`, proxy env cleared): `Compiled successfully in 2.8s`, `Finished TypeScript in 5.5s`
  - `pnpm exec playwright test tests/e2e/F44-cancel-delete-cohort.spec.ts --project=width-1440`: `2 passed (10.0s)` (verifies real PostgreSQL draft deletion, active cohort `status -> CANCELLED`, redirects to `/dashboard/cohorts`, zero axe violations)
- **Done when statements covered:**
  - `deleteCohortDraftAction`: enforces `TUTOR` role + ownership + `status === "DRAFT"` + `paidSeatsCount === 0`, deletes cohort from PostgreSQL, revalidates `/dashboard` & `/dashboard/cohorts`, and redirects to `/dashboard/cohorts`.
  - `cancelCohortAction`: enforces `TUTOR` role + ownership + `confirmed === true` + non-draft/non-cancelled status, updates `status: "CANCELLED"` in PostgreSQL, revalidates paths, and redirects to `/dashboard/cohorts`.
  - PRD 4.1 Speed: manual check (pending owner-confirmed command).
- **Open issues:**
  - `C6` and `C11` remain open; Flutterwave split refunds and learner refund emails will hook into `cancelCohortAction` once Payments (`F8`–`F10`) and Notifications (`F33`+) are built.
- **Next piece proposed:** Piece 6 — Build Screen 21 (`ClassEditor` + `CohortSchedule`, `F15` / `F17`) so tutors can add, edit, and cancel classes on a cohort and see them live across `/dashboard` and `/dashboard/cohorts`.

## 2026-12-08 — Screen 44 / `CancelCohort` + Delete Draft UI (`F4` / `F44`, UI-only)

- **Feature ID:** Screen 44 (`design/boards/CancelCohort.dc.html`, `design/screens/CancelCohort.png`, `F4`, `F44`, PRD 4.1 Accessibility & Responsiveness) — UI-only per owner instruction (server deletion/cancellation + Flutterwave refunds to be wired later; `C6` and `C11` remain open).
- **Files changed:** `src/features/cohorts/cancel-math.ts`, `src/features/cohorts/cancel-math.test.ts`, `src/features/cohorts/cancel-cohort-dialog.tsx`, `src/features/cohorts/cohort-editor-fields.tsx`, `src/features/cohorts/cohort-editor.tsx`, `src/app/dashboard/cohorts/[id]/edit/page.tsx`, `tests/e2e/F44-cancel-delete-cohort.spec.ts`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): `Test Files 18 passed (18)`, `Tests 81 passed (81)`
  - `pnpm build` (`next build`, proxy env cleared): `Compiled successfully in 2.8s`, `Finished TypeScript in 7.5s`
  - `pnpm exec playwright test tests/e2e/F44-cancel-delete-cohort.spec.ts --project=width-1440`: `2 passed (8.4s)` (conditional bottom danger zone for draft vs active cohort, exact F44 refund numbers `₦25,000` / `₦2,125,000` / `₦138,125` / `₦1,986,875`, checkbox gating, `Esc` close, zero horizontal overflow and zero axe violations at `1440×900` and `390×844`)
- **Done when statements covered:**
  - Bottom-of-page `CohortDangerZone` conditionally renders **Delete draft** for `DRAFT` cohorts and **Cancel cohort** for active cohorts (hidden when already `CANCELLED`).
  - `calculateCancellationRefund` computes integer-kobo full and pro-rata refunds with the 6.5% Kohorts fee share (3 unit tests passing).
  - `CancelCohortDialog` matches `design/screens/CancelCohort.png` and disables **Cancel and refund** until `"I understand this cannot be undone"` is checked.
  - Visible differences from `design/screens/CancelCohort.png`: (1) **Cancel and refund** renders disabled (grey) until the checkbox is ticked rather than solid black while unchecked; (2) renders over the live `/dashboard/cohorts/[id]/edit` page instead of a flat grey canvas.
  - PRD 4.1 Speed: manual check (pending owner-confirmed command).
- **Open issues:**
  - Server-side `deleteCohortDraftAction` and `cancelCohortAction` (plus Flutterwave refunds once `C6` is confirmed) are intentionally deferred per owner instruction.
- **Next piece proposed:** Wire server-side delete/cancel actions, OR move to **Piece 6** (`ClassEditor` + `CohortSchedule`, `F15`/`F17`).

## 2026-12-08 — Screen 19 / `CohortEditor` board (`F4` / `F7` / `F17`)

- **Feature ID:** Screen 19 (`design/boards/CohortEditor.dc.html`, `design/screens/CohortEditor.png`, `F4`, `F7`, `F17`, PRD 4.1 Accessibility & Responsiveness)
- **Files changed:** `src/features/cohorts/actions.ts`, `src/features/cohorts/actions.test.ts`, `src/features/cohorts/cohort-editor-fields.tsx`, `src/features/cohorts/cohort-editor.tsx`, `src/app/dashboard/cohorts/new/page.tsx`, `src/app/dashboard/cohorts/[id]/edit/page.tsx`, `tests/e2e/F4-cohort-editor.spec.ts`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): `Test Files 17 passed (17)`, `Tests 77 passed (77)`
  - `pnpm build` (`next build`): `Compiled successfully in 9.9s`, `Finished TypeScript in 26.6s`, `ƒ /dashboard/cohorts/new`, `◐ /dashboard/cohorts/[id]/edit`
  - `pnpm exec playwright test tests/e2e/F4-cohort-editor.spec.ts --project=width-1440`: `1 passed (30.6s)` (validation blocks missing fields and names them, saving persists draft to PostgreSQL, redirects to `/dashboard/cohorts/[id]/edit`, saved draft appears on `/dashboard`, zero horizontal overflow and zero axe violations at `1440×900` and `390×844`)
- **Done when statements covered:**
  - `F4` Done when: tutor fills all required fields and saves a draft; a missing required field blocks saving and names the field; the draft appears in the tutor dashboard (`/dashboard` and `/dashboard/cohorts`).
  - `F7` / `F17`: optional `communityLink` and `defaultClassLink` validated server-side with exact-hostname rules (`chat.whatsapp.com`, `discord.gg`, `meet.google.com`, `zoom.us`, `teams.microsoft.com`).
  - Tutor ownership enforced on `/dashboard/cohorts/[id]/edit` and in `saveCohortDraftAction` (`where: { id, tutorId: user.id }`).
  - Visible differences from `design/screens/CohortEditor.png`: (1) `Preview page` omitted until public Kohort Page (`F5`) is built; (2) `Writing helper` aside shows a disabled placeholder state rather than a live Gemini draft/warning card (deferred to dedicated `F38` piece per Boundary 2); (3) uses updated `DashboardHeader` + collapsed icon rail chrome.
  - PRD 4.1 Speed: manual check (pending owner-confirmed command).
- **Open issues:**
  - `Add class` links to `/dashboard/cohorts/[id]` / `/dashboard/classes` which are not yet built.
  - `Publish` stays disabled until class schedule (`F15`) and public Kohort Page (`F5`) are built.
- **Next piece proposed:** Piece 6 — Build Screen 21 (`ClassEditor` + `CohortSchedule`, `F15` / `F17`) so tutors can add weekly classes to a cohort and see them live on `/dashboard` and `/dashboard/cohorts`.

## 2026-12-08 — Cohorts list: fuzzy search, sort + seat filter (Piece 5)

- **Feature ID:** F4 (cohorts list) — search, filter and sort logic
- **Files changed:** `src/features/cohorts/cohorts-list-logic.ts` (new), `src/features/cohorts/cohorts-list-logic.test.ts` (new), `src/features/cohorts/cohorts-list.tsx`, `src/features/cohorts/tutor-overview-query.ts`, `src/features/cohorts/cohorts-list.test.ts`
- **Commands and results:**
  - `pnpm format:check`: passed
  - `pnpm lint`: passed
  - `pnpm typecheck`: passed
  - `pnpm test`: 16 files / 75 tests passed
  - `pnpm build`: compiled successfully
- **Done when statements covered:** fuzzy search over title+dates (substring + subsequence, diacritic-insensitive), sort (newest/oldest/title A–Z/title Z–A/most seats), state filter (existing dropdown), seat-fill filter (full / near capacity / has space).
- **Open issues:** search/filter/sort run client-side on fetched rows; fine at tutor scale.
- **Next piece proposed:** Create cohort editor (F4), or wire table Open/Edit actions.

## 2026-12-08 — Screen 40 / `Cohorts` board + live `/dashboard` data (Piece 4)

- **Feature ID:** Screen 40 (`design/boards/Cohorts.dc.html`, `design/screens/Cohorts.png`, F4 / F5 / F6 / F15 / PRD 4.1 Accessibility & Responsiveness)
- **Files changed:** `src/features/cohorts/tutor-overview-query.ts`, `src/features/cohorts/cohorts-list.tsx`, `src/features/cohorts/cohorts-list.test.ts`, `src/app/dashboard/cohorts/page.tsx`, `src/app/dashboard/page.tsx`, `src/components/layout/TutorSidebar.tsx`, `src/components/layout/tutor-sidebar.module.css`, `src/components/layout/dashboard-header.tsx`, `src/features/cohorts/tutor-overview.tsx`, `src/app/dashboard/layout.tsx`, `tests/e2e/F4-cohorts-list.spec.ts`, `tests/e2e/F18-tutor-overview.spec.ts`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): `Test Files 15 passed (15)`, `Tests 64 passed (64)`
  - `pnpm build` (`next build`): `Compiled successfully in 1559ms`, `Finished TypeScript in 4.9s`, `ƒ /dashboard`, `ƒ /dashboard/cohorts`
  - `pnpm exec playwright test tests/e2e/F4-cohorts-list.spec.ts tests/e2e/F18-tutor-overview.spec.ts --project=width-1440`: `8 passed (14.0s)` across `1440×900`, `768×1024`, `390×844`, `360×800` (live DB rows, tab filtering, zero horizontal overflow, zero axe violations)
- **Done when statements covered:**
  - Wired `/dashboard` (`src/app/dashboard/page.tsx`) to live PostgreSQL `getTutorOverviewData(user.id)` instead of `SAMPLE_OVERVIEW_DATA`.
  - Built Screen 40 (`CohortsList` at `/dashboard/cohorts`) backed by live `getTutorCohortsList(user.id)` with 5 filter tabs (`All`, `Running`, `Enrolment open`, `Draft`, `Ended`), live counts, `Seats paid` progress bars, status badges, WAT dates/next class times, and PRD 3.2 averages footnote.
  - Updated `TutorSidebar` to derive the active nav item from `usePathname()` so `/dashboard/cohorts` highlights **Cohorts** automatically.
  - Fixed 3 layout/a11y regressions caught by Playwright: `.railSlot` width at `< 1024 px` (`width: 0; flex: 0 0 0`), `DashboardHeader` account button accessible name (`sr-only` alongside initials), nested `<main>` inside `TutorOverview`, and `relative` on the `sr-only` table header cell so `sr-only` never causes horizontal page scroll.
  - Visible differences from `design/screens/Cohorts.png`: (1) renders the new top `DashboardHeader` + collapsed icon rail layout rather than the board's full 248 px sidebar; (2) `Avg attendance` and `Avg reviewed` show `—` for active cohorts until Attendance & Assignment tables are added; (3) `Open` / `Edit` buttons use `min-h-11` (`44 px`) instead of `36 px` for WCAG tap target compliance; (4) live e2e seed rows render real data rather than the board's placeholder `undefined` row.
  - PRD 4.1 Speed: manual check (pending owner-confirmed command).
- **Open issues:**
  - `src/app/dashboard/layout.tsx` still passes sample sidebar badge counts (`4`, `"Tue 7 PM"`, `23`, `126`) until a live `getTutorSidebarCounts` query is wired.
  - `/dashboard/cohorts/new` (`CohortEditor`, Screen 19) is the next route needed so tutors can create and edit cohorts from the UI.
- **Next piece proposed:** Piece 5 — Build Screen 19 (`CohortEditor` at `/dashboard/cohorts/new` and `/dashboard/cohorts/[id]/edit`, `design/boards/CohortEditor.dc.html`) with server actions to save drafts (`F4`) and validate `F7` community links.

## 2026-12-07 — F4 / F5 / F6 / F7 / F15 / F17 (Piece 3): Add `Cohort` & `ClassSession` Prisma models, validators, and overview query helper

- **Feature ID:** `F4`, `F5`, `F6`, `F7`, `F15`, `F17` (plus Boundary 2 cleanup of superseded `src/components/ui/sidebar.tsx` and `sidebar.test.ts`)
- **Files changed:** `prisma/schema.prisma`, `src/features/cohorts/schemas.ts`, `src/features/cohorts/schemas.test.ts`, `src/features/classes/links.ts`, `src/features/classes/links.test.ts`, `src/features/cohorts/tutor-overview-query.ts`, `docs/progress-log.md` (deleted `src/components/ui/sidebar.tsx`, `src/components/ui/sidebar.test.ts`)
- **Commands and results:**
  - `pnpm prisma validate`: `The schema at prisma\schema.prisma is valid 🚀`
  - `pnpm prisma format`: `Formatted prisma\schema.prisma in 34ms 🚀`
  - `pnpm prisma generate`: `Generated Prisma Client (v7.10.1)`
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): `Test Files 14 passed (14)`, `Tests 62 passed (62)`
  - `pnpm build` (`next build`): `Compiled successfully in 2.4s`, `Finished TypeScript in 5.2s`, `ƒ /dashboard` (Dynamic)
- **Done when statements covered:**
  - `F4` / `F5` / `F6` / `F15`: Added `CohortStatus`, `VideoTool`, `Cohort` (money in `priceKobo`, times in UTC, unique `(tutorId, slug)`), and `ClassSession` (UTC `startsAt`, `durationMinutes`, `videoTool`, optional `meetingLink`/`driveFileId`/`recordingUrl`) to `prisma/schema.prisma`.
  - `F4` / `F7`: `createCohortSchema` validates required fields, capacity `1..500`, `priceKobo`, end-after-start, and `communityLinkSchema` validates exact `https` hosts `chat.whatsapp.com` / `discord.gg` (6 unit tests passing).
  - `F15` / `F17`: `meetingLinkSchema` validates exact `https` hosts `meet.google.com`, `zoom.us` (and subdomains), `teams.microsoft.com`, rejecting look-alike domains; `resolveClassMeetingLink` resolves per-class overrides with cohort default fallback; `createClassSessionSchema` validates duration `15..480` minutes (5 unit tests passing).
  - Added `getTutorOverviewData(tutorId)` in `src/features/cohorts/tutor-overview-query.ts` to map live `Cohort` and `ClassSession` rows into `TutorOverviewData` formatted in WAT.
- **Owner migrate command (Boundary 3):**
  - `pnpm prisma migrate dev --name add-cohort-and-class-session`
- **Open issues:**
  - `/dashboard` still uses `SAMPLE_OVERVIEW_DATA` until you run the migration above; once migrated, Piece 4 can switch `/dashboard` to `getTutorOverviewData(user.id)` and build the `Cohorts` list (`Screen 40`) or `CohortEditor` (`Screen 19`).
- **Next piece proposed:** Once you run `pnpm prisma migrate dev --name add-cohort-and-class-session`, Piece 4 — wire live `getTutorOverviewData(user.id)` into `/dashboard` and build Screen 40 (`Cohorts` list, `design/boards/Cohorts.dc.html`).

## 2026-12-07 — Screen 18 / `Overview` board (Piece 2): Build Tutor Dashboard Overview main content

- **Feature ID:** Screen 18 (`design/boards/Overview.dc.html`, `design/screens/Overview.png`, F18 / F4 / F15 / PRD 4.1 Accessibility & Responsiveness)
- **Files changed:** `src/features/cohorts/tutor-overview-data.ts`, `src/features/cohorts/tutor-overview-data.test.ts`, `src/features/cohorts/tutor-overview-sections.tsx`, `src/features/cohorts/tutor-overview.tsx`, `src/app/dashboard/page.tsx`, `tests/e2e/F18-tutor-overview.spec.ts`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): `Test Files 13 passed (13)`, `Tests 53 passed (53)`
  - `pnpm build` (`next build`): `Compiled successfully in 1989ms`, `Finished TypeScript in 6.4s`, `ƒ /dashboard` (Dynamic)
  - `pnpm exec playwright test tests/e2e/F18-tutor-overview.spec.ts --project=width-1440`: `4 passed (16.9s)` across `1440×900`, `768×1024`, `390×844`, `360×800` (headings, action links, zero horizontal scroll, zero axe violations)
  - `pnpm exec playwright test tests/e2e/F18-tutor-sidebar.spec.ts tests/e2e/dashboard.spec.ts --project=width-1440`: all 10 tests passed (`dashboard.spec.ts` 2/2 + `F18-tutor-sidebar.spec.ts` 8/8)
- **Done when statements covered:**
  - Built `TutorOverview` (`OverviewHeader`, `OverviewAlertsCard`, `OverviewNextClassesCard`, `OverviewCohortsGrid`) matching `design/boards/Overview.dc.html` and `design/screens/Overview.png` using only `src/components/ui/` primitives (`Button`, `Badge`) and `src/styles/tokens.css` tokens (zero hex values outside tokens).
  - Unit test for `getSeatFillPercent` (clamping over-capacity `41 of 40` to `100%`, zero capacity to `0%`).
  - Playwright e2e + axe-core + zero horizontal overflow verified at `1440×900`, `768×1024`, `390×844`, and `360×800`; screenshots inspected at `1440×900` and `390×844` against `design/screens/Overview.png`.
  - Visible differences from `design/screens/Overview.png`: (1) `Open cohort` / `Continue editing` buttons use `min-h-11` (`44 px`) instead of `38 px` to meet PRD 4.1 Accessibility 44 px tap target; (2) sample tutor name in sidebar footer shows the signed-in e2e user email instead of `Tobi Adeyemi`; (3) at `390×844`, the `Next classes` date tile stretches to match wrapped 4-line text height.
  - PRD 4.1 Speed: manual check (pending owner-confirmed command).
- **Open issues:**
  - `src/app/dashboard/page.tsx` renders `SAMPLE_OVERVIEW_DATA` until Prisma `Cohort` / `ClassSession` / `Submission` models are added and queried.
  - Superseded `src/components/ui/sidebar.tsx` and `src/components/ui/sidebar.test.ts` remain in the repo pending Boundary 2 approval to delete.
- **Next piece proposed:** Piece 3 — Add Prisma `Cohort` & `ClassSession` models to `prisma/schema.prisma` (Boundary 3: owner runs `pnpm prisma migrate dev`), or build the next Tutor screen (`Cohorts` list / `CreateCohort` wizard), plus optionally delete superseded `src/components/ui/sidebar.tsx` & `sidebar.test.ts` (Boundary 2).

## 2026-12-07 — Tokens & `TutorSidebar`: Sync updated `design/TOKENS.md` text styles (`em` tracking) and Lucide icons

- **Feature ID:** Phase 1 tokens (`design/TOKENS.md` 7 Dec 2026 update), Screen 18 `TutorSidebar`
- **Files changed:** `src/styles/tokens.css`, `src/app/globals.css`, `src/components/layout/tutor-sidebar-data.ts`, `src/components/layout/tutor-sidebar.module.css`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): `Test Files 12 passed (12)`, `Tests 52 passed (52)`
  - `pnpm build` (`next build`): `Compiled successfully in 9.0s`, `Finished TypeScript in 12.3s`, `ƒ /dashboard` (Dynamic)
  - `pnpm exec playwright test tests/e2e/F18-tutor-sidebar.spec.ts --project=width-1440`: `8 passed (16.4s)` across all 8 viewports
- **Done when statements covered:**
  - Added all 11 `design/TOKENS.md` text style tokens (`--text-display` through `--text-eyebrow`), `em` letter-spacing tokens (`--tracking-display: -0.02em`, `--tracking-headline: -0.01em`, `--tracking-tight: -0.0075em`, `--tracking-eyebrow: 0.06em`), and line-height tokens (`1.1`, `1.2`, `1.5`, `1.45`) to `src/styles/tokens.css` and Tailwind `@theme inline` in `src/app/globals.css` (with `-0.0075em` on `body` and `letter-spacing: inherit` on `button, input, select, textarea`).
  - Updated `TutorSidebar` CSS to use text style tokens throughout (removing `-0.02em` from `20px` `.brandWord` so it uses `--text-title-lg` / `-0.0075em` matching `Sidebar.dc.html`) and updated Lucide icons to `House` (Dashboard) and `Receipt` (Earnings) per `design/TOKENS.md`.
- **Open issues:** None.
- **Next piece proposed:** Piece 2 — Tutor Dashboard `Overview` main content (`design/boards/Overview.dc.html` & `Overview.png`).

## 2026-12-07 — Screen 18 / `Sidebar` board (OQ11 resolved for tutor sidebar): Rebuild responsive `TutorSidebar`

- **Feature ID:** Screen 18 (`design/boards/Sidebar.dc.html`, `design/screens/Sidebar.png`, PRD 4.1 Accessibility & Responsiveness). **Owner decision:** These width (`≥ 1280 px` full `248 px`, `1024–1279 px` `72 px` icon rail + `localStorage` overlay toggle, `< 1024 px` `56 px` top bar + focus-trapped drawer) and height (`≥ 900 px` board spacing, `700–899 px` compact `36 px`, `< 700 px` `48 px` single-row profile + `11 px` labels) rules come directly from the owner and **resolve OQ11 for the tutor sidebar only**.
- **Files changed:** `src/components/layout/TutorSidebar.tsx`, `src/components/layout/tutor-sidebar-data.ts`, `src/components/layout/tutor-sidebar-data.test.ts`, `src/components/layout/tutor-sidebar.module.css`, `src/app/dashboard/layout.tsx`, `tests/e2e/F18-tutor-sidebar.spec.ts`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): `Test Files 12 passed (12)`, `Tests 52 passed (52)`
  - `pnpm build` (`next build`): `Compiled successfully in 2.3s`, `Finished TypeScript in 5.5s`, `ƒ /dashboard` (Dynamic)
  - `pnpm exec playwright test tests/e2e/F18-tutor-sidebar.spec.ts --project=width-1440`: `8 passed (37.1s)` across `1440×900`, `1366×768`, `1280×720`, `1280×600`, `1100×700`, `1024×768`, `768×1024`, `390×844` (keyboard reach, clickability, pinned profile visibility without page scroll, zero horizontal scroll, zero axe violations, rail tooltips on focus at `1100×700`, drawer focus trap + `Esc` close at `768×1024` and `390×844`)
- **Done when statements covered:**
  - Single `TutorSidebar` component (`src/components/layout/TutorSidebar.tsx`) with `100dvh` 3-row sticky grid (`Header`, scrollable `Nav` with thin 6 px hover/focus scrollbar and 16 px top/bottom fade masks, pinned `Footer`), active item `scrollIntoView`, zero-count hiding, pure CSS height/width tiers, `200ms` reduced-motion-safe transitions, and zero hex values outside `src/styles/tokens.css`.
  - Captured and inspected comparison screenshots at `1440×900`, `1366×768`, `1280×600`, `1100×700`, and `390×844` against `design/screens/Sidebar.png`.
  - PRD 4.1 Speed: manual check (pending owner-confirmed command).
- **Open issues:**
  - Superseded `src/components/ui/sidebar.tsx` and `src/components/ui/sidebar.test.ts` remain in the repo pending Boundary 2 approval to delete.
  - `dashboard/layout.tsx` currently passes board sample counts (`4`, `"Tue 7 PM"`, `23`, `126`) until Prisma cohort/class/submission tables are wired.
- **Next piece proposed:** Delete superseded `src/components/ui/sidebar.tsx` + `sidebar.test.ts` (if approved), then build Piece 2 — Tutor Dashboard `Overview` main content (`design/boards/Overview.dc.html` & `Overview.png`).

## 2026-12-07 — Screen 18 / `Sidebar` board (Piece 1c): Compact-viewport safe Tutor Sidebar (`shrink-0`, pinned header/footer)

- **Feature ID:** Screen 18 (`design/boards/Sidebar.dc.html`, `design/screens/Sidebar.png`)
- **Files changed:** `src/components/ui/sidebar.tsx`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): `Test Files 11 passed (11)`, `Tests 49 passed (49)`
  - `pnpm build` (`next build`): `Compiled successfully in 6.6s`, `Finished TypeScript in 17.1s`, `ƒ /dashboard` (Dynamic)
- **Done when statements covered:**
  - Added `shrink-0` to `SidebarLink` and every section container so `Dashboard` and nav rows always keep their exact `44 px` height and never crush on smaller laptop viewports.
  - Pinned the `[K] Kohorts` header at the top and the tutor profile card at the bottom with a `border-t border-divider` separator; only the middle nav list scrolls on shorter screens (`min-h-0 flex-1 overflow-y-auto`), with `mt-4` (`16 px`) section spacing matching `Sidebar.dc.html`.
- **Open issues:** None.
- **Next piece proposed:** Piece 2 — Tutor Dashboard `Overview` main content (`design/boards/Overview.dc.html` & `Overview.png`).

## 2026-12-07 — Screen 18 / Tokens fix: Resolve circular CSS variables breaking Tailwind sidebar styles

- **Feature ID:** Phase 1 tokens (`src/styles/tokens.css`, `src/app/globals.css`), Screen 18 `Sidebar`
- **Files changed:** `src/styles/tokens.css`, `src/app/globals.css`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): `Test Files 11 passed (11)`, `Tests 49 passed (49)`
  - `pnpm build` (`next build`): `Compiled successfully in 6.5s`, `Finished TypeScript in 12.9s`, `ƒ /dashboard` (Dynamic)
- **Done when statements covered:**
  - Fixed self-referential CSS custom properties (`--color-ink: var(--color-ink)`, `--color-surface: var(--color-surface)`, `--color-fill: var(--color-fill)`, `--color-bg: var(--color-bg)`, `--font-sans: var(--font-sans)`) in `src/app/globals.css` by defining `--kohorts-*` palette primitives in `src/styles/tokens.css` and referencing those in `@theme inline`.
  - Verified compiled CSS now outputs `.bg-ink{background-color:var(--kohorts-ink)}`, `.bg-surface{background-color:var(--kohorts-surface)}`, `.bg-fill{background-color:var(--kohorts-fill)}`, and `.w-[280px]{width:280px}` with zero self-referential cycles.
  - Removed duplicate `* { margin: 0; padding: 0 }` and legacy `-0.35px` DM Sans body letter-spacing from `src/app/globals.css`.
- **Open issues:**
  - Owner should restart `pnpm dev` and hard-refresh (`Ctrl+Shift+R`) so Turbopack/Tailwind serves the updated CSS bundle.
- **Next piece proposed:** Piece 2 — Tutor Dashboard `Overview` main content (`design/boards/Overview.dc.html` & `Overview.png`).

## 2026-12-07 — Screen 18 / `Sidebar` board (Piece 1b): Fix sidebar bottom clipping & wire count slots

- **Feature ID:** Screen 18 (`design/boards/Sidebar.dc.html`, `design/screens/Sidebar.png`)
- **Files changed:** `src/components/ui/sidebar.tsx`, `src/app/dashboard/layout.tsx`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): `Test Files 11 passed (11)`, `Tests 49 passed (49)`
  - `pnpm build` (`next build`): `Compiled successfully in 3.4s`, `Finished TypeScript in 10.5s`, `ƒ /dashboard` (Dynamic)
  - `pnpm exec playwright test tests/e2e/dashboard.spec.ts`: `8 passed (15.4s)` across `width-360`, `width-768`, `width-1024`, `width-1440`
- **Done when statements covered:**
  - Removed `h-screen overflow-y-auto` clipping in `src/components/ui/sidebar.tsx` (now `min-h-screen` matching `Sidebar.dc.html`) so `Integrations`, `Help`, and the bottom profile card are never cut off on shorter laptop viewports.
  - Passed initial real count slots (`cohorts: "0"`, `learners: "0"`) in `src/app/dashboard/layout.tsx`.
  - PRD 4.1 Speed: manual check (pending owner-confirmed command).
- **Open issues:**
  - `Classes` pill (`Tue 7 PM`) and `Submissions` black badge (`23`) stay hidden until real upcoming classes / unreviewed submissions exist (per AGENTS 3.3: board numbers are sample data).
- **Next piece proposed:** Piece 2 — Tutor Dashboard `Overview` main content (`design/boards/Overview.dc.html` & `Overview.png`).

## 2026-12-07 — Screen 18 / `Sidebar` board (Fresh Piece 1): Tutor Sidebar only

- **Feature ID:** Screen 18 (`design/boards/Sidebar.dc.html`, `design/screens/Sidebar.png`)
- **Files changed:** `src/components/ui/sidebar.tsx`, `src/components/ui/sidebar.test.ts`, `src/app/dashboard/layout.tsx`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): `Test Files 11 passed (11)`, `Tests 49 passed (49)`
  - `pnpm build` (`next build`): `Compiled successfully in 2.7s`, `Finished TypeScript in 6.0s`, `ƒ /dashboard` (Dynamic)
  - `pnpm exec playwright test tests/e2e/dashboard.spec.ts`: `8 passed (9.4s)` across `width-360`, `width-768`, `width-1024`, `width-1440` (full `pnpm test:e2e` had 7 timeouts in `auth.spec.ts` due to live SMTP latency under 4 parallel workers; all 8 dashboard and 24 marketing tests passed)
- **Done when statements covered:**
  - Built fresh, always-visible `280 px` Tutor `Sidebar` matching `Sidebar.dc.html` and `Sidebar.png` (no hamburger hiding it): `[K] Kohorts` header, `Dashboard` (active `#F0F0F0` pill), `TEACH` (`Cohorts`, `Classes`, `Submissions`, `Announcements`, `Certificates`), `PEOPLE` (`Learners`, `Team`), `MONEY` (`Earnings`), bottom `Integrations` and `Help`, and the bottom tutor profile card (`Tutor profile and settings`).
  - Wired `<Sidebar active="dashboard" tutorName={user.email} />` into `src/app/dashboard/layout.tsx` beside the `#F5F5F5` (`bg-bg`) main canvas.
  - Added 2 unit tests in `src/components/ui/sidebar.test.ts` for `formatTutorName` and `getTutorInitials`.
  - PRD 4.1 Speed: manual check (pending owner-confirmed command).
- **Open issues:**
  - `auth.spec.ts` currently hits the live SMTP server configured in `.env.local`, which can time out when 4 Playwright workers run in parallel; recommend adding a test-mode email stub in `playwright.config.ts` (aligns with `screens-and-tests`: never test against a live email service).
- **Next piece proposed:** Piece 2 — Tutor Dashboard `Overview` main content (`design/boards/Overview.dc.html` & `Overview.png`: page header + notification bell + `Create cohort` button, `Alerts` card, `Next classes` card, and `Active and draft cohorts` grid).

## 2026-12-07 — Screen 18 reset: Clear old dashboard UI & sidebar to start fresh on `/dashboard`

- **Feature ID:** Screen 18 (Tutor dashboard reset, Option 1 approved per Boundary 2)
- **Files changed:** Deleted `src/components/dashboard-shell.tsx`, `src/components/dashboard-shell.module.css`, `src/features/cohorts/tutor-dashboard.tsx`, `src/features/cohorts/tutor-dashboard-sections.tsx`, `src/features/cohorts/tutor-students-table.tsx`, `src/components/ui/sidebar.tsx`, `src/components/ui/sidebar-nav.ts`, `src/components/ui/sidebar.test.ts`; reset `src/app/dashboard/layout.tsx` and `src/app/dashboard/page.tsx`; updated `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): `Test Files 10 passed (10)`, `Tests 47 passed (47)`
  - `pnpm build` (`next build`): `Compiled successfully in 7.3s`, `Finished TypeScript in 12.4s`, `ƒ /dashboard` (Dynamic)
  - `pnpm test:e2e` (`playwright test`): `52 passed (48.1s)` across `width-360`, `width-768`, `width-1024`, `width-1440`
- **Done when statements covered:**
  - Removed all previous dashboard shell, tutor dashboard, and sidebar UI files while keeping `/dashboard` server-side auth protection (`dashboard.spec.ts`), `format.ts`, `tokens.css`, and the Phase 1 UI primitives intact.
- **Open issues:** None.
- **Next piece proposed:** Fresh **Piece 1 — Tutor Sidebar only** (`src/components/ui/sidebar.tsx` + `src/app/dashboard/layout.tsx`) matching `design/boards/Sidebar.dc.html` & `design/screens/Sidebar.png` directly, with no hamburger hiding the sidebar.

## 2026-12-07 — Phase 1 (`Sidebar` board): Desktop Tutor Sidebar polish (768px+, counts, display name, Sign out)

- **Feature ID:** Phase 1 `Sidebar` shared frame ([Sidebar.dc.html](file:///c:/Users/840G7/Desktop/kohorts/design/boards/Sidebar.dc.html), Screen 18 layout)
- **Files changed:** `src/components/ui/sidebar-nav.ts`, `src/components/ui/sidebar.tsx`, `src/components/ui/sidebar.test.ts`, `src/app/dashboard/layout.tsx`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): `Test Files 11 passed (11)`, `Tests 50 passed (50)`
  - `pnpm build` (`next build`): `Compiled successfully in 1456ms`, `Finished TypeScript in 4.4s`, `ƒ /dashboard` (Dynamic)
  - `pnpm test:e2e` (`playwright test`): `52 passed (42.4s)` across `width-360`, `width-768`, `width-1024`, `width-1440`
- **Done when statements covered:**
  - Desktop `Sidebar` is now visible from `768 px` (`md:flex`) upward at `280 px` width, keeping the mobile drawer below `768 px` (`md:hidden`).
  - Added `formatTutorDisplayName` so the bottom profile card displays a readable tutor name + 2-letter initials instead of raw email.
  - Added a styled **Sign out** action (`signOutAction()` + full reload to `/auth?mode=login`) in the sidebar footer above the profile card.
  - Wired initial counts (`cohorts: "0"`, `learners: "0"`) in `src/app/dashboard/layout.tsx` and extracted pure nav/helper logic into `src/components/ui/sidebar-nav.ts` (3 unit tests in `sidebar.test.ts`).
  - PRD 4.1 Speed: manual check (pending owner-confirmed command).
- **Open issues:**
  - Visible differences from `design/screens/Sidebar.png`: (1) includes a `Sign out` row above the profile card so tutors can log out from the dashboard; (2) `Classes` chip and `Submissions` black badge are hidden when empty/zero instead of showing sample `"Tue 7 PM"` / `"23"`.
- **Next piece proposed:** Phase 1 Piece 2 — Remaining UI primitives (`tabs.tsx`, `step-bar.tsx`, `switch.tsx`, `card.tsx`, `overlays.tsx`), or migrate `/dashboard` → `/tutor` to match `Overview.dc.html` (Screen 18).

## 2026-12-07 — Phase 1 (`Sidebar` board): Complete Tutor Sidebar component & dashboard layout integration

- **Feature ID:** Phase 1 shared frame ([Sidebar.dc.html](file:///c:/Users/840G7/Desktop/kohorts/design/boards/Sidebar.dc.html), Screen 18 layout)
- **Files changed:** `src/components/ui/sidebar.tsx`, `src/components/ui/sidebar.test.ts`, `src/app/dashboard/layout.tsx`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): `Test Files 11 passed (11)`, `Tests 49 passed (49)`
  - `pnpm build` (`next build`): `Compiled successfully in 4.0s`, `Finished TypeScript in 6.6s`, `ƒ /dashboard` (Dynamic)
  - `pnpm test:e2e` (`playwright test`): `52 passed (46.3s)` across `width-360`, `width-768`, `width-1024`, `width-1440`
- **Done when statements covered:**
  - Completed `src/components/ui/sidebar.tsx` with automatic pathname-based active key resolution (`resolveSidebarKey`), real tutor name/initials (`getInitials`) and optional `counts` props (removing hardcoded sample badges from the rendered dashboard), `/help` route alignment, strict token classes (`text-surface`, `text-ink`, `bg-overlay`), and a keyboard-accessible (`Escape` + overlay click) mobile top bar & drawer under `1024 px` (`lg:hidden`) so `360 px` and `768 px` never overflow.
  - Updated `src/app/dashboard/layout.tsx` to pass the signed-in tutor's identity into `<Sidebar />` and added the `Overview.dc.html` canvas background (`bg-bg`) and responsive main padding (`px-4 pt-6 pb-12 sm:px-6 lg:px-10`).
  - Added unit tests in `src/components/ui/sidebar.test.ts`.
  - PRD 4.1 Speed: manual check (pending owner-confirmed command).
- **Open issues:**
  - Remaining Phase 1 primitives (`tabs`, `step-bar`, `switch`, `card`, `overlays`) and shared frames (`AdminSidebar`, `CohortHeader`, `PhoneBar`, `PhoneTabBar`, `LearnerTopBar`) are ready for the next Phase 1 pieces.
- **Next piece proposed:** Phase 1 Piece 2 — Remaining UI primitives (`tabs.tsx`, `step-bar.tsx`, `switch.tsx`, `card.tsx`, `overlays.tsx`).

## 2026-12-06 — Phase 1 Piece 1 (`Main` board): Core UI primitives in `src/components/ui/`

- **Feature ID:** Phase 1 shared design system (`design/boards/Main.dc.html`, `design/TOKENS.md`, `design-to-code` skill)
- **Files changed:** `src/components/ui/button.tsx`, `src/components/ui/badge.tsx`, `src/components/ui/field.tsx`, `src/components/ui/code-input.tsx`, `src/components/ui/code-input.test.ts`, `src/components/ui/progress-bar.tsx`, `src/components/ui/progress-bar.test.ts`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): `Test Files 10 passed (10)`, `Tests 47 passed (47)`
  - `pnpm build` (`next build`): `Compiled successfully in 3.0s`, `Finished TypeScript in 8.6s`, 9/9 static pages
- **Done when statements covered:**
  - Built `Button` (`primary`, `secondary`, `danger`, `link`, `icon`; `sm`/`md`/`lg`; disabled state), `Badge` (`solid`, `grey`, `outline`, `outline-ink`, `dashed`, optional `strikethrough`), `Field` + `Checkbox` (with the 2 px ink border + `"!"` circle error pattern), `CodeInput` (6-box OTP with `autocomplete="one-time-code"` on box 1, paste-all-6, keyboard arrows/backspace), and `ProgressBar` (with optional 70% certificate threshold tick mark).
  - Zero hex colour values outside `src/styles/tokens.css`; all styles map to `@theme inline` tokens from `design/TOKENS.md`.
  - Unit tests cover `CodeInput` digit sanitization/paste and `ProgressBar` clamping.
- **Open issues:** None (visual comparison against `design/screens/Main.png` will run on `/dev/components` in Phase 1 Piece 4).
- **Next piece proposed:** Phase 1 Piece 2 — Remaining UI primitives (`tabs.tsx` for `PillTabs` + `SegmentedFilter`, `step-bar.tsx`, `switch.tsx`, `card.tsx` for `Card`/`StatCard`/`SidePanel`/`StateCard`, `overlays.tsx` for `Dialog` + `Sheet`).

## 2026-12-06 — Screen 18 (Piece B2): Remove top Create cohort button from dashboard header

- **Feature ID:** Screen 18 (Tutor dashboard header cleanup)
- **Files changed:** `src/features/cohorts/tutor-dashboard.tsx`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): `Test Files 8 passed (8)`, `Tests 44 passed (44)`
  - `pnpm build` (`next build`): `Compiled successfully in 3.0s`, `Finished TypeScript in 10.4s`, `ƒ /dashboard` (Dynamic)
  - `pnpm test:e2e` (`playwright test`): `52 passed (58.0s)` across `width-360`, `width-768`, `width-1024`, `width-1440`
- **Done when statements covered:**
  - Removed the `Create cohort` button from the top dashboard header while keeping the `Create cohort` CTA inside the `Current cohorts` empty state.
  - PRD 4.1 Speed: manual check (pending owner-confirmed command).
- **Open issues:** None.
- **Next piece proposed:** Piece 3 — Database Models & Live Data Wiring (`prisma/schema.prisma`, `src/features/cohorts/queries.ts` + `queries.test.ts`, live wiring in `src/app/dashboard/page.tsx`).

## 2026-12-06 — Screen 18 / F4 / F10 / F15 / F28 (Piece B): Modern Tailwind Tutor Dashboard redesign

- **Feature ID:** Screen 18 (Tutor dashboard), F2/F39 (verification banner), F4–F6 (current cohorts), F10 (total earnings in ₦), F15 (upcoming classes in WAT), F28 (students & trainees progress table)
- **Files changed:** `src/features/cohorts/tutor-dashboard-sections.tsx`, `src/features/cohorts/tutor-students-table.tsx`, `src/features/cohorts/tutor-dashboard.tsx`, `src/app/dashboard/page.tsx`, deleted `src/features/cohorts/tutor-dashboard.module.css`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): `Test Files 8 passed (8)`, `Tests 44 passed (44)`
  - `pnpm build` (`next build`): `Compiled successfully in 2.9s`, `Finished TypeScript in 10.7s`, `ƒ /dashboard` (Dynamic)
  - `pnpm test:e2e` (`playwright test`): `52 passed (58.6s)` across `width-360`, `width-768`, `width-1024`, `width-1440`
- **Done when statements covered:**
  - Modern Tailwind CSS layout mapped strictly to `src/design-system/token.css` (black, white, one grey; zero raw hex values).
  - 4 responsive KPI summary cards (`Total cohorts`, `Total earnings` in `₦`, `Total students`, `Upcoming classes` in `WAT`).
  - 2-column desktop workspace grid (`Current cohorts` with seat capacity bar + status badge on the left, `Upcoming classes` rail in WAT on the right), stacking cleanly on mobile.
  - Full-width `Students & trainees` table (Name & email, Cohort, Attendance %, Assignments %, Certificate status pill against 70% thresholds) with horizontal scroll containment at `360 px` and a clean empty state.
  - Removed obsolete `tutor-dashboard.module.css` per owner approval.
  - PRD 4.1 Speed: manual check (pending owner-confirmed command).
- **Open issues:**
  - Dashboard renders initial zero/empty overview data until Piece 3 adds the Prisma models and wires live database queries.
- **Next piece proposed:** Piece 3 — Database Models & Live Data Wiring (`prisma/schema.prisma` for `Cohort` & `ClassSession`, `src/features/cohorts/queries.ts` + `queries.test.ts`, live wiring in `src/app/dashboard/page.tsx`, and exact owner migrate command).

## 2026-12-06 — Screen 18 (Piece A): Install & configure Tailwind CSS v4 with design-token mapping

- **Feature ID:** Screen 18 prerequisite (Tailwind CSS v4 wired to `src/design-system/token.css`, Boundary 2 approved)
- **Files changed:** `package.json`, `pnpm-lock.yaml`, `postcss.config.mjs`, `src/app/globals.css`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): `Test Files 8 passed (8)`, `Tests 44 passed (44)`
  - `pnpm build` (`next build`): `Compiled successfully in 4.4s`, `Finished TypeScript in 10.3s`, `ƒ /dashboard` (Dynamic)
  - `pnpm test:e2e` (`playwright test`): `52 passed (59.8s)` across `width-360`, `width-768`, `width-1024`, `width-1440`
- **Done when statements covered:**
  - Installed `tailwindcss@4.3.5` and `@tailwindcss/postcss@4.3.5` pinned exact in `package.json`.
  - Configured `postcss.config.mjs` and mapped `src/design-system/token.css` variables into `@theme inline` in `src/app/globals.css`, wrapping base resets inside `@layer base` so Tailwind utilities never collide with existing CSS Modules.
  - All 52 Playwright tests pass across `360`, `768`, `1024`, and `1440 px` with zero regressions.
  - PRD 4.1 Speed: manual check (pending owner-confirmed command).
- **Open issues:** None.
- **Next piece proposed:** Piece B — Redesign Tutor Dashboard Screen 18 in Tailwind CSS (4 KPI summary cards, 2-column Current Cohorts + Upcoming Classes layout, and full-width Students/Trainees table; remove obsolete `tutor-dashboard.module.css`).

## 2026-12-06 — Screen 14 / Screen 18 (Piece 2b): Dashboard header with Notifications center & Welcome Tutor pill

- **Feature ID:** Screen 14 (Notifications), Screen 18 (Tutor dashboard), F21/F33/F46 (alerts moved to header notifications center)
- **Files changed:** `src/components/dashboard-shell.tsx`, `src/components/dashboard-shell.module.css`, `src/features/cohorts/tutor-dashboard.tsx`, `src/features/cohorts/tutor-dashboard-sections.tsx`, `src/app/dashboard/page.tsx`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): `Test Files 8 passed (8)`, `Tests 44 passed (44)`
  - `pnpm build` (`next build`): `Compiled successfully in 2.6s`, `Finished TypeScript in 15.5s`, `ƒ /dashboard` (Dynamic)
  - `pnpm test:e2e` (`playwright test`): `52 passed (1.2m)` across `width-360`, `width-768`, `width-1024`, `width-1440`
- **Done when statements covered:**
  - Added a top dashboard header inside `DashboardShell` (visible on every tutor dashboard tab) with a notification bell button (opening the Notification Messages Center popover, closing on `Escape` or outside click) and a `"Welcome, Tutor"` user pill.
  - Moved alerts out of the main `TutorDashboard` body into the header Notification Messages Center (`alerts` prop on `DashboardShell`, ready for live Prisma data in Piece 3).
  - PRD 4.1 Speed: manual check (pending owner-confirmed command).
- **Open issues:**
  - Notifications center shows the empty state (`0 unread`) until Piece 3 wires live database records.
- **Next piece proposed:** Piece 3 — Database Models & Live Data Wiring (`prisma/schema.prisma`, `src/features/cohorts/queries.ts` + `queries.test.ts`, live wiring in `src/app/dashboard/page.tsx`, and exact owner migrate command).

## 2026-12-06 — Screen 18 / F2 / F4 / F15 (Piece 2): Tutor Dashboard UI & Naira/WAT formatters

- **Feature ID:** Screen 18 (Tutor dashboard), F2/F39 (verification banner), F4/F5/F6 (cohort cards + empty state), F15 (next classes in WAT), F21/F33/F46 (alerts section)
- **Files changed:** `src/features/cohorts/format.ts`, `src/features/cohorts/format.test.ts`, `src/features/cohorts/tutor-dashboard.module.css`, `src/features/cohorts/tutor-dashboard-sections.tsx`, `src/features/cohorts/tutor-dashboard.tsx`, `src/app/dashboard/page.tsx`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): `Test Files 8 passed (8)`, `Tests 44 passed (44)`
  - `pnpm build` (`next build`): `Compiled successfully in 5.0s`, `Finished TypeScript in 15.6s`, `ƒ /dashboard` (Dynamic)
  - `pnpm test:e2e` (`playwright test`): `52 passed (1.1m)` across `width-360`, `width-768`, `width-1024`, `width-1440`
- **Done when statements covered:**
  - Pure formatters convert whole kobo to `₦` (`formatNairaFromKobo`) and UTC timestamps/dates to `WAT` (`Africa/Lagos`) (`formatWatDateTime`, `formatWatDate`), covered by 4 unit tests in `src/features/cohorts/format.test.ts`.
  - Screen 18 renders the header (`Dashboard` + `Create cohort`), verification status banner, unread alerts, next classes in WAT, and responsive cohort cards grid (1 col at `360 px`, 2 cols at `768 px`+, 3 cols at `1200 px`+) using only `token.css` variables.
  - `src/app/dashboard/page.tsx` remains thin and passes initial typed `TutorDashboardData` to `<TutorDashboard />`.
  - PRD 4.1 Speed: manual check (pending owner-confirmed command).
- **Open issues:**
  - Dashboard currently renders initial empty state data until Piece 3 adds the `Cohort` / `ClassSession` Prisma models and wires live `getTutorDashboardData(user.id)`.
  - Authenticated `/dashboard` Playwright coverage will be expanded once a test-session helper or seeded tutor fixture is in place.
- **Next piece proposed:** Piece 3 — Database Models & Live Data Wiring (`prisma/schema.prisma` for `Cohort` & `ClassSession`, `src/features/cohorts/queries.ts` + `queries.test.ts`, wire live data in `src/app/dashboard/page.tsx`, and provide exact owner migrate command).

## 2026-12-06 — Screen 18 / F47 (Piece 1b): Show all 8 tutor sidebar links upfront (including Students)

- **Feature ID:** Screen 18 (Tutor dashboard sidebar), F47 (Help link on signed-in screens), plus owner-requested `Students` tab
- **Files changed:** `src/components/dashboard-shell.tsx`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): `Test Files 7 passed (7)`, `Tests 40 passed (40)`
  - `pnpm build` (`next build`): `Compiled successfully in 1423ms`, `Finished TypeScript in 10.0s`, `ƒ /dashboard` (Dynamic)
  - `pnpm test:e2e` (`playwright test`): `52 passed (54.4s)` across `width-360`, `width-768`, `width-1024`, `width-1440`
- **Done when statements covered:**
  - Sidebar now renders all 8 tutor links upfront (`Dashboard`, `Students`, `Earnings`, `Team`, `Integrations`, `Profile`, `Settings`, `Help`) plus `Log out`, with automatic active-route highlighting (`aria-current="page"`) and hover pills from `token.css`.
  - Implementation plan updated with the `Students` tab and resolved sidebar decision.
  - PRD 4.1 Speed: manual check (pending owner-confirmed command).
- **Open issues:**
  - The 7 sub-routes (`/dashboard/students`, `/dashboard/earnings`, `/dashboard/team`, `/dashboard/integrations`, `/dashboard/profile`, `/dashboard/settings`, `/dashboard/help`) do not have page files yet and will be built one by one as we go.
- **Next piece proposed:** Piece 2 — Tutor Dashboard Screen 18 UI & Formatters (`src/features/cohorts/format.ts`, `tutor-dashboard.module.css`, `tutor-dashboard-sections.tsx`, `tutor-dashboard.tsx`, `src/app/dashboard/page.tsx`, plus unit and e2e tests).

## 2026-12-06 — Screen 18 / F12 / F47 (Piece 1): Tutor role guard & sidebar navigation shell

- **Feature ID:** Screen 18 (Tutor dashboard), F12 (role-based dashboard access), F47 (Help link on signed-in screens)
- **Files changed:** `src/app/dashboard/layout.tsx`, `src/components/dashboard-shell.tsx`, `src/components/dashboard-shell.module.css`, `src/lib/auth/guard.test.ts`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): `Test Files 7 passed (7)`, `Tests 40 passed (40)`
  - `pnpm build` (`next build`): `Compiled successfully in 2.7s`, `Finished TypeScript in 12.9s`, `ƒ /dashboard` (Dynamic)
  - `pnpm test:e2e` (`playwright test`): `52 passed (1.3m)` across `width-360`, `width-768`, `width-1024`, `width-1440`
- **Done when statements covered:**
  - Signed-out visitors to `/dashboard` redirect to `/auth?mode=login`; signed-in non-tutor accounts (`TA`, `LEARNER`, `ADMIN`) receive an `Access denied` view without rendering tutor dashboard content (`canAccessDashboard(user, ["TUTOR"])`).
  - Unit tests in `src/lib/auth/guard.test.ts` confirm `TUTOR` is allowed and `null`, `TA`, `LEARNER`, and `ADMIN` are denied.
  - Sidebar renders `Dashboard` (with active black pill via `usePathname()` and subtle grey hover pill from `token.css`), `Help` (F47, currently `mailto:support@kohorts.app` until Screen 38 `/help` is built), and `Log out`.
  - PRD 4.1 Speed: manual check (pending owner-confirmed command).
- **Open issues:**
  - Sidebar currently shows `Dashboard`, `Help`, and `Log out` to avoid dead links; `Earnings`, `Team`, `Integrations`, `Profile`, and `Settings` will be added as each screen is built (unless you prefer them shown now).
- **Next piece proposed:** Piece 2 — Tutor Dashboard Screen 18 UI & Formatters (`src/features/cohorts/format.ts`, `tutor-dashboard.module.css`, `tutor-dashboard-sections.tsx`, `tutor-dashboard.tsx`, `src/app/dashboard/page.tsx`, plus unit and e2e tests).

## 2026-12-05 — F1/F12: Logout → email-step login; consolidate auth session reader

- **Feature ID:** F1, F12 (logout redirect target + `getCurrentUser` consolidation)
- **Files changed:** `src/components/logout-button.tsx`, `src/components/dashboard-shell.tsx`, `src/components/session-card.tsx`, `src/features/onboarding/actions.ts`, `src/lib/auth/cookies.ts`, `src/app/dashboard/layout.tsx`, deleted `src/lib/auth/cookies.test.ts`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): `Test Files 7 passed (7)`, `Tests 39 passed (39)`
  - `pnpm build` (`next build`): `Compiled successfully`, `ƒ /dashboard` (Dynamic)
  - `pnpm test:e2e` (`playwright test`): `52 passed (44.5s)` across `width-360`, `width-768`, `width-1024`, `width-1440`
- **Done when statements covered:**
  - Logout hard-reloads to `/auth?mode=login`, so the auth form always lands on the email step ("Log in to Kohorts") rather than restoring the cached "Enter your code" step; the session is still revoked server-side in `signOutAction`.
  - Removed the duplicated `readSessionUser` from `cookies.ts` (+ its `cookies.test.ts`); `getSignedInUserAction` now uses `getCurrentUser()` from `src/lib/auth/guard.ts`.
- **Open issues:**
  - `getCurrentUser` (the session→user read) lost its dedicated unit test with the consolidation; `guard.test.ts` only covers `canAccessDashboard`. Add a `getCurrentUser` test if you want that read path covered.
- **Next piece proposed:** Commit the auth + dashboard-protection pieces on branch `auth`.

## 2026-12-05 — F12: Confirmed server-side `/dashboard` URL protection (unit + e2e)

- **Feature ID:** F12 (Server-side session guard for `/dashboard`; PRD 4.1 Security)
- **Files changed:** `src/lib/auth/guard.ts`, `src/lib/auth/guard.test.ts`, `src/app/dashboard/layout.tsx`, `src/components/dashboard-shell.tsx`, `tests/e2e/dashboard.spec.ts`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): `Test Files 8 passed (8)`, `Tests 42 passed (42)`
  - `pnpm build` (`next build`): `Compiled successfully in 3.7s`, `Finished TypeScript in 5.7s`, `ƒ /dashboard` (Dynamic)
  - `pnpm test:e2e` (`playwright test`): `52 passed (1.1m)` across `width-360`, `width-768`, `width-1024`, `width-1440`
- **Done when statements covered:**
  - Direct visits to `/dashboard` without a valid session cookie or with a forged cookie are rejected on the server in `src/app/dashboard/layout.tsx` (`export const instant = false`) and redirected to `/auth?mode=login` without rendering any dashboard content.
  - `DashboardShell` `"Log out"` revokes the DB session via `signOutAction()` before redirecting to `/auth?mode=login`.
- **Open issues:** None.
- **Next piece proposed:** Piece 8 (remaining Vitest unit tests for header nav + `/api/health`, plus `.github/workflows/ci.yml`).

## 2026-12-05 — F1/F12: Auth-protect `/dashboard`, server-side logout, login → `/dashboard`

- **Feature ID:** F1, F12 (auth protection, real server-side logout, post-login redirect)
- **Files changed:** `src/lib/auth/cookies.ts`, `src/lib/auth/cookies.test.ts`, `src/features/onboarding/actions.ts`, `src/lib/auth/rate-limit.ts`, `src/lib/auth/rate-limit-prisma.ts`, `src/app/dashboard/layout.tsx`, `src/components/dashboard-shell.tsx`, `src/components/dashboard-shell.module.css`, `src/components/auth-code-form.tsx`, `src/components/session-card.tsx`, `tests/e2e/dashboard.spec.ts`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): `Test Files 7 passed (7)`, `Tests 40 passed (40)`
  - `pnpm build` (`next build`): `Compiled successfully`, static pages `(9/9)`; `/dashboard` is now dynamic (`ƒ`)
  - `pnpm test:e2e` (`playwright test`): `48 passed (41.7s)` across `width-360`, `width-768`, `width-1024`, `width-1440`
- **Done when statements covered:**
  - `/dashboard` is auth-protected: the layout reads the session server-side (`readSessionUser`) and `redirect("/auth?mode=login")` when there is no valid session; `export const instant = false` marks it a blocking route.
  - Logout is fully server-side: `signOutAction` revokes the DB session + clears the cookie and `redirect()`s, wired via `<form action={signOutAction}>` in both the dashboard shell and the home `SessionCard`.
  - Login success now routes to `/dashboard` (`router.push("/dashboard")`).
  - `readSessionUser` unit-tested (null without a cookie, the user for a valid session, null for a missing user).
- **Open issues:**
  - Removed the sign-out rate limit (`signOutIp` 30/15 min + `limitSignOut`): it had no real value (you can only log yourself out) and is incompatible with a clean server-side redirect logout. Flag for review if you want it restored.
  - Role-specific dashboard routing (tutor dashboard vs. learner "My Bootcamps", PRD F13 / screens 9 & 18) is not implemented yet — all signed-in users land on the single `/dashboard`.
- **Next piece proposed:** Commit this piece, then start F13 role-based dashboards (or the remaining scaffold unit tests + CI workflow from Piece 6).

## 2026-12-05 — Piece 6: Dashboard shell (`/dashboard`)

- **Feature ID:** Scaffold — Piece 6 (Dashboard shell; PRD 4.1 Accessibility & Responsiveness)
- **Files changed:** `src/components/dashboard-shell.module.css`, `src/components/dashboard-shell.tsx`, `src/app/dashboard/layout.tsx`, `src/app/dashboard/page.tsx`, `tests/e2e/dashboard.spec.ts`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): `Test Files 6 passed (6)`, `Tests 37 passed (37)`
  - `pnpm build` (`next build`): `Compiled successfully in 2.6s`, `Finished TypeScript in 4.6s`, static pages `(9/9)` including `/dashboard`
  - `pnpm test:e2e` (`playwright test`): `52 passed (55.1s)` across `width-360`, `width-768`, `width-1024`, `width-1440`
- **Done when statements covered:**
  - `/dashboard` renders a left sidebar (`768 px`+) and an empty main area holding only `<h1>Dashboard</h1>`.
  - Sidebar contains only the `"Kohorts"` text logo, `"Dashboard"` link (`aria-current="page"`), and `"Log out"` button linking to `/auth?mode=login` (consolidated login route).
  - Below `768 px`, the sidebar collapses into a top bar with a keyboard-accessible `"Menu"` / `"Close"` button (`aria-expanded`, `aria-controls`, `Escape` close).
  - All styles use strictly CSS variables from `src/design-system/token.css`.
  - Playwright verifies no horizontal scroll, keyboard reach, zero axe violations, and `"Log out"` navigation at all 4 PRD widths.
- **Open issues:**
  - `/dashboard` is not auth-protected yet (scaffold shell only; server-side session & role checks will be wired next).
- **Next piece proposed:** Piece 8 — Remaining unit tests (header link list + `/api/health` ok/error responses with a fake Prisma client) and GitHub Actions CI workflow (`.github/workflows/ci.yml`).

## 2026-12-05 — F1/F12: Check "email on file" at Send-code (both modes)

- **Feature ID:** F1, F12 (Owner request: block login for unknown emails and signup for existing emails at the Send-code step)
- **Files changed:** `src/lib/auth/codes.ts`, `src/lib/auth/codes.test.ts`, `src/features/onboarding/actions.ts`, `src/features/onboarding/schemas.ts`, `src/features/onboarding/schemas.test.ts`, `src/components/auth-code-form.tsx`, `tests/e2e/auth.spec.ts`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): `Test Files 6 passed (6)`, `Tests 37 passed (37)`
  - `pnpm build` (`next build`): `Compiled successfully`, `Finished TypeScript in 6.7s`, static pages `(8/8)`
  - `pnpm test:e2e` (`playwright test`): `44 passed (57.4s)` across `width-360`, `width-768`, `width-1024`, `width-1440`
- **Done when statements covered:**
  - `requestCode(email, mode, secret)` now queries `prisma.user.findUnique`: login with no user returns `"no-account"`; signup with an existing user returns `"already-exists"` — both before generating/emailing a code (`codes.test.ts` adds 2 cases, `upsert` never called).
  - `requestCodeAction(email, mode)` threads mode through and extends `RequestCodeResult` with the two reasons; `requestCodeSchema` now requires `mode: z.enum(["login", "signup"])` (`schemas.test.ts` covers unknown/missing mode).
  - `AuthCodeForm` passes `isSignup ? "signup" : "login"` on send and resend, and maps the reasons to "No account found for this email. Sign up first." and "An account already exists for this email. Log in instead."
- **Open issues:**
  - Account enumeration: an attempt now reveals whether an email is registered at the Send-code step (previously only after a correct code). This is the requested behaviour, but it is a privacy tradeoff worth noting for PRD 4.1.
  - "Existing user logs in" has no e2e path (needs a seeded user); covered by unit tests only.
- **Next piece proposed:** Commit this + prior auth pieces on branch `auth`, or move on to the next auth/onboarding item.

## 2026-12-05 — F1/F12: 5-minute OTP expiry and live UI countdown timer

- **Feature ID:** F1, F12 (Owner-requested tightening: 5-minute code expiry with live `M:SS` countdown timer across login and signup forms)
- **Files changed:** `src/lib/auth/codes.ts`, `src/lib/auth/codes.test.ts`, `src/lib/auth/email.ts`, `src/lib/auth/email.test.ts`, `src/components/auth-code-form.tsx`, `tests/e2e/auth.spec.ts`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): `Test Files 6 passed (6)`, `Tests 34 passed (34)`
  - `pnpm build` (`next build`): `Compiled successfully in 1264ms`, `Finished TypeScript in 5.4s`, static pages `(8/8)`
  - `pnpm test:e2e` (`playwright test`): `44 passed (48.6s)` across `width-360`, `width-768`, `width-1024`, `width-1440`
- **Done when statements covered:**
  - Server-side `SignInCode.expiresAt` set to 5 minutes (`CODE_TTL_SECONDS = 300`), verified in `codes.test.ts`.
  - Sign-in email text and HTML updated to `"5 minutes"`, verified in `email.test.ts`.
  - `AuthCodeForm` displays a live `5:00` → `0:00` countdown timer on both login and signup code screens, resets to `5:00` on resend, shows `"This code has expired. Kindly resend code."` at `0:00`, and disables submit once expired.
- **Open issues:**
  - `docs/Kohorts_PRD_v1.3.md` Section 4.1 Security still reads "10 minutes" (left untouched per AGENTS Boundary 8; update when convenient).
- **Next piece proposed:** Commit the auth hardening + rate limiting + 5-minute countdown changes on branch `auth`, or move on to the dashboard shell.

## 2026-12-05 — F1/F42 Piece B: Server-enforced consent capture on signup

- **Feature ID:** F1, F42 (Group A onboarding & NDPA 2023 consent capture — High Severity fix #4)
- **Files changed:** `src/features/onboarding/schemas.ts`, `src/features/onboarding/schemas.test.ts`, `src/features/onboarding/actions.ts`, `src/components/auth-code-form.tsx`, `tests/e2e/auth.spec.ts`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): `Test Files 6 passed (6)`, `Tests 34 passed (34)` (added `F42 rejects signup when consent is missing or false`)
  - `pnpm build` (`next build`): `Compiled successfully in 1488ms`, `Finished TypeScript in 3.7s`, static pages `(8/8)`
  - `pnpm test:e2e` (`playwright test`): `44 passed (50.3s)` across `width-360`, `width-768`, `width-1024`, `width-1440`
- **Done when statements covered:**
  - `/auth?mode=signup` requires ticking the accessible `"I agree to the Terms and Privacy Policy"` checkbox (no 18+ line) before `"Create account"` enables.
  - `verifyCodeSchema` requires `consentAccepted: z.literal(true)` whenever `mode === "signup"` and rejects missing or `false` consent on the server.
  - `tests/e2e/auth.spec.ts` uses per-test fake emails (`makeFakeEmail()`) so parallel runs never collide on the 5-attempt lockout, and verifies `"Create account"` stays disabled until consent is ticked.
- **Open issues:**
  - All 4 High Severity lapses from the login audit are now closed. Medium Severity items (Admin 2FA, sliding cookie `maxAge` + throttled `touchSession`, 3-device flagging R9, centralized `requireAccess` helper) remain for upcoming pieces.
- **Next piece proposed:** Commit the auth security hardening + rate limiting changes on branch `auth`, or proceed to the dashboard shell / Medium Severity auth items.

## 2026-12-05 — F1/F12 Piece A: OTP hardening (lockout, atomic single-use, email-bound HMAC)

- **Feature ID:** F1, F12 (Group A auth security — High Severity fixes #1, #3, and Medium #6)
- **Files changed:** `src/lib/auth/hash.ts`, `src/lib/auth/hash.test.ts`, `src/lib/auth/codes.ts`, `src/lib/auth/codes.test.ts`, `src/features/onboarding/actions.ts`, `src/components/auth-code-form.tsx`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): `Test Files 6 passed (6)`, `Tests 33 passed (33)` (3 new lockout/replay/email-binding tests added)
  - `pnpm build` (`next build`): `Compiled successfully in 1364ms`, `Finished TypeScript in 5.7s`, static pages `(8/8)`
  - `pnpm test:e2e` (`playwright test`): `44 passed (58.0s)` across `width-360`, `width-768`, `width-1024`, `width-1440`
- **Done when statements covered:**
  - `hashCode` and `codesMatch` bind the HMAC to `${normalizedEmail}:${code}`.
  - `requestCode` refuses to issue a code while `lockedUntil > now` and preserves `attempts` on resend while an unexpired code is active (closes lockout bypass).
  - `verifyCode` atomically increments `attempts` (`{ increment: 1 }`) on wrong codes and atomically consumes valid codes via `deleteMany` checking `count === 1` (closes concurrent replay race).
  - `requestCodeAction` and `AuthCodeForm` surface the locked state without sending mail.
- **Open issues:**
  - Piece B (explicit PRD F42 Terms & Privacy Policy consent checkbox + server-side Zod enforcement on signup) is next.
- **Next piece proposed:** Piece B — Server-enforced PRD F42 consent capture on `/auth?mode=signup`.

## 2026-12-05 — F1/F12: IP and email rate limiting for all auth forms

- **Feature ID:** F1, F12 (Group A auth security; PRD 4.1 Security, PRD 5.1 R14)
- **Files changed:** `prisma/schema.prisma`, `src/lib/auth/rate-limit.ts`, `src/lib/auth/rate-limit-prisma.ts`, `src/lib/auth/rate-limit.test.ts`, `src/features/onboarding/actions.ts`, `src/components/auth-code-form.tsx`, `playwright.config.ts`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm prisma validate`: `The schema at prisma\schema.prisma is valid 🚀`
  - `pnpm prisma format`: `Formatted prisma\schema.prisma in 48ms 🚀`
  - `pnpm prisma generate`: `Generated Prisma Client (v7.10.1)` in `201ms`
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): `Test Files 6 passed (6)`, `Tests 30 passed (30)` (including 6 new `F1 Auth IP rate limiting` tests)
  - `pnpm build` (`next build`): `Compiled successfully in 4.7s`, `Finished TypeScript in 6.8s`, static pages `(8/8)`
  - `pnpm test:e2e` (`playwright test`): `44 passed (54.5s)` across `width-360`, `width-768`, `width-1024`, `width-1440`
- **Done when statements covered:**
  - `RateLimit` table added to `prisma/schema.prisma` storing HMAC-SHA256 `keyHash` (never raw IPs), atomic `count`, and UTC `resetAt`.
  - Send/Resend code (`requestCodeAction`): per-IP `10 / 10 min` and `30 / 24 h`; per-email `1 / 60 s` cooldown and `5 / 15 min`.
  - Verify code (`verifyCodeAction`): per-IP `20 / 15 min`.
  - Sign out (`signOutAction`): per-IP `30 / 15 min`.
  - `AuthCodeForm` displays plain-English wait durations when rate-limited.
- **Open issues:**
  - **Owner action required (AGENTS Boundary 3):** Run `pnpm prisma migrate dev --name add-rate-limit-table` locally and restart `pnpm dev` so the `RateLimit` table is created in PostgreSQL.
- **Next piece proposed:** Piece A of the login security audit (fix lockout bypass in `requestCode`, atomic single-use `verifyCode`, and email-bound code HMAC in `hash.ts`/`codes.ts`).

## 2026-12-01 — F1: Fix sign-in code email send (SMTP port 465)

- **Feature ID:** F1 (Group A onboarding, 6-digit one-time-code email) — bug fix: the sign-in code email stopped sending.
- **Files changed:** `.env.local` (config only — no code): `SMTP_PORT` `587` → `465`, `SMTP_SECURE` `false` → `true`.
- **Diagnosis and results:** `requestCodeAction` sends via `nodemailer` to `smtp.gmail.com`. The network blocks outbound ports 25 and 587 (TCP timeout), but allows 465 (implicit TLS) and 443. Confirmed with direct socket tests and a `nodemailer` `verify()` + real `sendMail()` through port 465/`secure:true`, which Gmail accepted (`250 2.0.0 OK`). Database side is healthy (`User`, `SignInCode`, `Session` tables present; migrations applied), so the email connection was the only break. No build commands run — config-only change.
- **Done when statements covered:** F1 "receives a code within 60 seconds" — verified a real code email sends successfully over the corrected SMTP config.
- **Open issues:**
  - `requestCodeAction` returns `{ ok: false }` on any failure with no log, which hid this error. Left untouched (F1/F12, Group A — needs owner "go").
  - Email provider is still raw Gmail SMTP; PRD 4.2 names Resend. Deferred to production review.
- **Next piece proposed:** Wire `session-store.ts` into the sign-in/logout actions and `/auth` UI (resume after the owner runs any remaining migration, if needed).

## 2026-11-30 — F1/F12: Add `Session` table and session tracking helpers

- **Feature ID:** F1, F12 (Group A onboarding & 30-day session tracking; supports PRD 4.1 Security/Privacy, F11 login history, and PRD 5.1 R9)
- **Files changed:** `prisma/schema.prisma`, `src/lib/auth/session-store.ts`, `src/lib/auth/session-store.test.ts`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm prisma validate`: `The schema at prisma\schema.prisma is valid 🚀`
  - `pnpm prisma format`: `Formatted prisma\schema.prisma in 24ms 🚀`
  - `pnpm prisma generate`: `Generated Prisma Client (v7.10.1)` in `111ms`
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): `4 passed (4)`, `20 passed (20)` (including 3 new `F12 Session tracking` tests)
  - `pnpm build` (`next build`): `Compiled successfully in 598ms`, `Finished TypeScript in 4.4s`, static pages `(8/8)`
- **Done when statements covered:**
  - `Session` model added to `prisma/schema.prisma` (linked to `User` with `onDelete: Cascade`), storing `tokenHash` (never raw tokens), UTC `createdAt`, `lastActiveAt`, `expiresAt`, `revokedAt`, and optional `userAgent`, with indexes on `userId` and `expiresAt`.
  - `src/lib/auth/session-store.ts` provides `hashSessionToken`, `createSessionRecord`, `touchSession`, `revokeSession`, and `isSessionActive` enforcing the 30-day inactivity expiry in UTC.
  - Unit tests in `src/lib/auth/session-store.test.ts` verify token hashing, 30-day expiry, sliding activity updates, and logout revocation.
- **Open issues:**
  - Owner must run the migration locally: `pnpm prisma migrate dev --name add-session-table` (AGENTS Boundary 3).
  - Wiring `createSessionRecord` / `touchSession` / `revokeSession` into the auth server actions (`src/features/onboarding/actions.ts`) is the next step once the migration is applied.
- **Next piece proposed:** Wire `session-store.ts` into the sign-in/logout actions and `/auth` UI (after you run the migration).

## 2026-11-30 — Phase B1: Auth server core (request/verify code + session)

- **Feature ID:** F1 (tutor sign-up), F12 (one-time-code login), F42 (consent capture) — server-side auth logic; the `/auth` UI is not wired to it yet.
- **Files changed:** `src/lib/auth/hash.ts`, `src/lib/auth/session.ts`, `src/lib/auth/cookies.ts`, `src/lib/auth/codes.ts`, `src/features/onboarding/actions.ts`, `src/lib/auth/hash.test.ts`, `src/lib/auth/session.test.ts`, `src/lib/auth/codes.test.ts`, `.env.example`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm test` (`vitest run`): `17 passed`
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!` (ran `pnpm format` first)
  - `pnpm build` (`next build`): `Compiled successfully`, static pages `(8/8)`
- **Done when statements covered:**
  - 6-digit code generated with `crypto.randomInt`; only its HMAC-SHA256 hash is stored (raw code never persisted).
  - `requestCode` upserts one active code per email with a 10-minute `expiresAt`.
  - `verifyCode` enforces no-code, the 15-minute lockout, the 10-minute expiry, and 5-try wrong-code counting; the code and email are checked together.
  - Sign-up creates a `User` (role `TUTOR`) with F42 `consentVersion`/`consentedAt`; login requires an existing user.
  - Session is a signed 30-day `httpOnly` cookie (HMAC-SHA256); tampered, wrong-secret and malformed tokens are rejected.
  - `requestCodeAction` logs the code to the console for local testing (Resend email deferred).
- **Open issues:**
  - `AUTH_SECRET` must be set in `.env.local` (`openssl rand -base64 32`) before the UI is wired and e2e runs.
  - `/auth` UI still shows the mock "expired" error; not yet connected to these actions.
- **Next piece proposed:** Phase B2 — wire the `/auth` UI to `requestCodeAction`/`verifyCodeAction` (client calls the actions, maps reasons to messages, navigates on success), plus e2e coverage.

## 2026-11-30 — Auth data model (User + SignInCode)

- **Feature ID:** F1 (Group A onboarding), F12 (one-time-code login), F42 (consent capture) — schema only; no auth logic yet.
- **Files changed:** `prisma/schema.prisma`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm prisma format`: `Formatted prisma\schema.prisma`
  - `pnpm prisma validate`: `The schema at prisma\schema.prisma is valid 🚀`
  - `pnpm prisma generate`: `Generated Prisma Client (v7.10.1)`
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): passed (`No test files found, exiting with code 0`)
  - `pnpm build` (`next build`): `Compiled successfully`, static pages `(8/8)`
- **Done when statements covered:**
  - Added `Role` enum (`ADMIN`, `TUTOR`, `TA`, `LEARNER`), `User` model (`email` unique, `name`, `phone`, `role`, F42 `consentVersion`/`consentedAt`, timestamps) and `SignInCode` model (`email` unique, `codeHash`, `expiresAt` UTC, `attempts`, `lockedUntil`, timestamps).
  - The raw 6-digit code is never stored — only its hash (`codeHash`); expiry and lockout fields are on the record.
- **Migration command for owner (not run by agent):** `pnpm prisma migrate dev --name add_user_and_sign_in_code`
- **Open issues:**
  - Tables do not exist until the owner runs the migration above.
  - Phase B (auth logic) not started.
- **Next piece proposed:** Phase B — "request code" and "verify code" server actions (hash the code with Node `crypto`, console-log it for now, enforce 10-minute expiry and the 5-try/15-minute lockout), then the 30-day session cookie and wiring the `/auth` UI to the real actions.

## 2026-11-30 — Piece 7: Database connection (Prisma 7 + `/api/health`)

- **Feature ID:** Scaffold — Piece 7 (Database connection; PRD 4.2 PostgreSQL + Prisma, AGENTS 2.1, 2.2, Boundary 3)
- **Files changed:** `prisma/schema.prisma`, `prisma.config.ts`, `src/lib/prisma.ts`, `src/lib/health.ts`, `src/app/api/health/route.ts`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm prisma validate`: `The schema at prisma\schema.prisma is valid 🚀`
  - `pnpm prisma format`: `Formatted prisma\schema.prisma in 16ms 🚀`
  - `pnpm prisma generate`: `Generated Prisma Client (v7.10.1)` in 96ms
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): passed (`No test files found, exiting with code 0`)
  - `pnpm build` (`next build`): `Compiled successfully in 2.7s`, `Finished TypeScript in 4.3s`, dynamic route `ƒ /api/health` built cleanly
- **Done when statements covered:**
  - `prisma/schema.prisma` defines the PostgreSQL datasource and `prisma-client-js` generator with zero models.
  - `prisma.config.ts` loads `.env.local` via `dotenv` for Prisma 7 CLI commands.
  - `src/lib/prisma.ts` creates a singleton `PrismaClient` using `@prisma/adapter-pg` and reuses it on `globalThis` in development.
  - `src/app/api/health/route.ts` returns `{ "database": "ok" }` (200) when reachable and `{ "database": "error" }` (503) when unreachable, never leaking error details or connection strings.
  - No migrate, db push, seed, raw SQL, or `/api/health` call was executed by the agent (AGENTS Boundary 3).
- **Open issues:**
  - Owner to verify `/api/health` locally against PostgreSQL.
  - Piece 7 changes are uncommitted on branch `auth` so the owner can choose which branch to commit them on.
- **Next piece proposed:** Piece 6 (Dashboard shell `/dashboard`) or Piece 8 (Vitest unit tests + Playwright verification + GitHub Actions CI).

## 2026-11-29 — Simplify code screen (remove expired screen, inline error + resend)

- **Feature ID:** F1 (Group A onboarding) — Owner-requested: remove the "code expired" screen; the code screen now has only a "Resend code" link under the submit button, and an inline error ("This code has expired. Kindly resend code.") appears on submit.
- **Files changed:** `src/components/auth-code-form.tsx`, `tests/e2e/auth.spec.ts`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!` (ran `pnpm format` first)
  - `pnpm test` (`vitest run`): passed (`No test files found, exiting with code 0`)
  - `pnpm build` (`next build`): `Compiled successfully`, `/auth` dynamic (ƒ), `/` static (○)
  - `pnpm test:e2e tests/e2e/auth.spec.ts` (`playwright test`): `20 passed` across `width-360`, `width-768`, `width-1024`, `width-1440`
- **Done when statements covered:**
  - The "code expired" screen and the "Code expired?" link are removed.
  - The code screen shows only a "Resend code" link under the submit button.
  - Submitting the code shows an inline error "This code has expired. Kindly resend code." on the code field.
  - Clicking "Resend code" clears the error and the entered code.
- **Open issues:**
  - The submit action always shows the "expired" error for now (UI-only scaffold; no backend validates the code yet).
- **Next piece proposed:** Piece 6 — Dashboard shell (`/dashboard` layout with left sidebar, responsive top bar below 768 px, empty main area, `tests/e2e/dashboard.spec.ts`).

## 2026-11-29 — Single auth page (/auth) with mode query param

- **Feature ID:** F1 (Group A onboarding) — Owner-requested: consolidate `/login` and `/signup` into one `/auth` page that switches login/signup via `?mode=`. "Get Started" from the marketing page lands on signup.
- **Files changed:** `src/app/(auth)/auth/page.tsx` (new), `src/app/(auth)/login/page.tsx` (deleted), `src/app/(auth)/signup/page.tsx` (deleted), `src/components/auth-code-form.tsx`, `src/app/page.tsx`, `src/components/marketing-header.tsx`, `tests/e2e/auth.spec.ts`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm build` (`next build`): `Compiled successfully`; `/auth` is dynamic (ƒ), `/` static (○)
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): passed (`No test files found, exiting with code 0`)
  - `pnpm test:e2e` (`playwright test`): `44 passed` across `width-360`, `width-768`, `width-1024`, `width-1440`
- **Done when statements covered:**
  - One `/auth` page renders login (default) and signup (`?mode=signup`) from the same component.
  - The footer "Log in" / "Sign up" links switch modes via `/auth?mode=login` and `/auth?mode=signup`.
  - Marketing "Get Started" buttons (home hero and header) link to `/auth?mode=signup`.
  - `/login` and `/signup` routes removed; no remaining references to them in `src/`.
  - `generateMetadata` sets the title to "Sign up" or "Log in" per mode.
- **Open issues:**
  - `/auth` sets `export const instant = false` because it reads `searchParams` at the page level; fine for now, could move the read into a `<Suspense>` boundary later.
- **Next piece proposed:** Piece 6 — Dashboard shell (`/dashboard` layout with left sidebar, responsive top bar below 768 px, empty main area, `tests/e2e/dashboard.spec.ts`).

## 2026-11-29 — Auth code flow (email → code → expired)

- **Feature ID:** F1 (Group A onboarding, tutor sign-up) — Owner-requested: split the auth forms into email → code steps, remove the step labels and helper text, and add "code sent" and "code expired" states.
- **Files changed:** `src/components/auth-code-form.tsx`, `src/app/(auth)/auth.module.css`, `tests/e2e/auth.spec.ts`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!` (ran `pnpm format` first)
  - `pnpm test` (`vitest run`): passed (`No test files found, exiting with code 0`)
  - `pnpm build` (`next build`): `Compiled successfully`, static pages `(8/8)` including `/login` and `/signup`
  - `pnpm test:e2e tests/e2e/auth.spec.ts` (`playwright test`): `20 passed` across `width-360`, `width-768`, `width-1024`, `width-1440`
- **Done when statements covered:**
  - Login shows only the email field and a "Send code" button first (no "We will send a 6-digit…" text, no "Step 1: Email" or "Step 2: 6-digit code" labels).
  - Clicking "Send code" (login) or "Create account" (signup) swaps to the code screen showing "We sent a 6-digit code to {email}. It expires in 10 minutes." and a 6-digit input.
  - The code screen has "Resend code" and "Code expired?" links; "Code expired?" shows the "Your code has expired" screen with "Send a new code" and "Use a different email".
  - Playwright passes at all 4 PRD widths with no horizontal scroll and zero axe violations on the email, code and expired states.
- **Open issues:**
  - Forms remain UI-only (no real code is sent yet; "Resend code" is a placeholder button).
- **Next piece proposed:** Piece 6 — Dashboard shell (`/dashboard` layout with left sidebar, responsive top bar below 768 px, empty main area, `tests/e2e/dashboard.spec.ts`).

## 2026-11-29 — Auth form UI refinements (placeholders, focus, signup consent text)

- **Feature ID:** F1 (Group A onboarding), F42 (consent capture) — Owner-requested UI polish on the auth screens: remove input placeholders, set a 20 px gap between the footer and the submit button, use a stroke-only focus state on inputs, and replace the signup consent checkbox with implied-consent text.
- **Files changed:** `src/components/auth-code-form.tsx`, `src/components/primitives.module.css`, `src/app/(auth)/auth.module.css`, `tests/e2e/auth.spec.ts`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): passed (`No test files found, exiting with code 0`)
  - `pnpm build` (`next build`): `Compiled successfully`, static pages `(8/8)` including `/login` and `/signup`
  - `pnpm test:e2e tests/e2e/auth.spec.ts` (`playwright test`): `12 passed`
- **Done when statements covered:**
  - Email and 6-digit code inputs render with no placeholder text.
  - Footer sits 20 px below the submit button (login); the signup footer sits 16 px below the terms notice.
  - Inputs show a 2 px black border (stroke) on focus and no outline.
  - Signup form no longer shows the consent checkbox; it shows "By clicking on Create Account, you agree to our Terms and Conditions." 8 px below the Create Account button.
- **Open issues:**
  - PRD F42 still describes an explicit tick-box ("Sign-up cannot complete without the box ticked"); owner confirmed the implied-consent text is intended, so F42's "Done when" may need a later PRD update.
- **Next piece proposed:** Piece 6 — Dashboard shell (`/dashboard` layout with left sidebar, responsive top bar below 768 px, empty main area, `tests/e2e/dashboard.spec.ts`).

## 2026-11-29 — Piece 5: Auth pages (screens only, no sign-in logic)

- **Feature ID:** Scaffold — Piece 5 (Auth screens `/login` and `/signup`; PRD F1, F12, F42, PRD 3.4 Screens 6 & 16, PRD 4.1 Accessibility & Responsiveness)
- **Files changed:** `src/app/(auth)/auth.module.css`, `src/app/(auth)/layout.tsx`, `src/components/auth-code-form.tsx`, `src/app/(auth)/login/page.tsx`, `src/app/(auth)/signup/page.tsx`, `tests/e2e/auth.spec.ts`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): passed (`No test files found, exiting with code 0`)
  - `pnpm build` (`next build`): `Compiled successfully in 3.1s`, `Finished TypeScript in 13.2s`, static pages `(8/8)` including `/login` and `/signup`
  - `pnpm test:e2e` (`playwright test`): `36 passed (1.5m)` across `width-360`, `width-768`, `width-1024`, `width-1440`
- **Done when statements covered:**
  - `/login` and `/signup` render in a plain centred `(auth)` layout with the `"Kohorts"` text logo linking to `/` and no marketing header.
  - Both pages show an email step and a 6-digit one-time code step (PRD F1, F12) with visible labels, buttons, and links between `/login` and `/signup`.
  - `/signup` shows the tutor consent checkbox from PRD F42 (`"I agree to the Terms and Privacy Policy"`, with no 18+ line).
  - `/forgot-password` and `/reset-password` were left out per owner's Piece 0 decision.
  - Submitting does nothing yet (screens only; no sign-in logic).
  - Playwright passed across all 4 PRD widths with no horizontal scroll, keyboard reach, labelled inputs, `/login` ↔ `/signup` navigation, and zero axe violations.
- **Open issues:**
  - Auth forms are UI-only; submitting does not send codes or sign users in yet.
  - `/forgot-password` and `/reset-password` remain deferred until owner decides.
- **Next piece proposed:** Piece 6 — Dashboard shell (`/dashboard` layout with left sidebar holding `"Kohorts"` logo, `"Dashboard"` link, and `"Log out"` button linking to `/login`; responsive top bar + keyboard-accessible menu below 768 px; empty main area with `"Dashboard"` title + `tests/e2e/dashboard.spec.ts`).

## 2026-11-29 — Piece 5o: Simplify signup form (remove code step and step labels)

- **Feature ID:** F1 (Group A onboarding) — Owner-requested: remove the "Step 2" 6-digit code step from the signup form, and remove the "Step 1: Email" legend and the "We will send a 6-digit sign-in code to your email." helper text. Login form unchanged.
- **Files changed:** `src/components/auth-code-form.tsx`, `tests/e2e/auth.spec.ts`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!` (ran `pnpm format` first)
  - `pnpm test` (`vitest run`): passed (`No test files found, exiting with code 0`)
  - `pnpm build` (`next build`): `Compiled successfully in 3.2s`, static pages `(8/8)`
  - `pnpm test:e2e` (`playwright test`): `36 passed (1.3m)` across `width-360`, `width-768`, `width-1024`, `width-1440`
- **Done when statements covered:**
  - Signup form now renders only a single email step: heading, "Email address" field, consent checkbox, and a "Create account" submit button.
  - Removed from signup: the "Step 2: 6-digit code" fieldset (code input + button), the "Step 1: Email" legend, and the "We will send a 6-digit sign-in code to your email." subtext.
  - Login form keeps the two-step email + 6-digit code flow with its legends and subtext.
  - e2e: `auth.spec.ts` split into explicit login and signup tests asserting the signup form has no code input, no "Step 1: Email", and no "6-digit sign-in code" text; login keeps both steps.
- **Open issues:** None.
- **Next piece proposed:** Wire up real sign-in (6-digit code via Auth.js email provider) or continue the marketing/onboarding scaffolding, whenever you reply "go".

## 2026-11-29 — Piece 5n: Subtle hairline footer top border

- **Feature ID:** Scaffold — Piece 5n (Owner-requested: footer top border stays a hairline and becomes a subtle, almost-white gray)
- **Files changed:** `src/design-system/token.css`, `src/components/marketing-footer.module.css`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): passed (`No test files found, exiting with code 0`)
  - `pnpm build` (`next build`): `Compiled successfully in 1353ms`, static pages `(6/6)`
  - `pnpm test:e2e` (`playwright test`): `24 passed (57.1s)` across `width-360`, `width-768`, `width-1024`, `width-1440`
- **Done when statements covered:**
  - Added `--color-border-subtle` token (`color-mix` of the one grey at 8% into white, ≈ #EDEDED) in `token.css`.
  - Footer top border uses `var(--color-border-subtle)` while keeping the `var(--border-width-thin)` hairline width.
- **Open issues:** None.
- **Next piece proposed:** Auth pages (`/login`, `/signup`) whenever you reply "go".

## 2026-11-29 — Piece 5m: Footer policy links as in-place views (revert separate pages)

- **Feature ID:** Scaffold — Piece 5m (Owner-requested: the footer links must not be pages — render Privacy/Terms/Refund as in-place views on the homepage, switched the same way as the header nav, and conditionally hide the active view's link)
- **Files changed:** `src/components/marketing/nav.ts`, `src/components/marketing/views.tsx`, `src/components/marketing-footer.tsx`, `src/components/marketing-footer.module.css`, `src/app/page.tsx`, `tests/e2e/marketing.spec.ts`, `docs/progress-log.md`; deleted `src/app/privacy/`, `src/app/terms/`, `src/app/refund-policy/`, `src/components/policy-page.tsx`, `src/components/policy-page.module.css`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors) — after `pnpm build` regenerated `.next/types` (stale `validator.ts` still referenced the deleted routes)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!` (ran `pnpm format` first)
  - `pnpm test` (`vitest run`): passed (`No test files found, exiting with code 0`)
  - `pnpm build` (`next build`): `Compiled successfully in 3.9s`, static pages `(6/6)` (policy routes gone)
  - `pnpm test:e2e` (`playwright test`): `24 passed (1.0m)` across `width-360`, `width-768`, `width-1024`, `width-1440`
- **Done when statements covered:**
  - `MarketingViewId` extended with `privacy`, `terms`, `refund`; titles added; `MARKETING_FOOTER_ITEMS` list added alongside `MARKETING_NAV_ITEMS`.
  - `PrivacyView`, `TermsView`, `RefundView` added to `views.tsx` reusing the existing section/stack/heading/card styles.
  - `MarketingFooter` now takes `activeView` + `onNavigate` and renders the links as buttons that switch views in place (same mechanism as the header nav), conditionally hiding the currently-active view's link.
  - Removed the separate policy routes and the back-to-home chevron (header logo already returns home).
  - e2e test asserts footer links switch policy views in place without a URL change, hide the active link, keep the others visible, with no horizontal scroll and zero axe violations at all 4 PRD widths.
- **Open issues:** None.
- **Next piece proposed:** Auth pages (`/login`, `/signup`) whenever you reply "go".

## 2026-11-29 — Piece 5l: Policy pages, right-aligned conditional footer, back-to-home chevron

- **Feature ID:** Scaffold — Piece 5l (Owner-requested: build `/privacy`, `/terms`, `/refund-policy`; right-align footer links; render footer links conditionally so each hides on its own page; back-to-home is a left chevron in a black rounded box)
- **Files changed:** `src/components/marketing-footer.tsx`, `src/components/marketing-footer.module.css`, `src/components/policy-page.tsx` (new), `src/components/policy-page.module.css` (new), `src/app/privacy/page.tsx` (new), `src/app/terms/page.tsx` (new), `src/app/refund-policy/page.tsx` (new), `tests/e2e/marketing.spec.ts`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!` (ran `pnpm format` first to fix the test file)
  - `pnpm test` (`vitest run`): passed (`No test files found, exiting with code 0`)
  - `pnpm build` (`next build`): `Compiled successfully in 3.7s`, `Finished TypeScript in 9.1s`, static pages `(9/9)` including `/privacy`, `/terms`, `/refund-policy`
  - `pnpm test:e2e` (`playwright test`): `36 passed (52.3s)` across `width-360`, `width-768`, `width-1024`, `width-1440`
- **Done when statements covered:**
  - Three policy pages render PRD-backed policy text with correct `metadata` titles (`Privacy Policy | Kohorts`, etc.).
  - Back-to-home control is a left-facing chevron in a black rounded box (`Link aria-label="Back to home"`, `href="/"`), inverting to white fill with black chevron on hover.
  - Footer links are right-aligned (`justify-content: flex-end`).
  - Footer links render conditionally via `usePathname()`: each link is hidden while on its own page.
  - e2e tests assert each policy page's heading, back-to-home chevron, hidden own-link and visible sibling links, no horizontal scroll and zero axe violations at all 4 PRD widths.
- **Open issues:** `llms.txt` still describes the site as a single root page and does not list the policy pages. Policy copy is concise and PRD-derived; owner may want to expand or finalise wording.
- **Next piece proposed:** Auth pages (`/login`, `/signup`) or finalising the policy copy, whenever you reply "go".

## 2026-11-29 — Piece 5k: Marketing footer with policy links

- **Feature ID:** Scaffold — Piece 5k (Owner-requested: simple functional footer with links to Privacy Policy, Terms of Service and Refund Policy, using a mild hover effect distinct from the nav links)
- **Files changed:** `src/components/marketing-footer.tsx` (new), `src/components/marketing-footer.module.css` (new), `src/app/page.tsx`, `tests/e2e/marketing.spec.ts`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): passed (`No test files found, exiting with code 0`)
  - `pnpm build` (`next build`): `Compiled successfully in 3.1s`, `Finished TypeScript in 13.6s`, static pages `(6/6)`
  - `pnpm test:e2e` (`playwright test`): `24 passed (40.5s)` across `width-360`, `width-768`, `width-1024`, `width-1440`
- **Done when statements covered:**
  - Homepage renders a `<footer role="contentinfo">` with three links: Privacy Policy, Terms of Service, Refund Policy.
  - Footer link hover is a mild colour shift (`--color-text-muted` → `--color-text`) with no background pill, distinct from the nav-link `--color-nav-hover-bg` hover.
  - Added an e2e test asserting the three links (names + `href`s), no horizontal scroll and zero axe violations; passes at all 4 PRD widths.
- **Open issues:** Footer links point to `/privacy`, `/terms` and `/refund-policy`, which do not exist yet and will 404 until those pages are built.
- **Next piece proposed:** Build the three policy pages (`/privacy`, `/terms`, `/refund-policy`), or continue with the auth pages, whenever you reply "go".

## 2026-11-29 — Piece 5j: Shorten hero display text and set 16px copy gap

- **Feature ID:** Scaffold — Piece 5j (Owner-requested hero polish: shorten display text to "Run paid cohorts." and set 16px gap between display text and description)
- **Files changed:** `src/app/page.tsx`, `src/app/page.module.css`, `tests/e2e/marketing.spec.ts`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): passed (`No test files found, exiting with code 0`)
  - `pnpm build` (`next build`): `Compiled successfully in 1407ms`, `Finished TypeScript in 8.6s`, static pages `(6/6)`
  - `pnpm test:e2e` (`playwright test`): `20 passed (35.9s)` across `width-360`, `width-768`, `width-1024`, `width-1440`
- **Done when statements covered:**
  - Hero display headline shortened to `"Run paid cohorts."` (3 words, from PRD 1.1).
  - Gap between display text and description set to `16 px` (`var(--space-4)`) via `.heroCopy`, keeping `24 px` (`var(--space-6)`) above the CTA button.
  - Updated `document.head` observer in `HomePage` so streaming `<title>` insertions never overwrite the active view title.
  - All 5 checks and 20 Playwright tests pass across all 4 PRD widths.
- **Open issues:** None.
- **Next piece proposed:** Auth pages (`/login` and `/signup` screens only, no sign-in logic) whenever you reply "go".

## 2026-11-29 — Piece 5i: Summarize hero headline and description

- **Feature ID:** Scaffold — Piece 5i (Owner-requested copy edit: shorten hero display headline and supporting description while staying strictly true to PRD 1.1)
- **Files changed:** `src/app/page.tsx`, `tests/e2e/marketing.spec.ts`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): passed (`No test files found, exiting with code 0`)
  - `pnpm build` (`next build`): `Compiled successfully in 2.6s`, `Finished TypeScript in 11.1s`, static pages `(6/6)`
  - `pnpm test:e2e` (`playwright test`): `20 passed (34.1s)` across `width-360`, `width-768`, `width-1024`, `width-1440`
- **Done when statements covered:**
  - Hero headline shortened to `"Sell, run and certify paid cohorts."` (PRD 1.1 Description).
  - Hero description shortened to `"Track learner progress weekly and issue verified certificates automatically."` (PRD 1.1 Core bet).
  - Also fixed a Next.js 16 streaming-metadata race in `HomePage` so switching nav views keeps `document.title` synchronized reliably.
  - All 5 checks and 20 Playwright tests pass across all 4 PRD widths.
- **Open issues:** None.
- **Next piece proposed:** Auth pages (`/login` and `/signup` screens only, no sign-in logic) whenever you reply "go".

## 2026-11-29 — Piece 5h: CTA hover invert, borderless header, and DM Sans typography

- **Feature ID:** Scaffold — Piece 5h (Owner-requested interaction & typography update: primary CTA white fill with black text on hover, remove header bottom border, switch entire app to DM Sans with -0.35px letter spacing)
- **Files changed:** `src/app/layout.tsx`, `src/app/globals.css`, `src/design-system/token.css`, `src/components/primitives.module.css`, `src/components/marketing-header.module.css`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): passed (`No test files found, exiting with code 0`)
  - `pnpm build` (`next build`): `Compiled successfully in 2.3s`, `Finished TypeScript in 7.1s`, static pages `(6/6)`
  - `pnpm test:e2e` (`playwright test`): `20 passed (49.7s)` across `width-360`, `width-768`, `width-1024`, `width-1440`
- **Done when statements covered:**
  - Primary CTA buttons invert to a white fill with black text and black border on hover (`@media (hover: hover)`).
  - Header bottom border removed.
  - Entire app uses `DM Sans` via `next/font/google` (self-hosted at build time) with `-0.35px` letter spacing defined in `token.css` and applied globally in `globals.css`.
  - All 5 checks and 20 Playwright tests pass across all 4 PRD widths.
- **Open issues:** None.
- **Next piece proposed:** Auth pages (`/login` and `/signup` screens only, no sign-in logic) whenever you reply "go".

## 2026-11-29 — Piece 5g: Collapse header buttons into "Get Started"

- **Feature ID:** Scaffold — Piece 5g (Owner-requested header change: collapse Log in and Sign up buttons into a single "Get Started" button)
- **Files changed:** `src/components/marketing-header.tsx`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): passed (`No test files found, exiting with code 0`)
  - `pnpm build` (`next build`): `Compiled successfully in 1818ms`, `Finished TypeScript in 10.6s`, static pages `(6/6)`
  - `pnpm test:e2e` (`playwright test`): `20 passed (49.2s)` across `width-360`, `width-768`, `width-1024`, `width-1440`
- **Done when statements covered:**
  - Header action area now renders a single primary black `"Get Started"` button linking to `/signup`.
  - All 5 checks and 20 Playwright tests pass across all 4 PRD widths.
- **Open issues:** None.
- **Next piece proposed:** Auth pages (`/login` and `/signup` screens only, no sign-in logic) whenever you reply "go".

## 2026-11-29 — Piece 5f: Nav link hover and active pill interactions

- **Feature ID:** Scaffold — Piece 5f (Owner-requested interaction design: subtle grey rounded hover box and black rounded active box with white text on nav links only)
- **Files changed:** `src/design-system/token.css`, `src/components/marketing-header.module.css`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): passed (`No test files found, exiting with code 0`)
  - `pnpm build` (`next build`): `Compiled successfully in 3.1s`, `Finished TypeScript in 10.8s`, static pages `(6/6)`
  - `pnpm test:e2e` (`playwright test`): `20 passed (57.5s)` across `width-360`, `width-768`, `width-1024`, `width-1440`
- **Done when statements covered:**
  - Hovering over a nav link shows a subtle grey rounded box derived from existing palette tokens (`color-mix(in srgb, var(--color-grey) 12%, var(--color-white))`) with zero new hex colours.
  - Active nav link shows a black rounded box with white text (and stays black on hover).
  - Applied strictly to `.navLink` / `.navLinkActive` in `marketing-header.module.css`, leaving buttons and logo untouched.
  - All 20 Playwright tests pass across all 4 widths with zero axe violations.
- **Open issues:** None.
- **Next piece proposed:** Auth pages (`/login` and `/signup` screens only, no sign-in logic) whenever you reply "go".

## 2026-11-29 — Piece 5e: Centered nav links, 200px desktop margins (1200px max-width), and auto-height header

- **Feature ID:** Scaffold — Piece 5e (Owner-requested layout refinement: centered nav links, 200px side margins with 1200px max-width, header height auto with 12px vertical padding)
- **Files changed:** `src/design-system/token.css`, `src/components/primitives.module.css`, `src/components/marketing-header.module.css`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): passed (`No test files found, exiting with code 0`)
  - `pnpm build` (`next build`): `Compiled successfully in 1288ms`, `Finished TypeScript in 9.7s`, static pages `(6/6)`
  - `pnpm test:e2e` (`playwright test`): `20 passed (31.6s)` across `width-360`, `width-768`, `width-1024`, `width-1440`
- **Done when statements covered:**
  - Nav links sit centered in the middle of the header on `768 px`+ screens.
  - `PageContainer` keeps a `1200 px` (`75rem`) max-width while applying `200 px` (`12.5rem`) side margins on desktop (`1024 px`+), preserving mobile (`16 px`) and tablet (`24 px`) gutters so zero horizontal scroll occurs at any PRD width.
  - Header uses `height: auto` with `12 px` (`var(--space-3)`) top and bottom padding.
  - All new spacing/layout values live in `src/design-system/token.css`.
- **Open issues:** None.
- **Next piece proposed:** Ready for Piece 5 (Auth pages `/login` and `/signup`) whenever you say "go".

## 2026-11-29 — Piece 5d: Center the nav links in the header

- **Feature ID:** Scaffold — Piece 5d (Owner-requested: move the nav links to the middle of the header)
- **Files changed:** `src/components/marketing-header.tsx`, `src/components/marketing-header.module.css`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): passed (`No test files found, exiting with code 0`)
  - `pnpm build` (`next build`): `Compiled successfully in 2.3s`, `Finished TypeScript in 7.8s`, static pages `(6/6)`
  - `pnpm test:e2e` (`playwright test`): `20 passed (32.3s)` across all 4 widths
- **Done when statements covered:**
  - Desktop header is now a 3-column grid (`1fr auto 1fr`): logo left, nav links centered, "Log in"/"Sign up" right.
  - Mobile menu behavior unchanged (nav links + actions collapse behind the "Menu" button).
  - Zero axe violations at all 4 widths (the `display: contents` desktop layout stays accessible).
- **Open issues:**
  - Centering is a visual change; verified by the e2e/axe suite, with a manual visual check remaining on the owner's side.
- **Next piece proposed:** Piece 6 — Auth pages (`/login` and `/signup` screens only).

## 2026-11-25 — Piece 5c: Single-page marketing with conditional nav views

- **Feature ID:** Scaffold — Piece 5c (Owner-requested: keep only the home page and render Pricing/Testimonials/About/FAQ as conditional views; URL always stays at `/`)
- **Files added:** `src/components/marketing/nav.ts`, `src/components/marketing/views.tsx`, `src/components/marketing/views.module.css`
- **Files changed:** `src/app/page.tsx`, `src/app/page.module.css`, `src/components/marketing-header.tsx`, `src/components/marketing-header.module.css`, `src/app/llms.txt/route.ts`, `tests/e2e/marketing.spec.ts`, `docs/progress-log.md`
- **Files deleted:** `src/app/(marketing)/about/page.tsx`, `src/app/(marketing)/faq/page.tsx`, `src/app/(marketing)/pricing/page.tsx`, `src/app/(marketing)/testimonials/page.tsx`, `src/app/(marketing)/layout.tsx`, `src/app/(marketing)/marketing.module.css` (the whole `(marketing)` route group — flagged per AGENTS Boundary 2)
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors) — required a rebuild first to clear stale `.next/types` from the deleted routes
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): passed (`No test files found, exiting with code 0`)
  - `pnpm build` (`next build`): `Compiled successfully in 2.1s`, `Finished TypeScript in 6.2s`, static pages `(6/6)` — the only page route is `/`
  - `pnpm test:e2e` (`playwright test`): `20 passed (24.6s)` across `width-360`, `width-768`, `width-1024`, `width-1440`
- **Done when statements covered:**
  - Only the home page exists as a route; Pricing/Testimonials/About/FAQ render as conditional views inside `/`.
  - Nav items are now accessible buttons (active one marked `aria-current`); the logo returns to the home view; "Log in"/"Sign up" remain links.
  - The URL never changes: Playwright asserts `toHaveURL(/\/$/)` after every nav click.
  - The browser-tab title updates per active view (client-side `document.title`), preserving the dynamic-title requirement.
  - llms.txt rewritten to describe the single page and its sections.
- **Open issues:**
  - SEO trade-off (owner's explicit choice): the marketing sections are no longer individually crawlable URLs, so per-section titles/OG/links only exist in the client; only the root is indexed.
  - The layout `title.template` (`%s | Kohorts`) is now unused by marketing but remains available for future app pages (login, signup, dashboard).
- **Next piece proposed:** Piece 6 — Auth pages (`/login` and `/signup` screens only).

## 2026-11-25 — Piece 5b: Per-page dynamic titles (follow-up to Piece 5)

- **Feature ID:** Scaffold — Piece 5b (Owner-requested: make the `<head>` title change per page)
- **Files changed:** `src/app/(marketing)/pricing/page.tsx`, `src/app/(marketing)/testimonials/page.tsx`, `src/app/(marketing)/about/page.tsx`, `src/app/(marketing)/faq/page.tsx`, `tests/e2e/marketing.spec.ts`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): passed (`No test files found, exiting with code 0`)
  - `pnpm build` (`next build`): `Compiled successfully in 857ms`, `Finished TypeScript in 7.7s`, static pages `(10/10)`
  - `pnpm test:e2e` (`playwright test`): `32 passed (46.8s)` across all 4 widths
- **Done when statements covered:**
  - Each marketing page now exports its own `title`, which the root `%s | Kohorts` template turns into a unique title: `/` → `Kohorts — Sell, run and certify paid cohorts in one place`, `/pricing` → `Pricing | Kohorts`, `/testimonials` → `Testimonials | Kohorts`, `/about` → `About | Kohorts`, `/faq` → `FAQ | Kohorts`.
  - Playwright now asserts `toHaveTitle` per route inside the existing marketing loop (so the dynamic title is verified at all 4 widths).
- **Open issues:**
  - Future app pages must still add their own `title` export to get a distinct title; the template is the mechanism, not automatic per-page copy.
- **Next piece proposed:** Piece 6 — Auth pages (`/login` and `/signup` screens only).

## 2026-11-25 — Piece 5: SEO and head metadata (scaffold)

- **Feature ID:** Scaffold — Piece 5 (Owner-requested SEO/head work; OpenGraph traces to PRD F5 "Pasting the link into WhatsApp shows a preview card")
- **Files changed:** `src/app/layout.tsx`, `src/app/icon.svg` (new), `src/app/opengraph-image.tsx` (new), `src/app/llms.txt/route.ts` (new), `.env.example`, `tests/e2e/marketing.spec.ts`, `docs/progress-log.md`
- **Files removed:** `src/app/favicon.ico` (the default Next.js icon, replaced by the brand mark — flagged per AGENTS Boundary 2)
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): passed (`No test files found, exiting with code 0`)
  - `pnpm build` (`next build`): `Compiled successfully in 5.5s`, `Finished TypeScript in 11.4s`, static pages `(10/10)` including `/icon.svg`, `/opengraph-image`, `/llms.txt`
  - `pnpm test:e2e` (`playwright test`): `32 passed (54.1s)` across `width-360`, `width-768`, `width-1024`, `width-1440`
- **Done when statements covered:**
  - Dynamic title via `title: { default, template: "%s | Kohorts" }` — homepage renders `Kohorts — Sell, run and certify paid cohorts in one place`, and child pages will pick up the `%s | Kohorts` suffix.
  - SEO: `description`, `keywords`, `canonical`, `robots` (index/follow), and `metadataBase` driven by `NEXT_PUBLIC_SITE_URL` (defaults to `http://localhost:3000`).
  - llms.txt: `/llms.txt` serves an LLM-readable Markdown file (H1 title, blockquote summary, `## Pages` links), per llmstxt.org.
  - OpenGraph: `og:title`, `og:description`, `og:site_name`, `og:type`, `og:image` (generated 1200×630 card from `opengraph-image.tsx`) plus a `twitter:card` of `summary_large_image`.
  - Favicon: on-brand black-on-white `K` mark served at `/icon.svg` (replaces the default Next.js icon).
  - Playwright asserts the `<title>`, favicon link, `og:*`/`twitter:card` tags, and `/llms.txt` response at all 4 PRD widths.
- **Open issues:**
  - Public domain is unconfirmed (PRD assumption A13). The owner must set `NEXT_PUBLIC_SITE_URL` in Vercel (and `.env.local`) once `kohorts.app` is purchased; until then canonical/OG/llms.txt URLs fall back to localhost.
  - The favicon and OG card use a generated placeholder `K` mark; swap `src/app/icon.svg` and `src/app/opengraph-image.tsx` when the real brand-guide logo (PRD 4.3, currently `[add link]`) is available.
  - Marketing pages do not yet export their own `title`, so the `%s | Kohorts` template is in place but unused until those pages are built out.
- **Next piece proposed:** Piece 6 — Auth pages (`/login` and `/signup` screens only, as previously planned).

## 2026-11-24 — Piece 4: Marketing pages (scaffold)

- **Feature ID:** Scaffold — Piece 4 (Owner-approved marketing pages `/pricing`, `/testimonials`, `/about`, `/faq`; PRD 1.1, 1.2, 2.1, 3.1, 4.1, 4.2, 5.3 D1/D5, F8, F9, F19, F20, F30, F31, F42, F44, F45)
- **Files changed:** `src/app/(marketing)/marketing.module.css`, `src/app/(marketing)/pricing/page.tsx`, `src/app/(marketing)/testimonials/page.tsx`, `src/app/(marketing)/about/page.tsx`, `src/app/(marketing)/faq/page.tsx`, `tests/e2e/marketing.spec.ts`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): passed (`No test files found, exiting with code 0`)
  - `pnpm build` (`next build`): `Compiled successfully in 4.8s`, `Finished TypeScript in 11.6s`, static pages `(8/8)`
  - `pnpm test:e2e` (`playwright test`): `24 passed (1.1m)` across `width-360`, `width-768`, `width-1024`, `width-1440`
- **Done when statements covered:**
  - `/pricing` shows the 6.5% platform fee + separate VAT line (PRD 5.3 D1) and notes Flutterwave processing fees apply, with no other prices.
  - `/testimonials` shows 3 placeholder cards marked `"Placeholder: real tutor quote goes here"` with no invented names, quotes, photos, or results.
  - `/about` summarizes the problem and core bet strictly from PRD 1.1 and 1.2.
  - `/faq` renders an accessible native `<details>`/`<summary>` accordion with 6 PRD-backed questions (citations: Fee — PRD 5.3 D1, F9, F45; Payments — PRD F8, F9, 4.2; Recordings — PRD F19, F20, 3.1; Certificates — PRD F30, F31; Refunds — PRD F42, F44, 5.3 D5; Who it is for — PRD 2.1).
  - Playwright verifies all 5 marketing routes at all 4 widths (no horizontal scroll, keyboard navigation, zero axe violations).
- **Open issues:**
  - Header `"Log in"` and `"Sign up"` buttons will link to real screens in Piece 5.
  - `debug.log` from Chromium still sits in the repo root awaiting owner approval to delete (AGENTS Boundary 2).
- **Next piece proposed:** Piece 5 — Auth pages (`/login` and `/signup` screens only, email + 6-digit code steps, tutor consent checkbox on `/signup`, plain centred layout with `"Kohorts"` logo and no marketing header, plus `tests/e2e/auth.spec.ts`).

## 2026-11-24 — Piece 3: Marketing layout and homepage (scaffold)

- **Feature ID:** Scaffold — Piece 3 (Marketing header, layout, homepage hero; PRD 1.1, PRD 3.4 Screen 1, PRD 4.1 Accessibility & Responsiveness)
- **Files changed:** `src/components/marketing-header.tsx`, `src/components/marketing-header.module.css`, `src/app/page.tsx`, `src/app/page.module.css`, `src/app/(marketing)/layout.tsx`, `playwright.config.ts`, `tests/e2e/marketing.spec.ts`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): passed (`No test files found, exiting with code 0`)
  - `pnpm build` (`next build`): `Compiled successfully in 2.8s`, `Finished TypeScript in 8.0s`, static pages `(4/4)`
  - `pnpm test:e2e` (`playwright test`): `4 passed (11.5s)` across `width-360`, `width-768`, `width-1024`, `width-1440`
- **Done when statements covered:**
  - Shared `MarketingHeader` displays `"Kohorts"` text logo (`/`), links to `/pricing`, `/testimonials`, `/about`, `/faq`, and `"Log in"` (outlined) + `"Sign up"` (black) buttons.
  - Below `768 px`, links and buttons sit behind a keyboard-accessible `"Menu"` / `"Close"` button with `aria-expanded`, `aria-controls`, and `Escape` close support.
  - Homepage `/` shows only the header and a full-viewport (`100vh`/`100svh`) hero section using PRD 1.1 Description and Core bet copy, plus a black `"Sign up"` CTA.
  - Starter `src/app/page.module.css` replaced so zero raw colour values exist outside `src/design-system/token.css`.
  - Playwright verifies no horizontal scroll, keyboard reach, and zero axe violations at all 4 PRD widths.
- **Open issues:**
  - Links in the header (`/pricing`, `/testimonials`, `/about`, `/faq`, `/login`, `/signup`) will resolve to real pages in Pieces 4 and 5.
- **Next piece proposed:** Piece 4 — Marketing pages (`/pricing`, `/testimonials`, `/about`, `/faq` inside `src/app/(marketing)/`, plus updating `tests/e2e/marketing.spec.ts`).

## 2026-11-24 — Piece 2b: Shared UI components (scaffold)

- **Feature ID:** Scaffold — Piece 2b (Design base: 3 shared components; PRD 4.1 Accessibility & Responsiveness)
- **Files changed:** `src/components/primitives.module.css`, `src/components/button.tsx`, `src/components/text-input.tsx`, `src/components/page-container.tsx`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): passed (`No test files found, exiting with code 0`)
  - `pnpm build` (`next build`): `Compiled successfully in 672ms`, `Finished TypeScript in 6.0s`, static pages `(4/4)`
- **Done when statements covered:**
  - `Button` supports primary (black) and secondary (outlined) variants, optional `href` (Next.js `Link`), and minimum 44 px tap target.
  - `TextInput` renders a visible `<label>` linked via `htmlFor`, text error message with `aria-describedby`/`aria-invalid`, and minimum 44 px height.
  - `PageContainer` provides mobile-first (`360 px`) padding and wider (`768 px+`) layout rules.
  - All styles in `primitives.module.css` use only CSS variables from `src/design-system/token.css` (zero raw colour, font, spacing, or radius values).
- **Open issues:**
  - Default `src/app/page.module.css` from `create-next-app` still exists until Piece 3 replaces the homepage.
  - Playwright Chromium browser binaries will need to be downloaded before Piece 3 runs `pnpm test:e2e`.
- **Next piece proposed:** Piece 3 — Marketing layout and homepage (shared marketing header with responsive mobile menu, marketing route group layout, and full-viewport hero homepage `/` using PRD 1.1 copy + Playwright e2e test).

## 2026-11-24 — Piece 2a: Design tokens and global stylesheet (scaffold)

- **Feature ID:** Scaffold — Piece 2a (Design base split into 2a tokens + 2b components to respect the 5-file limit in AGENTS 5.2)
- **Files changed:** `src/design-system/token.css`, `src/app/globals.css`, `src/app/layout.tsx`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): passed (`No test files found, exiting with code 0`)
  - `pnpm build` (`next build`): `Compiled successfully in 1355ms`, `Finished TypeScript in 10.3s`, static pages `(4/4)`
- **Done when statements covered:**
  - `src/design-system/token.css` holds all colour (`#000000`, `#ffffff`, `#595959`), system font stack, spacing, border, radius, and tap-target (`44px`) CSS variables.
  - `src/app/globals.css` uses only CSS variables from `token.css` (zero raw colour, font, or spacing values) and provides a visible keyboard focus ring.
  - `src/app/layout.tsx` loads `token.css` globally with no web fonts.
- **Open issues:**
  - Default `src/app/page.module.css` from `create-next-app` still exists until Piece 3 replaces the homepage.
- **Next piece proposed:** Piece 2b — Shared UI components (`src/components/primitives.module.css`, `src/components/button.tsx`, `src/components/text-input.tsx`, `src/components/page-container.tsx`) using only tokens from `token.css`, mobile-first from 360 px.

## 2026-11-24 — Piece 1: Project setup (scaffold)

- **Feature ID:** Scaffold — Piece 1 (Project setup; AGENTS 2.1, 2.2, 2.3)
- **Files changed:** `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `.gitignore`, `.env.example`, `.prettierrc`, `.prettierignore`, `vitest.config.ts`, `playwright.config.ts`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`, `src/app/page.module.css`, `public/*`, `README.md`, `docs/progress-log.md`
- **Commands and results:**
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint .`): passed (0 errors, 0 warnings)
  - `pnpm format:check` (`prettier --check .`): `All matched files use Prettier code style!`
  - `pnpm test` (`vitest run`): passed (`No test files found, exiting with code 0`)
  - `pnpm build` (`next build`): `Compiled successfully in 6.5s`, `Finished TypeScript in 7.7s`, static pages `(4/4)`
- **Done when statements covered:**
  - Next.js App Router + TypeScript strict mode + `src/` + ESLint + pnpm (no Tailwind) created.
  - Prettier, Vitest, Playwright, `@axe-core/playwright`, and Prisma 7 (`prisma`, `@prisma/client`, `@prisma/adapter-pg`, `pg`, `@types/pg`, `dotenv`) installed and pinned to exact versions.
  - All AGENTS 2.2 scripts added to `package.json`.
  - `.env.example` created with `DATABASE_URL=` (empty) and `.env.local` ignored via `.gitignore` (with `!.env.example`).
  - Scaffold folders (`src/components`, `src/lib`, `src/design-system`, `tests/e2e`, `prisma`) and `docs/progress-log.md` created.
- **Open issues:**
  - Local Node is `v26.13.0`; Prisma `7.10.1` prints a preinstall advisory recommending Node `20.19+`, `22.12+`, or `24.0+`. Will confirm `prisma validate` and `prisma generate` work cleanly in Piece 7.
  - Playwright Chromium browser binaries have not been downloaded yet (needed before Piece 3 `pnpm test:e2e`).
- **Next piece proposed:** Piece 2 — Design base (`src/design-system/token.css` with black/white/one-grey CSS variables, system font stack, and 3 shared components in `src/components/`: Button, TextInput, PageContainer).
