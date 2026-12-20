# Kohorts design index

Every board on the Kohorts UI canvas, in canvas order. Each board has three files:
- `html/<Board>.html`: the board rendered as plain static HTML. Port from this: structure, exact sizes, copy.
- `boards/<Board>.dc.html`: the source. Read its script for sample data, Tweak options and open or closed states.
- `screens/<Board>.png`: a picture of the board at its drawn size. `tools/design-diff.mjs` compares your build against it.

Canvas (live, owner only): https://claude.ai/artifact/3aXk5n9x2j1H7LcAfNfnFu

Screen numbers and routes are from PRD 3.4. A route that starts with `?` is a drawer: open the parent route with that query (PRD 3.4, D18). "Phase" is the build phase in the Antigravity plan. Phone boards are 390 px wide and must also work at 360 px; desktop boards are 1440 px wide and must also work at 1024 px (PRD 4.1).

| Board | Title on canvas | Width | PRD screen | Route | Phase |
| --- | --- | --- | --- | --- | --- |
| `Main` | Components used by PRD 3.4 screens | 1280 | component | shared | 1 |
| `Sidebar` | Sidebar component (shared) | 280 | component | replaced by the owner's app shell: do not build | - |
| `AdminSidebar` | Admin sidebar (shared) | 260 | component | replaced by the owner's app shell: do not build | - |
| `CohortHeader` | Cohort header and tabs (shared) | 1100 | component | shared | 1 |
| `PhoneBar` | Learner phone top bar (shared) | 390 | component | shared | 1 |
| `LearnerTopBar` | Learner top bar, desktop (shared) | 1440 | component | shared | 1 |
| `Landing` | Landing page with take-home calculator (1) | 1440 | 1 | / | 3 |
| `KohortPage` | Kohort Page (2) | 390 | 2 | /[tutor]/[cohort] | 3 |
| `Checkout` | Checkout, 18+ and no-refund consent (3) | 390 | 3 | /[tutor]/[cohort]/checkout | 3 |
| `PaymentResult` | Payment result: success, pending, failed (4, 5) | 390 | 4, 5 | /pay/[reference] | 3 |
| `SignIn` | Sign in with email code (6) | 1440 | 6 | /signin | 2 |
| `TutorSignup` | Tutor sign-up (16) | 1440 | 16 | /tutor/signup | 2 |
| `VerifyEmail` | Tutor sign-up 1: email code | 1440 | 16a | /tutor/signup/code | 2 |
| `Verification` | Tutor sign-up 2: your details (17) | 1440 | 17 | /tutor/verify/details | 4 |
| `VerifyPayout` | Tutor sign-up 3: payout account | 1440 | 17 | /tutor/verify/payout | 4 |
| `VerifyReview` | Tutor sign-up 4: review and approval | 1440 | 17 | /tutor/verify/status | 4 |
| `CertificateVerify` | Public certificate check (7) | 1440 | 7 | /verify/[id] | 7 |
| `Terms` | Terms and privacy (8) | 1440 | 8 | /terms | 8 |
| `Help` | Help (36) | 1440 | 36 | /help | 8 |
| `MyBootcamps` | My Bootcamps (9) | 390 | 9 | /learn | 6 |
| `CohortHome` | Cohort home (10) | 390 | 10 | /learn/[cohortId] | 6 |
| `ClassPage` | Class: join, check-in, recording (11) | 390 | 11 | /learn/[cohortId]/classes/[classId] | 6 |
| `AssignmentPage` | Assignment sheet, phone (12) | 390 | 12 | `?assignment=[id] on /learn/[cohortId] (phone: full-screen sheet)` | 6 |
| `LearnerCertificates` | My certificates (13) | 390 | 13 | /learn/certificates | 7 |
| `Notifications` | Notifications sheet, phone (14) | 390 | 14 | `?panel=notifications (phone: full-screen sheet)` | 8 |
| `AccountSettings` | Account settings (15) | 390 | 15 | /settings | 8 |
| `KohortPageDesktop` | Kohort Page, desktop (2) | 1440 | 2 | /[tutor]/[cohort] | 3 |
| `CheckoutDesktop` | Checkout, desktop (3) | 1440 | 3 | /[tutor]/[cohort]/checkout | 3 |
| `PaymentResultDesktop` | Payment result, desktop (4, 5) | 1440 | 4, 5 | /pay/[reference] | 3 |
| `MyBootcampsDesktop` | My Bootcamps, desktop (9) | 1440 | 9 | /learn | 6 |
| `CohortHomeDesktop` | Cohort home, desktop (10) | 1440 | 10 | /learn/[cohortId] | 6 |
| `ClassPageDesktop` | Class, desktop (11) | 1440 | 11 | /learn/[cohortId]/classes/[classId] | 6 |
| `AssignmentPageDesktop` | Assignment drawer, desktop (12) | 1440 | 12 | `?assignment=[id] on /learn/[cohortId] (desktop drawer)` | 6 |
| `LearnerCertificatesDesktop` | Certificates, desktop (13) | 1440 | 13 | /learn/certificates | 7 |
| `NotificationsDesktop` | Notifications drawer, desktop (14) | 1440 | 14 | `?panel=notifications (desktop drawer)` | 8 |
| `AccountSettingsDesktop` | Settings, desktop (15) | 1440 | 15 | /settings | 8 |
| `Overview` | Tutor dashboard (screen 18) | 1440 | 18 | /tutor | 5 |
| `Cohorts` | Cohorts: all cohorts | 1440 | 40 | /tutor/cohorts | 5 |
| `CohortEditor` | Cohort editor with AI helper (19) | 1440 | 19 | /tutor/cohorts/new, /tutor/cohorts/[id]/edit | 5 |
| `CohortSchedule` | Cohort: schedule and recordings (screens 20, 21) | 1440 | 20a | /tutor/cohorts/[id]/schedule | 6 |
| `ClassEditor` | Class editor drawer (21) | 1440 | 21 | `?class=[classId] on /tutor/cohorts/[id]/schedule (drawer)` | 5 |
| `CohortDetail` | Cohort: learners tab (screens 20, 22) | 1440 | 22 | /tutor/cohorts/[id]/learners | 6 |
| `CohortAttendance` | Cohort: attendance (24) | 1440 | 24 | /tutor/cohorts/[id]/attendance | 6 |
| `CohortAssignments` | Cohort: assignments (25) | 1440 | 25 | /tutor/cohorts/[id]/assignments | 6 |
| `Submissions` | Submissions: all cohorts (screen 26) | 1440 | 26 | /tutor/submissions | 6 |
| `SubmissionsMobile` | Submissions review on phone (26, full-screen sheet) | 390 | 26 | /tutor/submissions | 6 |
| `CohortAnnouncements` | Cohort: announcements (27) | 1440 | 27 | /tutor/cohorts/[id]/announcements | 6 |
| `CancelCohort` | Cancel cohort and refunds (F44) | 1440 | 44 | Dialog on screen 20 | 7 |
| `Classes` | Classes: month calendar, all cohorts | 1440 | 41 | /tutor/classes | 6 |
| `ClassesMobile` | Classes: calendar, phone | 390 | 41 | /tutor/classes (under 1024 px) | 6 |
| `Learners` | Learners: all cohorts | 1440 | 42 | /tutor/learners | 6 |
| `LearnerDetail` | Learner drawer (23) | 1440 | 23 | `?learner=[learnerId] on /tutor/learners (drawer)` | 6 |
| `TutorCertificates` | Certificates: all cohorts | 1440 | 43 | /tutor/certificates | 7 |
| `Earnings` | Earnings record (28) | 1440 | 28 | /tutor/earnings | 7 |
| `Team` | Team and TAs (29) | 1440 | 29 | /tutor/team | 6 |
| `Integrations` | Connected apps drawer (30) | 1440 | 30 | `?panel=connected-apps on /tutor/profile (drawer)` | 6 |
| `TutorProfile` | Tutor profile and account (31) | 1440 | 31 | /tutor/profile | 8 |
| `AdminApprovals` | Admin: tutor approvals (32) | 1440 | 32 | /admin/approvals | 4 |
| `TutorRecord` | Tutor drawer, admin (33) | 1440 | 33 | `?tutor=[tutorId] on /admin/approvals (drawer)` | 4 |
| `AdminDisputes` | Admin: disputes (34) | 1440 | 34 | /admin/disputes | 7 |
| `AIReports` | Admin: AI helper reports (35) | 1440 | 35 | /admin/ai-reports | 7 |
| `EdgeKohortPageEnrolmentClosed` | Kohort Page states: enrolment closed | 390 | 2 | state of screen 2 | 3 |
| `EdgeKohortPageSoldOut` | Kohort Page states: sold out | 390 | 2 | state of screen 2 | 3 |
| `EdgeKohortPagePaused` | Kohort Page states: paused | 390 | 2 | state of screen 2 | 3 |
| `EdgeKohortPageCancelled` | Kohort Page states: cancelled | 390 | 2 | state of screen 2 | 3 |
| `EdgeKohortPageLinkNotFound` | Kohort Page states: link not found | 390 | 2 | state of screen 2 | 3 |
| `EdgeCheckoutMissingConsent` | Checkout errors: missing consent | 390 | 3 | state of screen 3 | 3 |
| `EdgeCheckoutEmailTypo` | Checkout errors: email typo | 390 | 3 | state of screen 3 | 3 |
| `EdgeCheckoutAlreadyEnrolled` | Checkout errors: already enrolled | 390 | 3 | state of screen 3 | 3 |
| `EdgeCheckoutSeatHoldExpired` | Checkout errors: seat hold expired | 390 | 3 | state of screen 3 | 3 |
| `EdgeCheckoutCohortFilled` | Checkout errors: cohort filled, payment reversed (E4, D19) | 390 | 5 | state of `/pay/[reference]` | 3 |
| `EdgeSignInWrongCode` | Sign-in errors: wrong code | 390 | 6 | state of screen 6 | 2 |
| `EdgeSignInCodeExpired` | Sign-in errors: code expired | 390 | 6 | state of screen 6 | 2 |
| `EdgeSignInTooManyTries` | Sign-in errors: too many tries | 390 | 6 | state of screen 6 | 2 |
| `EdgeSignInNoAccount` | Sign-in errors: no account | 390 | 6 | state of screen 6 | 2 |
| `EdgeSignInCodeNotArriving` | Sign-in errors: code not arriving | 390 | 6 | state of screen 6 | 2 |
| `EdgeClassNoJoinLinkYet` | Class problems: no join link yet | 390 | 11 | state of screen 11 | 6 |
| `EdgeClassClassCancelled` | Class problems: class cancelled | 390 | 11 | state of screen 11 | 6 |
| `EdgeClassClassMoved` | Class problems: class moved | 390 | 11 | state of screen 11 | 6 |
| `EdgeClassJoinClosed` | Class problems: join closed | 390 | 11 | state of screen 11 | 6 |
| `EdgeClassRecordingNotReady` | Class problems: recording not ready | 390 | 11 | state of screen 11 | 6 |
| `EdgeClassRecordingUnavailable` | Class problems: recording unavailable | 390 | 11 | state of screen 11 | 6 |
| `EdgeClassLargeVideo` | Class problems: large video on mobile data (E20) | 390 | 11 | state of screen 11 | 6 |
| `EdgeAssignmentFileTooBig` | Assignment errors: file too big | 390 | 12 | state of screen 12 | 6 |
| `EdgeAssignmentWrongFileType` | Assignment errors: wrong file type | 390 | 12 | state of screen 12 | 6 |
| `EdgeAssignmentTooManyFiles` | Assignment errors: too many files | 390 | 12 | state of screen 12 | 6 |
| `EdgeAssignmentUploadFailed` | Assignment errors: upload failed | 390 | 12 | state of screen 12 | 6 |
| `EdgeAssignmentDeadlinePassed` | Assignment errors: past due, submit late | 390 | 12 | state of screen 12 | 6 |
| `EdgeAssignmentLockedUnderReview` | Assignment errors: reviewed, cannot edit | 390 | 12 | state of screen 12 | 6 |
| `EdgeLearnerCohortTutorCancelled` | Cohort-level outcomes: tutor cancelled | 390 | 10 | state of screen 10 | 6 |
| `EdgeLearnerCohortCertificateNotEarned` | Cohort-level outcomes: certificate not earned | 390 | 10 | state of screen 10 | 6 |
| `EdgeLearnerCohortCohortPausedByKohorts` | Cohort-level outcomes: cohort paused by Kohorts | 390 | 10 | state of screen 10 | 6 |
| `EdgeSystemPageNotFound` | System states, everyone: page not found | 1440 | all | state of screen all | 8 |
| `EdgeSystemOffline` | System states, everyone: offline | 1440 | all | state of screen all | 8 |
| `EdgeSystemSomethingBroke` | System states, everyone: something broke | 1440 | all | state of screen all | 8 |
| `EdgeSystemSessionExpired` | System states, everyone: session expired | 1440 | all | state of screen all | 8 |
| `EdgeSystemNoAccess` | System states, everyone: no access | 1440 | all | state of screen all | 8 |
| `EdgeSystemAccountDeleted` | System states, everyone: account deleted | 1440 | all | state of screen all | 8 |
| `EdgeTutorMoneyVerificationRejected` | Tutor money and verification: verification rejected | 1440 | 17, 28 | state of screen 17, 28 | 4 |
| `EdgeTutorMoneyPayoutFailed` | Tutor money and verification: payout failed | 1440 | 17, 28 | state of screen 17, 28 | 4 |
| `EdgeTutorMoneyChargebackDeducted` | Tutor money and verification: chargeback deducted | 1440 | 17, 28 | state of screen 17, 28 | 4 |
| `EdgeTutorMoneyRefundOwed` | Tutor money and verification: refund owed | 1440 | 17, 28 | state of screen 17, 28 | 4 |
| `EdgeTutorTeachingGoogleDisconnected` | Tutor teaching problems: google disconnected | 1440 | 18 to 26 | state of screen 18 to 26 | 5 |
| `EdgeTutorTeachingDriveFileNotShared` | Tutor teaching problems: drive file not shared | 1440 | 18 to 26 | state of screen 18 to 26 | 5 |
| `EdgeTutorTeachingPublishBlocked` | Tutor teaching problems: publish blocked | 1440 | 18 to 26 | state of screen 18 to 26 | 5 |
| `EdgeTutorTeachingBulkReviewOver50` | Tutor teaching problems: bulk review over 50 | 1440 | 18 to 26 | state of screen 18 to 26 | 5 |
| `EdgeTutorTeachingNoLearnersYet` | Tutor teaching problems: no learners yet | 1440 | 18 to 26 | state of screen 18 to 26 | 5 |
| `PhoneTabBar` | Learner bottom tab bar, phone (shared) | 390 | component | shared | 1 |
| `LearnerRecordings` | Recordings, all cohorts (tab) | 390 | 37 | /learn/recordings | 6 |
| `LearnerAssignments` | Assignments, all cohorts (tab) | 390 | 38 | /learn/assignments | 6 |
| `PhoneMenu` | Menu, hamburger open | 390 | 39 | Overlay on any learner screen | 6 |
