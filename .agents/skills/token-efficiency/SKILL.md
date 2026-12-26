---
name: token-efficiency
description: Bound context and minimize redundant inference without sacrificing correctness.
---
# Context discipline
Trigger for all coding tasks.
Use a concise task contract: goal, scope, invariants, acceptance tests, constraints. Load only relevant skills. Use indexed paths and dependency hints as advisory; inspect actual source and direct callers before changing contracts. Never treat lexical ranking as authority or edit permission.
Start with targeted symbols and nearby lines; expand when evidence is incomplete. Read full functions and relevant tests before editing. Avoid generated files, lockfiles, historical reports and repeated logs unless directly relevant. Never include secrets.
Reserve context for system instructions, repository map, conversation, edits and output. Use 8K/16K/32K as provisional tiers; check actual runtime context and prompt counts. Byte estimates are not measured tokens. If required evidence exceeds budget, split the task rather than truncate invariants.
Keep retry feedback to failure reason, relevant evidence and required correction. Do not repeat entire history. Stop after bounded retries; report blocker. Do not omit required checks to save tokens.
Acceptance: record actual prompt/eval counts and elapsed time when available, files read, retry count and independent test outcome. Compare equivalent tasks and settings; never claim savings from file count alone.
