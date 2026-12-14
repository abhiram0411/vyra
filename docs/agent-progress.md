# VYRA cloud checkpoint
2026-12-14 · feature/mvp from e7d47b4 · no pre-existing checkout. Cloud connected, GitHub read authenticated. Creation denied by GitHub App, owner notified. No paid runners or services.

- FOUNDATION-01 · A1 lead · in progress. Shared PostgreSQL domain tables and policies for hosted Supabase and embedded cloud development. Exit on two-account RLS, ownership and retry tests. Then integrate MVP workflows against this contract.
- DESIGN-01 · A2 design · in progress. Owns src/design, public/design and design evidence. Real responsive shell, dashboard and landing on src/contract.ts. Verify animation, fallback, keyboard and device budgets.
- QA-01 · A3 independent quality · in progress. Owns Playwright suite, accessibility review and quality evidence. Verify persisted flows, account isolation, mobile reflow. No production fixtures.
- RELEASE-01 · gated. No public deployment without approval, security, verified OAuth and free quotas. No automatic CI spending.

## Integration at 06:10 UTC
Cloud GitHub access verified after owner created private repository. Merged initial README from 9d83cf6, pushed first checkpoint 5afd2f7. MVP screens now use the same persisted records across modules. A2 visual implementation integrated. A3 testing in progress. Seven unit/integration tests passed including real PostgreSQL RLS and atomicity. First build passed with optional Three chunk warning.
Owner created a dedicated Supabase Free project. Confirmed zero users, tables, storage buckets and prior migrations before installing 001 + 002 as one transaction. Hosted signup is allowlisted and closed. Generated client types. Verified 20/20 application tables use RLS. GitHub OAuth provider and release configuration still gated. Cloud development credentials stay on the development machine.

## Resumed verification
Remote and local SHA matched at 8db916a. A2 and A3 sessions expired after contributing the visual system, design report and independent Playwright tests. A1 resumed review directly. The permission migration was present on Supabase. Security advisor returned only 3 informational notices on deliberately closed internal tables. Auth settings showed email only, blocked by the database invite and provider trigger. GitHub OAuth still needs owner configuration.
The first full rerun passed 17/18. The controlled checklist checkbox reverted between click and server confirmation. It now shows the pending change while locked and reverts on failure. Unmodified checklist regression and real English OCR from a generated test image passed together (2/2). The test asserts zero uploads before confirmation.

## Verification and release preparation
Checkpoint b2a69e1 added test coverage, a Cloudflare account endpoint and offline shell. Expanded from 18 to 22 browser tests and from 7 to 13 Vitest checks. All passed before the final performance adjustment. Added local permitted product file parsing, grounded search answers, explicit mobile fallbacks, WebP container checks, a production cache audit and encrypted backup round trip. The first Lighthouse 13.8 laboratory run found high blocking time when the 3D renderer initialized during page load. Move initialization to user interaction and retest. No external service upgrade or public deployment.

## Final performance pass
The separate interface rerun passed 5/5 after deferring the 3D bundle until interaction. See docs/design.md for before/after Lighthouse and exact gzip sizes. Production build, no-store and offline checks, ESLint, TypeScript and common credential scan passed. npm audit returned zero known vulnerabilities. Code and documentation are on feature/mvp. Cloud preview runs on port 3000 with VYRA_DB=.local/preview. This is a development database, independent from Supabase.

Remaining release work is tracked in docs/release.md. Keep production closed until external OAuth, hosted photo and deletion checks, verified billing limits, operational and physical-device checks, and owner release authorization are complete. No public URL or recurring background worker has been created.

## 2026-12-14 · Release priority and fallback

Owner requested that the original preview take priority over experimental visuals. Restored 1cc2add from Git. Kept the unfinished motion draft isolated in a stash and a separate patch based on 1cc2add. Do not merge the unfinished draft into the release. A2 verified the experimental mesh, A3 drafted motion tests and flagged the Calendar date accessibility issue. A1 retained the Calendar accessible name fix, made Home task creation default to today and ran the release verification.

RELEASE-02 adds an opt-in, single-browser target with IndexedDB, local image deduplication, linked transactions, export and confirmed deletion. No deployment secrets or user fixtures are included. Added an end-to-end production check for this build and separated the production OCR WebAssembly binary to reduce its transfer size. See docs/release.md. Cloudflare Pages accepts free static assets. The project is vyra-workspace. Supabase reported healthy with only email enabled. Keep social enrollment closed until the provider, exact callback, private admission and multi-user gates are verified.
