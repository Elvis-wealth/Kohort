# Kohorts design tokens (neutral v0)

These values come from the Kohorts UI canvas. Use them until the brand design system replaces them (PRD D15). Put them in `src/styles/tokens.css` as CSS variables and in the Tailwind theme. No hex value may appear anywhere else in the code (AGENTS 3.1 rule 8).

## Colour

| Token | Value | Used for |
| --- | --- | --- |
| `--color-ink` | `#0A0A0A` | Primary buttons, solid badges, active nav text, progress fill, error border and icon, focus ring |
| `--color-text` | `#171717` | Body text |
| `--color-text-strong` | `#262626` | Text on grey badges |
| `--color-text-secondary` | `#404040` | Supporting paragraphs |
| `--color-text-muted` | `#525252` | Meta lines, hints, labels under values |
| `--color-text-subtle` | `#6B6B6B` | Table headers, quiet notes |
| `--color-text-faint` | `#737373` | Lightest text allowed (inactive tab labels). Nothing lighter may hold text: contrast rule PRD 4.1 |
| `--color-border-strong` | `#A3A3A3` | Dashed placeholders and dashed borders only, never text |
| `--color-border` | `#D4D4D4` | Inputs, secondary buttons, checkboxes |
| `--color-border-subtle` | `#E5E5E5` | Cards, panels, progress track |
| `--color-divider` | `#EDEDED` | Rows inside cards, header bottom borders |
| `--color-fill` | `#F0F0F0` | Grey badges, chips, active nav background |
| `--color-bg` | `#F5F5F5` | App background, info boxes, fact lists |
| `--color-bg-raised` | `#FAFAFA` | Upload drop zone, selected table row |
| `--color-surface` | `#FFFFFF` | Cards, top bars, tab bar, inputs |
| `--color-overlay` | `rgba(10, 10, 10, 0.4)` | Behind the phone menu, drawers and dialogs |
| `--color-overlay-strong` | `rgba(10, 10, 10, 0.55)` | Behind a destructive confirm dialog (`CancelCohort`) |
| `--color-ink-raised` | `#1C1C1C` | Raised item on a black surface: calendar chips and the selected-day card (`Classes`, `ClassesMobile`) |
| `--shadow-segment` | `0 1px 2px rgba(0, 0, 0, 0.08)` | Selected item in a segmented control |
| `--shadow-popover` | `0 8px 24px rgba(0, 0, 0, 0.08)` | Filter panels and other popovers that float over content |

Map stray values to the nearest token: `#E9E9E9` to `--color-divider`, `#8A8A8A` to `--color-text-faint`, `#333333` to `--color-text-strong`.

## Type

Font: Inter (400, 500, 600, 700), fallback `system-ui, sans-serif`. Load it with `next/font`.

Every style has negative letter spacing so text reads compact (owner decision, 7 Dec 2026). Set `letter-spacing` in `em` (per cent of the font size), never in px, so it scales with the size.

| Style | Token | Size | Weight | Letter spacing | Used for |
| --- | --- | --- | --- | --- | --- |
| Display | `--text-display` | 40 to 68 px (`clamp(40px, 6vw, 68px)` on the landing hero, 40 to 44 px elsewhere) | 700 | -2% (`-0.02em`) | Landing hero, desktop Kohort Page title, certificate name, Help and Terms titles, enrol-card price |
| Headline | `--text-headline-lg` | 28 to 36 px | 700 | -1% (`-0.01em`) | Desktop page titles, landing section titles, stat values |
| Headline | `--text-headline` | 24 to 26 px | 700 | -1% (`-0.01em`) | Phone page titles, form card titles, code-box digits |
| Title | `--text-title-lg` | 20 to 22 px | 600 to 700 | -0.75% (`-0.0075em`) | Card headings on desktop, inner phone page titles |
| Title | `--text-title` | 17 to 18 px | 600 to 700 | -0.75% (`-0.0075em`) | Section titles, card titles, logo word |
| Body | `--text-body-lg` | 16 px | 400 to 500 | -0.75% (`-0.0075em`) | Body text, inputs (16 px stops phone zoom) |
| Body | `--text-body` | 15 px | 400 to 600 | -0.75% (`-0.0075em`) | List rows, buttons, card body |
| Body | `--text-body-sm` | 14 px | 400 to 600 | -0.75% (`-0.0075em`) | Labels, table cells, secondary text |
| Label | `--text-label` | 13 px | 400 to 600 | -0.75% (`-0.0075em`) | Meta lines, hints, table headers |
| Label | `--text-label-sm` | 11 to 12 px | 500 to 700 | -0.75% (`-0.0075em`) | Badges, tab bar labels |
| Label, uppercase | `--text-eyebrow` | 12 px, uppercase | 600 | +6% (`0.06em`) | Eyebrow labels ("NEXT CLASS", "TEACH"); uppercase keeps positive tracking to stay readable |

Line height: 1.1 for Display, 1.2 for Headline and Title, 1.5 for Body, 1.45 for Label.

How the boards apply it: every board's root sets `-0.0075em`, and buttons and inputs inherit it. Sizes 24 to 36 px get `-0.01em`; 40 px and up get `-0.02em`. In code, put the letter spacing inside each text style token, not on single elements.

## Icons

Lucide only (`lucide-react`), stroke width 2, round caps and joins. Sizes: 18 px in the tutor sidebar, 20 px in menus and buttons, 22 px in the phone tab bar. Names: Dashboard `House`, Cohorts `Users`, Classes `MonitorPlay`, Submissions `PenLine`, Announcements `Megaphone`, Certificates `Award`, Learners `User`, Team `UserPlus`, Earnings `Receipt`, Integrations `Link`, Help `CircleHelp`, Bootcamps `GraduationCap`, Recordings `CirclePlay`, Assignments `ClipboardList`, Settings `Settings`, menu `Menu`, close `X`, back and next `ChevronLeft` and `ChevronRight`, notifications `Bell`, join class `Video`, community `MessageCircle`, contact `Mail`, sign out `LogOut`, play `Play`.

## Space, size and shape

- Spacing steps: 2, 4, 6, 8, 10, 12, 14, 16, 20, 24, 32, 40, 48 px.
- Page padding: phone 16 px; desktop `clamp(16px, 3vw, 40px)`, 24 px top, 48 px bottom.
- Content widths: 1200 px (public pages, learner desktop), 760 px (sign-up and verification forms), 520 px (single-card states).
- Radius: 8 px (small chips, image tiles), 10 px (inputs, buttons), 12 px (list cards, primary buttons on phone), 14 px (cards), 16 px (large cards), 20 px (panels, dialogs, form cards), 999 px (badges, pills).
- Control heights: 36 to 40 px (compact table actions), 44 px (default; also the minimum tap target), 48 px (form inputs, form buttons), 52 px (primary action on phone), 56 px (code boxes, desktop primary action).
- Layout parts: phone top bar 60 px; phone tab bar 72 px; tutor sidebar 248 to 280 px; admin sidebar 240 to 260 px; desktop learner top bar 64 px.
- Borders: 1 px default; 2 px for emphasis (selected item, error, featured card).
- Focus ring (not drawn on boards, required by PRD 4.1): `outline: 2px solid var(--color-ink); outline-offset: 2px` on every focusable element.

## Components seen on the boards

| Component | Look | Boards to copy |
| --- | --- | --- |
| Button, primary | Ink fill, white text, radius 10 to 12, height 44 to 56 | Every screen |
| Button, secondary | White fill, 1 px `--color-border`, ink text | Every screen |
| Button, danger | White fill, 2 px ink border | `CancelCohort`, `AccountSettings`, `TutorRecord` |
| Link button | Ink, underlined, weight 600 | `Overview` alerts |
| Badge, solid | Ink fill, white text: done or live (Reviewed, Enrolment open, In your bank) | `Main` |
| Badge, grey | `--color-fill`: in progress or neutral (Submitted, Near threshold, Enrolment closed) | `Main` |
| Badge, outline | 1 px border: waiting (Upcoming, Pending) | `Main` |
| Badge, dashed | 1 px dashed border: missing, late or problem (Not submitted, Late, Draft, Missing) | `Main` |
| Field | Label 14/500 above; input 44 to 48 px, radius 10, 1 px border; hint 13 px muted below | `Checkout`, `Verification` |
| Field error | 2 px ink border; "!" in an ink circle; bold message below | `EdgeCheckoutMissingConsent`, `EdgeAssignmentFileTooBig` |
| Code input | 6 boxes, 48 to 52 × 56 to 60 px, radius 10, centred, filled boxes get a 2 px border | `VerifyEmail`, `SignIn`, `EdgeSignInWrongCode` |
| Progress bar | 6 to 8 px track `--color-border-subtle`, ink fill, label above | `MyBootcamps`, `CohortHome` |
| Pill tabs | 40 px, radius 999, active ink fill | `CohortHome`, `LearnerAssignments` |
| Segmented filter | Grey track, white selected segment with `--shadow-segment` | `Submissions`, `Cohorts` |
| Step bar | 4 bars of 4 px, ink when done or current, label under each | `Verification`, `VerifyPayout` |
| Switch | 52 × 32 px track, 26 px knob; on is ink | `AccountSettings` |
| List toolbar | Above a list: status segmented tabs left; search (40 px, icon inside), Filters button with active-count badge opening a 300 px popover (Clear all, Apply), Sort select on the right; active filters repeat as removable grey chips with Clear all | `Cohorts` |
| Pagination | Bar under every table longer than one page: "Showing 1 to 8 of 85 learners" (13 px muted) left; Previous, page numbers with "…", Next on the right; 36 px buttons, current page ink fill, disabled Previous greyed | `Learners`, `CohortDetail`, `CohortAttendance`, `Submissions`, `Earnings`, `TutorCertificates` |
| Stat card | White card, 13 px label, 24 px value | `TutorRecord`, `AIReports` |
| Attention box | 1 px ink border card listing items that need action, each with a black button | `CohortSchedule` |
| Phone sheet | Full screen, top bar with title and close, no tab bar | `SubmissionsMobile`, `AssignmentPage`, `Notifications` |
| Drawer (desktop) | 560 px from the right, overlay `--color-overlay`, white 64 px header (eyebrow label, 18/600 title, close), `--color-bg` body that scrolls | `ClassEditor`, `LearnerDetail`, `Integrations`, `TutorRecord`, `AssignmentPageDesktop`, `NotificationsDesktop`, `Submissions` (with a sticky footer) |
| Phone menu | Sheet from the top over an overlay | `PhoneMenu` |
| Empty or state card | Centred card: badge, title, body, actions | `Edge…` boards |
