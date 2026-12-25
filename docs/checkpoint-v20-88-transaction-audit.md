# CP88 — Super Admin transaction workflow audit

Audited remaining Super Admin transaction workflow gaps across `src/domain.mjs`, `src/finance.mjs`, `src/permission-governance-v20.mjs`, and `src/permission-financial-reconciliation-v20.mjs`.

| Transaction workflow | Existing policy / invariant | CP88 decision |
|---|---|---|
| Independent review `REJECT` for eligible synthetic BNS/BNB | Uses shared `applyReviewDecision` (`t.creator !== actor`, `workflow === 'SUBMITTED'`, `review === 'PENDING'`, `payment === 'UNPAID'`, `physical !== 'HANDED_OVER'`). Atomically validates and releases BNS stock reservations (`reservationReleasePlan` + `releaseReservation`), sets `workflow: 'REJECTED'`, `review: 'REJECTED'`, `physical: 'RELEASED'` (for BNS), emits `REVIEW_DECISION` with `stock_movements`. Cash, ledger, and physical stock remain unchanged. | **IMPLEMENTED (existing-policy extension)** via `POST permissions/admin/review-reject-preview` and `PUT permissions/admin/review-reject` (keeping existing CP68 `review-preview` / `review` approval contract intact). |
| Multi-line / multi-leg / partial or mixed settlement | `permission-financial-reconciliation-v20.mjs` (`inspectEvidence`, `validMakerSettlement`) is intentionally scoped to single-line, single-leg full synthetic settlement. Partial/mixed settlement requires final accounting and reconciliation policy. | **DEFERRED (policy blocker)** — no new accounting or settlement formula invented. |
| TKM, representative, and imported transaction review | Explicitly reserved for Compliance / Manager reviewers under existing CP68 governance review eligibility rules. | **BLOCKED (boundary preserved)**. |
| Final journal posting, HPP, COA, correction execution | Journal remains `PENDING_POLICY`; correction approvals remain `APPROVED_PENDING_POLICY`. | **BLOCKED (policy pending)** — no final posting rules invented. |
| Real bank integration / external payment verification | Only synthetic `SIM-BANK:<code>` rehearsal clearing is permitted in development hold. | **BLOCKED (out of scope)**. |
| Independent Manager operational reconciliation | Manager-only route (`CP76`), requiring `accounting.approve` and independent maker (`t.creator !== manager`). | **BLOCKED for Super Admin (maker-checker preserved)**. |

## Safeguards preserved
- Independent review `REJECT` requires canonical active Super Admin, strict `creator !== actor` independence, eligible unpaid synthetic BNS/BNB (SELF, `COMPLETE_DEMO`, no TKM/import), current policy revision, transaction version, record hash, nonmutating reservation-release preview, snapshot binding, fresh password + unused MFA, and replay protection.
- Legacy `POST transactions/:id/review` retains Manager/Compliance role ceilings; governance sessions remain barred from ordinary routes.
