---
name: secure-coding-checklist
description: Use during implementation when code handles untrusted input (HTTP/API, IPC, files, media), authentication or authorization, filesystem paths or destructive operations, persistence, external processes or services, secrets, sensitive logs, deployment, or new dependencies. Applies coding-time controls; does not perform final security review.
---

# Secure Coding Checklist

Apply only sections touched by the change. Ground controls in current source, the approved design's security requirements, and the project's security conventions.

## Boundary input

- Validate type, length, range, identifiers, enum membership, payload shape, and required relationships at the system boundary (HTTP/API, IPC, CLI, file import).
- Treat static types as compile-time help, not runtime validation of external data.
- Return stable errors without internal paths, SQL details, secrets, or stack traces.

## HTTP/API and browser

- Enforce authentication and per-resource authorization server-side; hiding an action in the UI is not authorization.
- Check CSRF, CORS, session cookies, XSS/HTML rendering, and upload bounds where applicable.
- Do not expose internal IDs, sensitive payloads, or secrets through public DTOs, logs, or client bundles.
- Apply rate/resource limits when an endpoint triggers expensive external or AI calls.

## Filesystem and media

- Resolve and validate paths against the intended root before move, delete, overwrite, or import.
- Account for symlinks/junctions, name collisions, partial copies, and cross-volume moves.
- Use recoverable or staged operations where the product contract requires recovery.
- Validate media size/type before expensive parsing; never trust an extension alone for security decisions.

## Persistence and cache

- Use parameterized queries and domain validation; retain transactional and relational invariants.
- Keep filesystem and database ordering consistent with the documented transaction/recovery contract.
- Plan schema changes for existing data, compatibility, and rollback/recovery (`database-schema-design`); do not silently discard data.
- Preserve the project's established port/adapter boundaries for caches and integrations.

## External process and network

- Pass process arguments as an argument array; do not construct shell command strings from input.
- Bound time, output, retries, and resource consumption where malformed input can hang work.
- Validate outbound responses; review SSRF and webhook authenticity where applicable.
- Minimize data sent to remote services and use TLS.

## Secrets and deployment

- Keep credentials in approved runtime/CI secret stores, never tracked files; redact them from logs and errors.
- Scope provider identities to least privilege and confirm protected environment/branch boundaries for release changes.
- Restrict sensitive CI outputs, artifacts, and failure messages.

## Dependencies

- Prefer existing capability.
- Inspect provenance, maintenance, and known severe vulnerabilities before adding a dependency.
- Update and preserve matching manifests and lockfiles.
- Use established libraries for security-sensitive parsing or cryptography.

## Done when

- Every applicable design-time security requirement is implemented or explicitly risk-accepted.
- Controls that cannot be exercised are documented.
- No introduced input, path, command, persistence, secret, or dependency hazard remains hidden.
- Final diff assessment is left to `security-review`; completion claims to `evidence-before-completion`.
