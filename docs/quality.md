# VYRA QA-01

The independent Quality Guardian reviews the Lead Developer and Design Specialist work on `feature/mvp`, starting from `e7d47b4`. The suite lives in `tests/e2e` and `playwright.config.ts`. No schema or application edits belong to this work order.

## Run the checks

Use Node 24, `npm ci` and `npm run e2e`. The runner prefers `/usr/bin/chromium` and otherwise uses the Playwright Chromium installed by `npx playwright install chromium`. Each run starts its own Vite server on loopback port 4173 and a fresh in-memory PostgreSQL database. An occupied port fails the run. The runner clears hosted auth settings, generates unique test accounts and prevents browser HTTP requests to external services. Avoid testing on production data. Run a single workflow with `npm run e2e -- -g "task"`.

Test cases use accessible names, keyboard and touch actions, and Playwright assertions. Automated accessibility checks use axe's WCAG 2.0 through 2.2 A/AA tags. Real screen reader, physical-device, legal and service-plan checks require separate evidence. Successful developer authentication cannot establish real OAuth enrollment or deployed storage access control.

## Public release gates

Keep public deployment blocked until the following evidence is available.

- Confirm free plans and billing hard stops for the actual accounts, the admission control response, service limits, data retention, abuse contact and owner approval.
- Exercise the deployed PostgreSQL migration, owner-only storage policies and expiry of signed URLs with anonymous and two real OAuth sessions. Verify export, deletion including media, backup restoration and rollback.
- Run the production build over HTTPS with security headers. Verify install and offline behavior, navigation, accessibility with screen readers, iOS Safari and Firefox, CPU and network throttling, and resource use across repeated transitions.
- Report actual bundle sizes and performance measurements separately from design budgets. Cloud Chromium timings alone cannot establish field Core Web Vitals.

## Development evidence

The cloud environment uses Node 24.22.3 and system Chromium 156 on Linux. Network requests in browser tests are restricted to loopback.

| Check | Observed result |
| --- | --- |
| `npm run e2e -- local.e2e.ts` against the local DB adapter in `6002243` | The first two tests passed in 9.1 seconds including startup. They exercise session revocation, ownership, Origin, rollback, version conflict, operation retry, deletion of linked data, media deduplication and private reads. |
| `npm run e2e -- -g 'all private domains'` | Passed against the local migration. The second account saw no records, could not overwrite the original IDs in all 16 domain tables and the owner retained the original revisions. |
| `eslint tests/e2e` and strict TypeScript checks of `playwright.config.ts` and `tests/e2e/*.ts` | Passed after renaming the callback supplied by Playwright. Its original name, `use`, triggered the React Hooks lint rule. No lint rules were disabled. |

## Repair notes

- Axe reported that the desktop search button's name omitted the visible shortcut. The Design Specialist moved the shortcut into styling with a keyboard shortcut attribute. A new scan of their desktop fixture found no remaining violations.
- Logging out while the following workspace GET failed could retain a previous user's query data. The Lead Developer now clears the cached workspace and photos before fetching. The Playwright suite blocks the next GET after sign-out and checks that private navigation disappears.
- A shared-browser notes test observed an aborted deep link immediately after logout. Two separate BroadcastChannel objects in one tab could receive their own session change, which reloaded the page during navigation. The Lead Developer reused one channel for both operations.
- A Vite JSX transform error in the hidden Nutrition summary interrupted an intermediate run. The Lead Developer corrected the conditional closing bracket in `src/features/Actions.tsx`.

## Lead verification after resumption

After the specialist session ended, the Lead Developer reran the suite. The first full run passed 17 of 18 checks. The departure checklist checkbox snapback came from waiting for the database before reflecting the click. The checkbox now shows pending state, disables concurrent input and rolls back if needed. The unchanged checklist regression passed. A separate real OCR test recovered words from an image and verified that upload happened only after Save. The expanded browser suite passed all 22 tests on the cloud Chromium instance. This includes an expense and monthly budget, a year-boundary recurrence, independent supplement and water logs, and user-provided product data import.

Thirteen Vitest checks passed. An in-memory PostgreSQL test encrypted a database snapshot with an ephemeral AES-GCM key, restored a separate copy, and verified the private photo hash and row access before and after assigning an owner. A teardown timeout was traced to the development plugin creating another database under Vitest. Restricting the plugin to the development server and closing it with the HTTP listener eliminated the timeout on the diagnostic run. Hosted recovery still needs a separate provider-level test.

The Supabase inspection found 20 tables with RLS, zero anonymous table permissions, zero direct authenticated writes, a private photos bucket and no anonymous execute privilege on the mutation endpoint. The security advisor returned three informational notices for intentionally closed internal tables. There were zero hosted users and invitations at inspection time. The live GitHub login test is blocked by provider configuration.
