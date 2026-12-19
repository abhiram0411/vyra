# YourVerse

[Open the deployed beta on Cloudflare Pages](https://vyra-workspace.pages.dev) · The invited owner can choose **Sign in → Continue with GitHub**. **Use this browser** keeps a separate workspace in the current browser profile. Export a backup before clearing site data. Public enrollment is closed.

YourVerse is an invitation-only personal organizer built with React 19, Vite, PostgreSQL and Supabase. The development app works without cloud credentials. The account build uses Supabase OAuth and never enables development passwords. The [browser edition](docs/release.md#browser-edition-on-cloudflare-pages) keeps records on a personal device without an account.

## Local development on a cloud machine

Use Node 24 and npm. Run `npm ci`, then `npm run dev -- --host 127.0.0.1`. Use a test email and a unique test password of 12–128 characters. No email is sent. The local PostgreSQL data directory is `.local/vyra`, excluded from Git and the Vite file server. Set `VYRA_DB=memory://` for an isolated, temporary database. Use a separate data directory per server. Development accounts, sessions and photos stay on that machine. Store test data only.

When serving in an authenticated Codex Cloud preview, bind to 0.0.0.0 on the assigned HTTP port. For a different cloud machine, provide its exact preview hostname using Vite's `__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS` environment variable. Do not expose Vite publicly.

## Verification

- `npm run check` runs a credential-pattern scan, ESLint, Vitest, strict type checking, a production build, the offline and bundle checks, and Playwright. Use system Chromium or install the matching Playwright Chromium. Ports 4173 and 4174 must be free.
- `npm audit` checks the lockfile against the npm registry. Check the current advisory report before release.
- `npm run build` emits `dist/` with the manifest, service worker, restrictive headers, static assets and dependency notices. `npm run preview` serves that bundle only. The development API and Cloudflare Functions do not run in Vite Preview.
- For hosted login, deployment, account deletion, backup, and security checks see [the release runbook](docs/release.md).

See [the brief](VYRA.md), [progress](docs/agent-progress.md), [design evidence](docs/design.md), [QA evidence](docs/quality.md) and [notices](THIRD_PARTY_NOTICES.md). This branch contains the YourVerse rebrand. The deployed site and historical handoffs retain the earlier name until a release. The original service identifiers and storage keys remain compatible. See [the pilot release](docs/release.md#github-pilot-alongside-the-browser-edition) for the current sign-in scope.
