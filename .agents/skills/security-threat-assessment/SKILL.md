---
name: security-threat-assessment
description: Use during design when a change introduces or alters a trust boundary such as untrusted HTTP/API or IPC input, authentication or authorization, filesystem move/delete/import, persistence, external processes or network services, secrets, or sensitive data. Produces security acceptance requirements; does not review implementation.
---

# Security Threat Assessment

Own design-time security requirements before implementation Tasks are written.

## Assess

1. List assets that can be lost, exposed, corrupted, or executed: user and business data, files, credentials, sessions, paths, private metadata.
2. Draw only the changed trust boundaries, for example:
   - client/UI → API, command, or IPC handler
   - handler/application → filesystem or database
   - application → external process
   - application → remote service or provider
   - operator/CI → deployment environment
3. For each boundary, identify untrusted inputs, attacker or accident capability, failure impact, and recovery path.
4. Check applicable threats:
   - missing authentication, broken per-resource authorization, session fixation, CSRF
   - injection (query, command/argument, HTML/script)
   - path traversal, symlink/junction escape, wrong-root deletion or overwrite
   - malformed or oversized input causing resource exhaustion
   - partial file/DB state after interruption
   - sensitive values in logs, errors, config, client bundles, or generated artifacts
   - SSRF, unauthorized remote access, or excessive external data disclosure
   - over-privileged deployment identity or exposed CI secrets
   - vulnerable or unnecessary dependency
5. Convert mitigations into observable acceptance requirements in the approved design artifact.

## Output

Use a compact table:

| Boundary/asset | Threat | Required control | Acceptance evidence |
|----------------|--------|------------------|---------------------|

Mark non-applicable categories instead of inventing controls the system does not need (for example web authentication, CORS, or rate limiting for a local-only flow).

## Boundaries

- `creative-design-brainstorm` owns the product/architecture choice.
- `implementation-plan-authoring` turns accepted controls into Tasks.
- `secure-coding-checklist` applies controls during code changes.
- `security-review` verifies the resulting diff.

## Done when

- Every changed trust boundary and material asset has a control or an explicit accepted risk.
- Controls are stated as implementation acceptance conditions, not generic advice.
