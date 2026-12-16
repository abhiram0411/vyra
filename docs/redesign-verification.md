# Daylo v3 · Branch evidence

## UI-09 · 16 December 2026 · Daylo · feature/ui-redesign

Based on `883a6c0`. This is a development candidate. The live deployment and the original requirements remain under the previous name.

- Node 24.24.0, isolated Chromium and `VYRA_DB=memory://` passed `npm run check`. The gate covered the credential scan, lint, 27 unit cases, strict types, build, release smoke and 50 browser cases. Six offline provider cases passed. The npm audit reported no known vulnerabilities. After moving the mobile mask colour into a CSS variable, the build, both smoke checks and 15 focused browser tests passed again. The package and lockfile changed only the project name.
- The browser suite now checks Daylo’s page and manifest names, individual letter movement, paired button and icon feedback, wheel and touch rebound, pause, reduced motion and thumb deformation without a view transition. The pause frame check initially failed on a phone-sized canvas. A viewport cap, stable mask and frozen entrance resolved the difference. Three consecutive targeted runs passed. Mode-switch bursts of 10, 3, 4 and 7 clicks settled correctly without leftover overlays.
- At 390 and 1366 px both builds had zero measured layout shift in the release smoke checks. Startup code measured 165,205 bytes gzip in the default build and 226,353 in the simulated account and device build. The deferred scene measured 251,472 and 251,473 bytes gzip. The existing limit is 256,000 bytes per measurement. Vite retains its warning about the uncompressed scene.
- Simulated member email and GitHub sign-in, export, deletion, photo handling and logout passed. Browser-only reload, OCR, purchase links, photo export, erase and the mobile drawer passed. No member session or hosted database was used.
- Inspected the hero, hold and mode-switch frames and the share and installer artwork. Tested 14 workspace routes plus Week and Day at 320, 390, 820 and 1440 px. No document overflow or axe violations appeared in the tested workspace samples. Axe ran at 390 and 1440 px. Physical touch comfort, Safari, Firefox, assistive technology and real hosted sessions still need separate checks.

## UI-08 · 16 December 2026 · feature/ui-redesign

The interactive landing page and workspace motion are a branch candidate based on `5713a88`. They have not been deployed.

- Node 24.24.0 and isolated Chromium with `VYRA_DB=memory://` passed `npm run check`, including the secret scan, ESLint, 27 Vitest cases, strict types, production build, release smoke and 45 Playwright cases. Three new browser cases cover keyboard formation and pause, mobile draft switching with repeated navigation and temporary desktop hover previews. The previous 42 cases remain. Prettier passed on the changed TypeScript and CSS. The six offline provider cases passed and npm audit reported zero known vulnerabilities.
- The default and simulated dual-mode builds passed at 390 and 1366 px with CLS 0. Startup JavaScript measured 163,674 and 224,910 bytes gzip respectively. The deferred scene measured 251,316 bytes gzip in both builds. Vite warns about the uncompressed chunk. The compressed scene is 4,684 bytes below the existing 256,000-byte limit.
- The synthetic dual-mode build passed simulated GitHub, member email, session, deletion, photo and export paths. The separate browser-only run covered persistence, OCR, linked purchases, photo export, erase and mobile navigation. No live credentials, sign-in messages or records were used.
- All 12 examples were exercised at 320, 390 and 1280 px with reduced motion. Following a suggestion moved focus to the example. The sample phrase stayed out of the URL and web storage. The local run made no external requests or writes. Both themes passed the landing axe checks at those widths. A separate tour of 14 workspace routes plus Week and Day found no document overflow at 320, 390, 820 or 1440 px and no axe violations on the tested settled views at 390 and 1440 px.
- Inspected the initial scene, held V, release, theme transition, zoom, sample cards, and mobile, desktop and reduced-motion scroll positions. Render review retained advisories for the two-tone heading, dotted coastal illustration, type weights and short caption. Copy review flagged TSX operators as exclamation marks. These reviews found no blocking errors.
- Physical touch comfort, Safari, Firefox, assistive technology and a real hosted session still need verification. Existing hosted evidence belongs to RELEASE-16. No authentication, API, dependency, public asset, security policy, database or deployment file changed in UI-08.

## RELEASE-16 · 16 December 2026

The owner subsequently authorized deployment of UI-06. Cloudflare Pages confirmed `7a4b289` on the [production site](https://vyra-workspace.pages.dev/). See [the release record](agent-progress.md) for production-specific measurements, live route checks and remaining limits. The earlier branch-only scope below describes the development review.

## UI-06 · 16 December 2026 · feature/ui-redesign

Use this review for the new 3.0 brief. The owner replaced the earlier art direction and requested a Google Calendar-style layout. The original UI-02 record below is historical. No production deployment, account change, migration or enrollment was part of this review.

### Product coverage since UI-02

| Area | Reviewed behaviour | Limits |
| --- | --- | --- |
| M01–M03 · Home, Planner and Calendar | Today shows a next action, week totals and the original agenda records. Planner orders events by time. Month, Week and Day share a selected date. Tests cover leap day, keyboard return, conflicting time blocks, slot defaults, all-day events and editing the original record. | The weekly grid scrolls horizontally inside its own region on small screens. Two overlapping blocks fit together at 390 px, and a resize recenters the selected day. No Google account or calendar synchronization. |
| M04 · Notes | Folders, pinned and recent filters, formatting and text autosave. An intentionally delayed write followed by Escape kept the latest text in one note. A second Save left its revision unchanged. An independent stale-write trial preserved the competing revision and kept the editor draft available. | Photos and Inbox conversions use Save. A draft held after a conflict still needs review. No offline draft queue. |
| M05–M06 · Fitness and Nutrition | Weekly plans, locking, rest, skipped and modified sessions, separate performed sets, optional goals, daily intake, calculator assumptions and editable reminder times. The checks distinguish actual data from plans and preserve missing nutrient values. | Reminders run while the workspace is open. Calculator inputs stay in the editor. |
| M07–M08 · Wardrobe and Inventory | Gallery, manual outfits, swapping, optional private sizes, local suggestions using available items and saved combinations, and PNG cutout download. Tests cover reuse of owned items and purchase links. | Private storage retains its WebP contract. Ranking runs locally and cannot identify a person's measurements. |
| M09–M12 · Shopping, Finance, Entertainment and Collections | Direct links, editable metadata, separate currency totals and wishlist budgets, one linked purchase on retry, status and reason, photo detail, and related records. | Only explicit link fields and supported local product data are read. No live retailer queries, price refresh or streaming catalogue. |
| M13–M15 · Capture, search and Settings | Inbox archive, routing, OCR, source links and saved reasons. Local queries link to matching entries. Verified one search in a 500-row fixture with 499 notes and one profile. Five input-to-visible-result trials took 20–33 ms in the last local Chromium run. | This is a single synthetic query. Suggestions and answers use the user's records and local rules. There is no cloud assistant. |
| M16 · Presentation and PWA | Both palettes, V mark, icons, share card, lazy fan sculpture and fallback images replaced. Motion settings, theme persistence, interrupted ink, WebGL context loss, public shell caching and offline behaviour exercised. | Device comfort and field performance need human testing. |

### Interaction review

The newer brief prioritizes writing, navigation and input over decorative movement. The following maps the earlier component proposals to the implementation.

| Plan items | Implementation and remaining differences |
| --- | --- |
| C01–C06 | One on-demand mesh and matched posters, collapsible navigation, wardrobe depth, landing actions, focused dialogs and an interactive capture example. The navigation highlight stays fixed to its row. The example uses real editable text. |
| C07–C10 | Scrollable shelves with list alternatives, text fallback covers, owned-item outfit stage and photo controls. Dedicated carousel paging and automatic side rotation remain optional. |
| C11–C16 | Reversible theme change, selected states, calendar zoom, timed agenda and inspector zoom. Quick Capture uses three visible choices. No radial menu or full-page travel while editing. |
| C17–C22 | Goal rings, keyboard search, weekly counts and bars, mobile dialogs, module drawer and first-use prompts. The weekly summary uses exact counts. Drag-to-dismiss, a second 3D chart and tile-to-header animation remain outside this candidate. |

### Checks and reproducibility

- Ran Node 24.24.0 with isolated Chromium, local fixtures and `VYRA_DB=memory://`. The final `npm run check` passed the secret scan, lint, all 27 Vitest cases, strict type checks, build, release smoke and all 40 Playwright cases. Six additional offline provider cases passed. The dependency audit reported zero known vulnerabilities. Prettier passed on the changed TypeScript, TSX and CSS.
- Both the default and synthetic dual-mode builds passed release checks at 390 and 1366 px with CLS 0 in the final lab samples. Startup JavaScript measured 161,247 and 222,481 bytes gzip respectively. The on-demand scene measured 250,950 and 250,949 bytes gzip respectively. Vite still warns about the minified scene. The unchanged compressed budget is 256,000 bytes for each measurement.
- The GitHub and email simulation exercised retries, PKCE, logout, upload interruption, shared photos, export and account deletion responses. The browser-only simulation covered persistence, OCR, linked purchases, photo export, close and reopen, erase and the mobile drawer. No live identities were used.
- Reviewed 14 workspace routes plus Week and Day at 320, 390, 820 and 1440 px. No document overflow was measured. Axe reported no violations on the 16 settled views at 390 and 1440 px with the repository's WCAG tags. The landing review covered five rendered layouts. It raised spacing, heading emphasis and shared state-style advisories. The scroll and reduced-motion review found no blockers.
- Compared against `8b6c9b9`. The server, migrations, RLS, storage adapters, lockfile, deployment scripts, verification files and original VYRA tests remain unchanged. The test command excludes the four locally installed design guides and uses one worker. The development server denies the local guides directory. The built icon, poster, share card and verification files matched the source bytes. Applying reverse patches to disposable Git indexes reproduced the exact trees of UI-05 and the pre-brief checkpoint.
- Still open for the redesigned branch are physical iOS and Android, Safari, Firefox, assistive technology, long sessions and hosted verification. The earlier beta's results apply to its deployed build. The private candidate can be exercised locally using the [handoff](../PROJECT_HANDOFF.md#install-and-run).

## Historical UI-02 review

15 December 2026 · `feature/ui-redesign` · original base `149d942` · previous remote checkpoint `bd7e34d`

The [v3 design](VYRA_v3_UI_UX_Redesign_and_MVP_Plan.md) is a work order. A passing code suite verifies only the scenarios it exercises. This is a private development candidate. Release and enrollment stay separate.

## Checks

| Evidence | Outcome |
| --- | --- |
| Original baseline | 15 unit cases and 22 browser cases passed, including isolated release smoke. Six offline provider cases passed. |
| Branch integration | Node 24.24.0, isolated Chromium 158, disposable development data. npm run check passed the existing secret scan, ESLint, 21 tests, strict types, build, release smoke and all 29 Playwright cases. No original test file changed. |
| Dual-mode build | Clean lockfile install and production build with synthetic configuration. Release smoke passed at 390 and 1366 px. Initial JS 219,974 bytes gzip, deferred scene 250,878. Each is below the unchanged 256,000-byte cap. The deferred chunk still triggers the Vite warning. |
| Local simulations | Six provider fixtures passed. check-github exercised email error/retry, GitHub PKCE, logout, shared media, interrupted upload, export and account deletion responses. check-device covered persistence, OCR, linked purchase, close/reopen, export, erase and mobile drawer. No real accounts or network writes. |
| Visual proof | Landing, Today, Capture, Entertainment detail, Wardrobe and Settings at 390 and 1440 px in both themes. 24 final Chromium views with synthetic entries, existing artwork and reduced motion. A separate gallery was checked for working controls and correct image dimensions. Desktop and phone layout, focus, axe, 320 px, WebGL, fallback, interrupted ink and theme persistence have targeted tests. |
| Dependency and data preservation | npm audit reported zero known vulnerabilities for this lockfile. Existing server, migrations, hosted and browser storage adapters, artwork, three verification files, deployment scripts and dependency manifests unchanged. No hosted data copied or populated. |
| Unverified | Physical Android and iOS, Safari, Firefox, screen readers, long-session memory, field performance, user comfort and real hosted checks for this branch. No deployment, production backup, browser data migration or public registration. |

## Review by module

| Area | Delivered or preserved | Remaining evidence or extension |
| --- | --- | --- |
| M01 Home | Next up, editable summaries, pins, hide, reset, weekly totals, hidden agenda filtering and active session priority. Tested device-local per-profile persistence. | Cross-device preferences would require a separate compatible data decision. |
| M02 Planner | Existing completion and checklist runs, postpone and task projection. | Full recurring boundary matrix and return across every filter. |
| M03 Calendar | Keyboard month, day zoom and return, cue counts and date selector. Return focus tested. | Wider range of timezones and optional day/week layouts. |
| M04 Notes | Existing searchable plain text, tags, pinning and editor. Read-only inspector added. | Autosave conflict handling, advanced writing focus and unsaved navigation protections. |
| M05 Fitness | Active session priority, logged-set progress, previous sets, independent sets and timestamp-based rest timer while mounted. | Timer does not persist across module changes. |
| M06 Nutrition | Daily totals, 250 ml entry shortcut with review and existing correction, serving and unknown-value semantics. | Target-based visual goals require explicit stored targets. |
| M07 Wardrobe | Available garments, flat lay, alternate piece selection and reset. Real inventory links and photo correction preserved. | Further physical touch checks and original-versus-cutout comparison after saving. |
| M08 Inventory | Low stock and expiring within seven days including overdue, detail inspector, actual quantities and location. | Expanded coverage for stock thresholds and boundary dates. |
| M09 Shopping | Shelf/list, purchase summary, stable operation and record IDs for unchanged retries, readback and exact linked-record checks. Real lost-response regression passed. | No automatic cleanup of old unreferenced uploads. No additional retailer access. |
| M10 Finance | Net spend, budget ring, currency-scoped category table and dated ledger. Existing money and refund semantics preserved. | Further multi-currency category and refund visual review. |
| M11 Entertainment | Cover shelf/list, reason-first detail, 100–300% image zoom, keyboard Back and Escape. Filter and focus continuity passed. | Broader selection tools and direct record links. |
| M12 Collections | Existing category filters, detail and opt-in weekly resurfacing of older saved reasons. | Dismissal is temporary. Persistent snooze and archive controls are separate work. |
| M13 Capture | Text, link and photo shortcuts. Local OCR, editable routing, reason, URL, original photo reference and timestamp where available. Existing conversion remains atomic. | OCR stays searchable in labelled notes. Independent structured provenance, radial picker and existing-record linking remain open. |
| M14 Ask | Existing grounded calculations, command keyboard path, visible-module suggestions and direct capture shortcut. | Full 500-entry timing and remote indexed search remain unverified. |
| M15 Settings | Motion styles, legacy mapping, OS override, account mode, export and explicit deletion. Local layout cleared after successful erase. | No change to production providers or admission. |
| M16 Presentation and PWA | Obsidian and Porcelain, original lazy art, ink, docks, sheets, selected motion, public palette, manifest and offline smoke. | Review all 22 proposed component behaviours against the plan on real devices. No claim of complete accessibility certification. |

## Continuation

Use [the three-role workflow](redesign-workflow.md). Check the remote tip against the reviewed tree before edits. Continue the evidence gaps in small slices. Keep the fixed production origin, public-only cache and private workspace headers. V3 release, approval of additional scope, new production data fields and enrollment are distinct decisions. A branch rollback can revert the reviewed UI commits without changing user records or infrastructure.
