# VYRA privacy and terms launch review

This review compares the published pages with the current app. On 15 December 2026 the owner selected India as the only intended launch market and took responsibility for requests through the published support email. The public site is not geographically restricted. Registration remains private. This document records technical findings and outstanding legal decisions.

| Area | What the app and published pages cover |
| --- | --- |
| Account data and providers | The privacy page identifies GitHub sign-in, email and account identity, Supabase for hosted records and photos, the Tokyo database region and Cloudflare for website delivery. Verify actual provider regions, logs and retention before making more specific claims. |
| Browser data | The policy describes the separate browser-only workspace and shared browser risk. IndexedDB stores the workspace. Local storage remembers theme and motion settings, and session storage tracks browser workspace access. Cloud sign-in also maintains a browser session. |
| Photo processing and assistance | The source runs photo cutout and OCR in the browser. The published policy distinguishes those from hosted saving and says VYRA does not send records to a generative AI provider or use advertising trackers. |
| Access and correction | Settings offers profile editing and a JSON export. Entries can be edited. The privacy page gives the support email for privacy requests and access issues. The owner handles requests concerning details that cannot be edited in the app. |
| Deletion and retention | The privacy page explains account and browser deletion, repeat sign-in, and separate provider records. A live account deletion was verified. Provider log and backup retention, and how a future restore would respect prior deletions, remain to be confirmed before the operator promises specific retention periods. |
| Eligibility and support | The Terms and signup describe the beta as 18+. Eligibility is disclosed in the UI. The app has no age verification workflow. The published terms cover sensitive credentials, permissible use, availability, backups, wellness and financial record keeping, and the support address. |

For the jurisdiction review, confirm the operator’s legal status, provider agreements, and any applicable notice, consent, retention, grievance and incident obligations under India's Digital Personal Data Protection framework and other applicable laws. Verify current obligations and effective dates from official sources. This comparison does not establish legal compliance or publish new commitments.

## India launch planning · 15 December 2026

The [commencement notification G.S.R. 843(E)](https://www.meity.gov.in/static/uploads/2025/11/c56ceae6c383460ca69577428d36828b.pdf) phases in the Act. Its one-year provisions include section 6(9) on consent managers. The main processing and individual rights provisions in paragraph (c) have an 18-month lead time from November 2025, placing that phase in May 2027. [Final Rules, rule 1](https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf) assigns the same 18-month period to rules 3 and 5–16. Recheck amendments and currently applicable law with counsel before opening enrollment. The schedule alone cannot establish permission to launch.

| Evidence needed from operator | Current gap and verification |
| --- | --- |
| Identity, territories and processing purposes | The owner handles support for India. Confirm legal entity status and processor terms for the flows below. Tokyo is the production database region. Use synthetic fixtures only for the separate European recovery project. |
| Notice and individual requests | Against rules 3 and 14, review the notice for itemised data and purposes, routes for withdrawal where consent applies, rights requests and complaints. Publish a reviewed response period once applicability is confirmed. Test correction of provider-supplied details and withdrawal separately from deleting a workspace. |
| Safeguards and incidents | Review processor agreements, log access, backup retention, deletion after restore and responsibility for notifications under rules 6–8. Rehearse escalation without real user data. Document how eligibility is handled if a minor attempts registration. |

These are review items for the operator. No public policy text, retention period or legal undertaking changed.

## India operator review · RELEASE-12

| Flow | Purpose and location | Evidence still needed |
| --- | --- | --- |
| GitHub identity, account email and session | GitHub and Supabase authenticate members. Supabase now also handles requested email links for existing accounts. The browser retains the session. | Confirm mail delivery provider and log retention. Explain the optional link and the separate GitHub requirement for deletion in the next policy revision. |
| Entries and optimized photos | Supabase stores private records in the Tokyo project and images in its private bucket. Browser OCR and cutout precede a save. | Confirm object location, processing agreements, transfer conditions, retention and deletion across backups. |
| Browser edition and exports | A device profile holds entries and media. Exports are plaintext files under the member’s control. | Confirm the member understands that cloud deletion cannot erase independently downloaded files. Never request a complete export for support. |
| Delivery and diagnostics | Cloudflare serves public assets. Supabase handles application requests. | Obtain actual provider log categories, location, access controls and deletion schedules. Database location alone cannot establish log location. |

### Decisions before broader enrollment

- Review the [2011 SPDI Rules](https://meity.gov.in/sites/upload_files/dit/files/GSR313E_10511%281%29.pdf), especially rules 3–8, with counsel. Determine whether the operator is covered and which optional records contain regulated health or financial information. If covered, confirm collection notice, consent, correction, retention, withdrawal, overseas transfer safeguards and grievance officer publication. Rule 5(9) sets a one-month grievance period for covered operators. Do not assume all personal budget entries are payment credentials.
- Check coverage under the [CERT-In directions of 28 April 2022](https://www.cert-in.org.in/PDF/CERT-In_Directions_70B_28.04.2022.pdf), paragraphs ii–iv and Annexure I. If applicable, prepare for six-hour reporting of listed incidents from notice, a designated contact and 180 days of secure ICT logs under the Indian jurisdiction requirement. Verify current clarifications and provider support before promising compliance. Do not add sensitive content to logs.
- Record the intended market separately from any access restriction. The 50-member switch does not check location or age. Keep manual invitations until eligibility, notices and broader access are approved.

### Support and incident procedure

1. The owner monitors the contact published at /privacy. Record only receipt time, category, status and a reference. Never ask for a sign-in link, password, token, financial credentials or an entire workspace.
2. For access, correction or deletion, verify ownership through the existing authenticated workflow. Direct members to Settings for export and deletion. Route GitHub identity corrections to GitHub. Escalate lost access privately without bypassing authentication.
3. For withdrawal or retention questions, distinguish local and hosted data. Document the affected processing, action taken and any required retention. Before a restore goes live, reconcile deletions made after the backup and verify removed accounts and objects remain removed.
4. For suspected exposure, record the time noticed, restrict affected operations, preserve minimal evidence and assess reporting deadlines immediately. Coordinate with the relevant provider. Do not wait for full root cause analysis before assessing time-sensitive notices.
5. Record the resolution and inform the requester through a verified channel. Review overdue cases and delete unnecessary case data under the approved retention schedule.

This is an internal operating checklist. No legal sign-off, provider retention guarantee, public response promise or geographic access control is implied.
