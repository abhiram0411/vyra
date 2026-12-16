# Daylo v3 · Branch execution contract

The owner authorized implementation and verification on `feature/ui-redesign` only. Use the [work orders](VYRA_v3_UI_UX_Redesign_and_MVP_Plan.md) together with VYRA.md §17. The progress log is the queue. A running Codex session coordinates native delegation. No new service, paid call, scheduler or CI assumption.

| Role | Input | Decision | Required handoff |
| --- | --- | --- | --- |
| A1 lead | Latest handoff, progress, baseline, reviewed lessons and v3 work orders | Pick the first unblocked user journey. Assign disjoint files. Keep shared contracts, data logic and integration. | Send A2 the task, interface, file list, motion limits and acceptance. Give A3 the same criteria, diff and prior failure cases. |
| A2 design | Work order, existing assets, component APIs and viewport evidence | Reuse the working controls. Choose static, CSS, Motion, GSAP or the existing lazy mesh. | Return working presentation, fallback, changed paths and test notes to A1 and A3. |
| A3 quality | Criteria, diff, screenshots, test results and last defect | Classify pass, blocked or reproducible failure by impact. | Return an independent verdict where possible, exact command, minimal case, regression assertion and release blockers to A1. Never approve unrun checks. |

## Run until a stop condition

1. Read the latest branch and compare the remote head with the last checkpoint. Inspect dirty paths. Preserve other work and isolate the motion draft. Resume the first unfinished acceptance criterion. Never repeat an already confirmed side effect.
2. Take one integration slice. At most two implementation tasks may run on disjoint files. A3 owns new regression tests. Transfer file ownership explicitly for repairs. Respect the Sol development and Astra repair handoff when available. Record actual execution mode.
3. For D00 capture a disposable baseline. D01 maps and compares the six screens. D02–D04 deliver the shell, Capture journey, landing and ink. D05–D08 cover module proofs. D09 requires every M01–M16 proof and C01–C22 review with fallback evidence. Treat gaps as open work. D10 needs separate approval of the exact candidate.
4. Run targeted tests first. At integration use Node 24, lockfile install, npm run check, npm audit, offline provider cases and the appropriate runbook simulations. Keep all existing test assertions. Check asset hashes and review the diff for migrations, adapters, session handling, policy, deployment and cache changes. Keep signup closed. Lab results never count as hosted or physical device proof.
5. Record each handoff in docs/agent-progress.md with task, role, status, branch, base, changed paths, contract and data impact, assumptions, command outcomes including skips, sanitized evidence, remaining risks, quota, repair count, rollback and next action. Update PROJECT_HANDOFF.md at major milestones. Commit the reviewed tree on the feature branch, verify remote parent and tree, advance without force and read back the SHA. Record that SHA in the next entry.
6. Continue without routine owner prompts while there is safe authorized work and runtime. If interrupted, recheck the branch, receipts and tests before resuming. No automatic restart is assumed. Finish branch work with a verified private candidate, outstanding evidence and rollback reference. Never merge, deploy, open registration or change live records as part of this branch task.

## Recovery and learning

| Event | Automatic response |
| --- | --- |
| Logic, a11y, visual or build regression | Reproduce, assign the smallest repair to the file owner, add a regression, rerun the narrow check then integration. After two unsuccessful repairs retain the reproducer and block the slice. |
| Auth, ownership, data or policy regression | Stop integration immediately. Isolate the candidate, preserve known-good code, recheck with disposable accounts. Never weaken a policy, test or budget. |
| Unknown write result | Read back authoritative state before any retry. Reuse the same intent only when safe. Never blindly repeat a purchase, deletion or push. |
| Stale base or overlapping paths | Stop conflicting writes. Inspect changes, reconcile, invalidate the old verdict and retest. |
| Timeout, provider outage or rate limit | Respect Retry-After. At most two delayed retries for safe reads. Use manual/local fallbacks. Missing permissions or quota block only dependent work. Checkpoint before stopping. |
| Motion overload, context loss or OS reduction | Settle immediately, keep the poster, accessible controls and draft. Test the fallback. |

After every verified slice A3 tags the defect and compares first-pass outcomes, attempts, recurring failures and measured bundle sizes. A1 records cause → preventive check → before/after evidence. Run previously failing checks first on similar work. Promote repeated fixes only through reviewed tests or a playbook change, revert if results worsen. Never train on private data, relax gates or change permissions automatically.
