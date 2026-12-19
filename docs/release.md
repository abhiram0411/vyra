# Release and recovery runbook

## Current deployment · YourVerse

**YourVerse is live · 19 December 2026.** The owner approved the private beta release. Cloudflare Pages serves commit `63863ef90b7f94a88003150781da6145b9f419a8` at [the existing origin](https://vyra-workspace.pages.dev/) in deployment `02567f94-c1a5-4c00-9dd9-317efff9664e`. The [Node 24 release checks](https://github.com/abhiram0411/vyra/actions/runs/50448933870) and [live route checks](https://github.com/abhiram0411/vyra/actions/runs/50449843852) passed. Public registration remained closed. The rollback deployment is `d3d02945-dbd2-4c88-be99-4beeb0efda34` (Daylo).

The production label in Pages remains main. The GitHub source branch is feature/ui-redesign. The deployment contains only static assets and generated headers. See [the release log](agent-progress.md) for test scope and limitations.

## Previous deployment · Daylo

**Daylo is live · 17 December 2026.** Cloudflare Pages deployed source commit `4198e09` to [the private beta](https://vyra-workspace.pages.dev/) as deployment `d3d02945-dbd2-4c88-be99-4beeb0efda34`. GitHub and existing-member email options rendered. Live browser-only mode opened the workspace and passed Calendar Month, Week and Day checks, narrow layout and the theme toggle. Hosted sign-in was simulated during release testing. The registration check reported closed before deployment. Rollback target is deployment `b52689b9-2086-43dc-8ab9-698045d8d12d`.

## Previous deployment · RELEASE-16

The production source for RELEASE-16 was `7a4b289` from `feature/ui-redesign` on Pages project `vyra-workspace`. For rollback of this release, use the previous verified production deployment `214625ed-62b3-433f-95e7-e5affab6f590` from `6026595`. It includes browser mode, GitHub, existing-member email and all three Google verification files. Recheck the live shell, private-route headers and provider settings after any approved rollback. The RELEASE-11 rollback reference later in this runbook is historical.

## Boundaries

The development server uses the PostgreSQL engine in PGlite, a local authentication adapter and local image bytes. It has no connection to hosted users. Its isolated Playwright instance uses an in-memory database. Use a fresh database for a new schema or explicitly migrate an existing test database after a backup. Do not point multiple processes at one data directory.

The production build uses Supabase OAuth PKCE, PostgreSQL, a private Storage bucket and the Supabase Edge Function `vyra-account`. The Vite development password endpoint is excluded. The service worker caches an explicit list of public assets and an offline notice. It does not queue writes, store API responses or replay payments. User data in memory is discarded on sign-out. Device-level theme and motion settings persist.

## Current hosted project

The dedicated VYRA project was empty on enrollment. Supabase recorded 001 and 002 together in `20261214060237_vyra_core_and_invite_only_storage` and 003 in `20261214061055_isolate_privileged_mutations`. Do not replay them on the provisioned project. On a new empty Supabase project, use a transaction for the first two scripts so admission cannot briefly open. Apply 003 and verify function grants before any test accounts. The `vyra` schema must stay outside exposed API schemas. Read access uses invoker views and owner RLS. Writes require version checks with authenticated roles and explicit ownership in the privileged implementation. The three internal tables intentionally have no end-user policies.

The `vyra.admission` table is empty by default. With migration 005 and public_open false, only an approved GitHub email and provider ID pair can enroll. The trigger serializes the 50-member maximum. Allow only consenting test identities and remove their admission entries when testing ends. Email remains enabled at the provider level. Do not expose public email registration or password flows. The app also enforces 500 entries, 100 media reservations and 10 MiB per account, 1 MiB per image and up to 100 mutation batches per minute. These are ceilings, not a capacity guarantee. Inspect usage and halt invitations well before provider limits.

## Release sequence

1. Confirm owner authorization and verify free plan, spending controls and quotas in Supabase, GitHub and Cloudflare. No paid domain, card-required trial, AI binding, hosted CI runner or service upgrade is required for local verification. Run `npm ci`, `npm run check`, `npm audit` in the cloud workspace. Review failures before integration. Use cloud-local CI until GitHub Actions free minutes and spending controls are known. GitHub branch protection has not been verified.
2. Retain both GitHub and Email in Supabase as requested by the owner. The live build offers GitHub and existing-member email sign-in. New accounts still require GitHub admission. Use the project's exact Supabase Auth callback shown by that dashboard. Keep the provider secret there. In Supabase URL configuration allow only the approved HTTPS frontend origin and its exact `/app` callback. Set VITE_ENABLE_GITHUB=true and VITE_ENABLE_GOOGLE=false. Run the read-only provider check below. Keep registration invite-only.
3. Populate the Pages production environment with VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY and the exact bare VITE_SITE_URL. Set VITE_EDGE_ACCOUNT=true and VITE_BROWSER_OPTION=true for the pilot. Leave Pages admin bindings unset. Never prefix the administrative key with VITE_. Do not share production credentials with branch previews. Keep `.env.production.local` ignored. A release without the site URL deliberately defaults to noindex. The build generates a canonical tag and sitemap only for a configured public site.
4. With an authorized isolated environment, deploy only the generated static dist folder to Pages following the pilot instructions. Confirm HTTPS, deep links, headers, noindex rules, asset compression, install prompt support and service worker update behavior. The browser must make no cross-origin metadata or image fetches. Use the GitHub branch SHA for handoff. Never deploy from unresolved changes.
5. Verify real OAuth with two unrelated, approved test users and an unapproved user. Test anonymous denial, cross-account reads, photo uploads and quota boundary behavior, logout, refresh, export, private media cleanup and account deletion. Deletion requires a recent OAuth authentication event within five minutes. Exercise server-owned storage cleanup before production, including retry after partial failure. Do not infer hosted storage behavior from the local byte-store tests.
6. Finish accessibility, screen reader, physical Android and iOS testing, support and privacy contact details, legal review, free allowance measurements, backup drill and rollback on the isolated target. Publish only when all required checks pass and the owner approves the scope. Never promise unlimited users or uninterrupted availability.

## GitHub and Email provider check

Run `node --test scripts/test-providers.mjs` offline. Then with the intended project origin and its browser publishable key in the ignored production environment, run `node scripts/check-providers.mjs`. This separate live check reads public Auth settings without creating a session. Stop the release on an error. Confirm the project, check Supabase Auth provider settings with the authorized administrator and repeat after any approved correction. Do not use a service key. A passing result still requires separate admission, real GitHub login and recovery evidence.

## Optional email links for existing members

RELEASE-11 uses `VITE_ENABLE_EMAIL=true` on the approved private beta. Use false to hide the email option on a subsequent build. The Supabase provider setting and the VYRA button are separate. To exercise the option in an isolated pilot build, export `VITE_ENABLE_EMAIL=true` in the same shell as the dual-mode build and checks below. The approved site origin, hosted URL, publishable key and GitHub option must be present. Run the same build and checks with the flag false to test rollback. The simulated callback never sends mail.

Before a live release, confirm that the [Supabase email template](https://supabase.com/docs/guides/auth/auth-email-passwordless) sends a working sign-in link, that the recipient is eligible under the actual mail service and quota, and that the exact HTTPS /app callback is allowed. Obtain authorization for a consenting existing member to test delivery. Open the newest link in the requesting browser profile. Confirm the same member ID and workspace, sign-out, expired-link recovery, and the separate GitHub reauthentication requirement for deletion. Do not log links or codes.

No email signup is requested. Migration 005 rejects new non-GitHub identities. If a provider requires creating a new identity for an existing member, leave the option off and review the provider behavior. Do not relax the trigger or create a duplicate account. Do not enable paid SMTP or send test messages to unrelated addresses.

## Recovery

- Use Settings → Export data for a private JSON copy with images. The download contains personal data in clear text. Keep the file in encrypted storage and protect the device. It is not a credential or a complete provider backup.
- For an authorized service backup, freeze new writes, capture a consistent database dump and separate private bucket objects using the provider's approved export tools. Encrypt both immediately in owner-controlled storage. Record checksums, schema version and the object manifest separately. Keep credentials outside the archive. Restore only into an isolated, empty project with the matching schema. Check owners, counts, object hashes and anonymous denial. Test access using two consenting test accounts. Destroy temporary plaintext after verification. The automated AES-GCM round trip covers disposable embedded data only.
- Run the disposable PostgreSQL drill with `docker pull postgres:17-alpine` and `bash scripts/drill-recovery.sh`. It applies all VYRA migrations, backs up the synthetic database and photo into separate encrypted files, and restores into a second network-isolated container. It verifies the photo checksum, owner access, denials and signup state. The drill uses local Auth and Storage schema fixtures. The hosted service export and restore procedure above covers the real provider.
- For an incident, close admission, pause changes and retain minimal redacted diagnostics. Rotate affected secrets at the provider and revoke exposed sessions. Redeploy the last verified artifact only when schema compatibility is established. Reconcile storage reservations against the owned objects and linked records. Failed uploads may leave reserved bytes. Do not remove referenced objects, force-push Git history or drop tables as a rollback method.
- If the project cannot serve traffic within free limits, pause enrollment and optional enrichment, preserve access to exports and deletion where possible, and notify the owner. Do not auto-upgrade.

## Browser edition on Cloudflare Pages

The public browser edition restores the original interface from 1cc2add. This target is separate from the invitation-only hosted account release above. It serves only static content. Use the "Use this browser" action on a personal device. All entries and images stay in IndexedDB in the browser profile for this exact origin. Closing the workspace returns to the public page. Anyone who can use the same browser profile can reopen the data without a password. Do not use shared computers or save sensitive data. Private windows, storage eviction and clearing site data can remove it. Export a copy from Settings regularly. Exports are plaintext. Clearing the workspace deletes its stored entries and photos. Appearance preferences remain separate.

From the repository root with the locked packages installed, run

```sh
VITE_DEVICE_ONLY=true VITE_SUPABASE_URL= VITE_SUPABASE_PUBLISHABLE_KEY= VITE_SITE_URL=https://vyra-workspace.pages.dev npm run build
npm run test:release
node scripts/check-device.mjs
```

Supply only the generated static dist files and the generated _headers configuration to Pages Direct Upload on project vyra-workspace, production branch main. Record the SHA of the source checkpoint on feature/mvp. Exclude Functions and external bindings. No credentials are required in the deployed files. Confirm the deployment reports success, verify the canonical URL and deep links, and retain the last verified deployment for rollback. Do not replace this origin with an account-only version that makes local records inaccessible. Keep a way to access and export browser data before enabling a cloud migration. No automatic upload or migration is authorized.

The normal development and hosted builds use their existing adapters. Leave VITE_DEVICE_ONLY unset for those targets. The independent local account suite continues to exercise PostgreSQL ownership and linked writes. The browser edition has no public registration or cloud account data. Verify OAuth, storage, deletion and remaining launch gates separately before allowing hosted enrollment.

## GitHub pilot alongside the browser edition

The current pilot keeps the browser edition at the same origin. A tab that already has a browser workspace open can return to the landing screen with Close workspace. The GitHub option requires an invitation. Choosing it never imports IndexedDB data. The two storage adapters are separated by a full page load. The shared device warning still applies.

The hosted project has migrations 001 through 006. Only the specifically approved GitHub account may register. The admission row binds the lowercase invited email and immutable numeric GitHub provider ID. Provider metadata comes from Supabase Auth. An identity trigger checks auth.identities during signup. No invitation details belong in Git or the public site. Removing an invitation blocks new enrollments and does not remove an existing user. Keep providers other than GitHub and Email disabled and public enrollment closed. Do not grant a second invitation without explicit permission.

The pilot uses a Supabase Edge Function named vyra-account. Deploy the three files in supabase/functions/vyra-account together using the Deno import map. It uses the built-in Supabase server environment, with no administrative key in Pages or the browser. JWT verification is in the handler via Auth getUser before admin operations. The legacy gateway JWT check is disabled to support asymmetric signing. Do not remove the handler check. CORS accepts only https://vyra-workspace.pages.dev. Destructive requests require recent OAuth. The fallback Cloudflare Pages Function imports the same handler and is unused by the pilot.

With the project's public Supabase URL and publishable key in the ignored production env file, build and test in a subshell.

```sh
(
 export VITE_SITE_URL=https://vyra-workspace.pages.dev VITE_ENABLE_GITHUB=true VITE_ENABLE_GOOGLE=false VITE_ENABLE_EMAIL=true
 export VITE_BROWSER_OPTION=true VITE_DEVICE_ONLY=false VITE_EDGE_ACCOUNT=true
 npm run build && npm run test:release && node scripts/check-github.mjs && node scripts/check-device.mjs
)
```

Upload the public dist assets and _headers through Cloudflare Pages Direct Upload. Never include environment files or server code. The local callback check intercepts provider requests and tests PKCE, cancellation, retry and logout. Live provider authorization requires the invited account holder. Use only the official origin for sign-in. Use verified dual-mode deployment fb0e5b2c-b367-47b0-b3e8-ece1efcdf42f as the RELEASE-11 rollback target. A rollback does not delete browser or hosted data.
