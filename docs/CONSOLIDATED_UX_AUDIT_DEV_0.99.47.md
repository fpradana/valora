# Consolidated UX audit — DEV 0.99.47 (first pass)

Source baseline: DEV 0.99.46 ZIP, synthetic sandbox. This is a source-level consolidation, not full browser UAT. `COMPONENT_FORM_INVENTORY_DEV_0.99.47.csv` inventories all 23 JSX component files by lexical counts. Counts are leads for manual verification, not measurements of required-field coverage; generated controls, conditional fields, and child composition need runtime examination.

| Domain | Existing source reviewed / relevant component | Finding or residual risk | Disposition |
|---|---|---|---|
| Workspace, login and shared form | valora, workspace-editors, ui, navigation-guard | Shared field marker, inline errors, form summary and guard exist; History API instead of native router transitions | Retained; actual keyboard/focus and route transitions need browser QA |
| Transaction wizard | exchange-wizard | Customer and representative reads automatic; scoped lifecycle; selection and allocation have separate validation | Retained; five-stage actual rendering and data transition pending |
| Transaction detail and invoice | transaction-workspace, customer-context, underlying | Underlying editor was not registered with guard; list read and action failures shared file error | Fixed below; some detail mutation/refresh paths still need audit |
| Import transaction | operations | Selected file and consent not protected from leaving workspace; acknowledged preview left local file/consent | Guard integrated; local inputs cleared after acknowledged preview. Import post-write reload presentation still needs further recovery review |
| Customer | customer-workspace, customer-import, product10 | CIF import protected, directory automatic; standalone synthetic KYC document editor still not fully protected | Pending dedicated editor audit |
| Journal and review | journal-worklist, directory-feedback | Structured filters persisted; private text deliberately excluded; read error preserves committed data | Retained; browser verification pending |
| Compliance and KYC review | compliance | Independent decision gating, local list filters; no server-side pagination for all collections | Retained; scale and action dialog audit pending |
| Rates, stock, cash, monitoring | operations18, finance, product11 | Tab data reads, stock count editor guard; monitoring period explicitly required | Retained; route filter persistence, monitoring result validation and custom financial dialogs pending |
| Reports and admin | operations, product10, command-reconciliation | Catalog default loaded, report preview explicit, legal read scoped | Retained; snapshot history full collection, admin filter URL and custom editor audit pending |
| Command recovery | mutation-recovery, command-reconciliation | Recovery scoped to tab; server reconciliation separate | Retained; cross-tab and PG concurrent behavior pending |

## Findings closed in this checkpoint
1. Register import editor with the existing guard. File and consent mark local editor dirty. Once preview POST is acknowledged, clear file and consent and reset validation; existing stored batch remains addressable. No new POST or change to import service.
2. Underlying metadata now uses `useScopedRead` with transaction-specific validator; reject malformed data, duplicate ids, unexpected content, mismatched transaction and invalid metadata. Distinct loading, genuinely empty and failure states. Read retry only triggers GET.
3. File-specific validation attaches to upload field; read, authorization, stale version, duplicate, and unknown-outcome errors are action-level. Underlying save disabled while metadata is loading or invalid. After acknowledged POST clear editor, display success and refresh independently; retain success if GET fails.
4. Register underlying editor with guard; pass guard through detail and explicit navigation gates through resume draft, archive form opening and related transaction history navigation. Existing back buttons and sidebar already invoke workspace guard. Confirm-before-archive only protects unsaved local input; does not authorize archive. Current detail component keyed on transaction/version for underlying panel.

## Verification limits
No full audit sign-off: 188 SINTA steps and FR/DG traceability require exact source-document comparison. No actual Next build, React browser run, PostgreSQL, formal UAT, or independent security audit in this increment. Shared UI Chromium regression is representative markup, not the React application. Required markers/inline errors on all custom forms and native router transitions remain open. No production use or actual regulator reporting.
