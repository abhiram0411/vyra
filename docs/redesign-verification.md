# VYRA v3 · Branch evidence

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
