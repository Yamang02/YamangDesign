---
name: dev-documentation-governance
description: Use when creating, moving, or materially updating the project's durable technical (Dev SSOT) documents, syncing them during Epic/Brief closeout, or deciding whether technical material belongs in active Dev docs.
---

# Dev Documentation Governance

Read the documentation router the consumer `AGENTS.md` identifies, the Dev SSOT index, and the relevant existing authority before editing. The project owns its document paths, Kind directories, and header format; this skill owns the boundary and change discipline.

## Document boundary

- Product meaning, behavior and experience promises → Product SSOT.
- Technical boundaries, owners, invariant contracts, architecture and conventions → Dev SSOT.
- Active planning, status and execution evidence → workflow/Epic/Brief locations.
- Decision rationale not reconstructable from current SSOT/code → the project's decision log, when it keeps one.
- Historical evidence → existing archives or VCS history.
- Current implementation, source paths, use cases, routes, adapters → code.

Do not recreate capability ledgers, As-Is inventories, or other manually synchronized current-state maps.

Dated snapshots, one-shot investigations, migration logs, and generated inventories are not active Dev docs. Route historical material to the archive or keep it only in VCS history.

## Structure

When the project classifies Dev docs by Kind (for example architecture, contracts, guides, runbooks, reference) or requires a document header, follow its index and keep the declared Kind consistent with the document's location. Do not introduce a classification the project has not adopted.

Legacy or transitional documentation areas stay in place until individually audited. Do not delete them en masse or silently replace them with empty docs.

## Moving files

1. Identify the canonical owner and inspect inbound links.
2. Move the file to its correct location.
3. Update or remove active links to the old path, including references from installed skills and `AGENTS.md`.
4. Update the relevant README/index.
5. Check meaning against code.
6. Run the project's documentation checks when it declares them. Do not claim a check script exists unless the manifest actually declares it.

## Verification

Check edited Markdown links and anchors, document router destinations, duplicated or conflicting normative statements, and relevant application checks when contracts change.

## Done when

The changed subject has one clear canonical owner, references resolve, claims are grounded in current code or approved decisions, outdated duplicates are removed or explicitly marked transitional, and no active document or skill depends on retired paths.
