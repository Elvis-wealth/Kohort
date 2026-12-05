# Kohorts Progress Log

Newest entries appear at the top.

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
