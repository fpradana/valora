# Cross-model context protocol
GitHub is canonical. Start with assigned branch and exact HEAD, AGENTS.md, current status and latest applicable handoff. Resolve discrepancies against source and commit evidence; do not assume the first historical heading is current. Preserve all mandatory project reading and QA requirements. Read only task-relevant source thereafter.

At each checkpoint update the existing current-status and handoff documents (CURRENT.md and HANDOFF.md) with: branch; tested source SHA; task and changed paths; invariants; exact test commands/counts/status; CI links and pending gates; blockers; next bounded task. Do not claim the documentation commit itself was tested if tests ran on an earlier SHA. Keep current summary under 80 lines where practical, archive history without deleting evidence. No secrets or real customer data.

Resume prompt: Read AGENTS.md, docs/ai/CONTEXT_PROTOCOL.md and the current status/latest applicable handoff. Verify assigned branch and HEAD. Continue only the next authorized task. Report mismatches before editing. Do not poll CI repeatedly.

RTK is optional: check command availability and version in the actual remote runtime; use explicit rtk commands only after verifying support and preserving raw evidence. No automatic downloads, hooks or credential forwarding. Cross-provider context is portable text, not shared inference cache; input tokens still apply.
