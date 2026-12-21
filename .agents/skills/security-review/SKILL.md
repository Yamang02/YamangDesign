---
name: security-review
description: Use after a meaningful implementation slice or before merge when the diff touches untrusted input, authentication or authorization, filesystem operations, persistence, external processes or services, secrets, sensitive logging, deployment, or dependencies. Produces a security verdict; does not replace functional verification or completion evidence.
---

# Security Review

Own a security-focused verdict on the actual diff.

## Review

1. Read the authoritative design security requirements (from `security-threat-assessment`) when they exist, and the project's security conventions.
2. Inspect the diff and callers, not only changed lines.
3. Review applicable boundaries:
   - runtime validation at HTTP/API, IPC, CLI, and file input
   - authentication, per-resource authorization, session, CSRF/CORS, and output encoding
   - path root, traversal, symlink/junction, collision, and destructive-operation safety
   - query parameterization, transaction ordering, and recovery consistency
   - external command argument construction and resource bounds
   - outbound requests: SSRF, timeouts, response validation
   - remote data minimization, TLS, credentials, logs, and error disclosure
   - deployment identity, environment protection, and CI exposure
   - new dependency necessity, lockfile, maintenance, and severe vulnerabilities
4. Run available security/static scans relevant to the changed stack. Report unavailable tools rather than fabricating a pass.
5. Trace every threat-assessment requirement to code and evidence; flag silent omissions.

## Report

```markdown
## Security Review — [slice]

### Scope
[paths and boundaries]

### Findings
- Critical: exploitable loss, exposure, arbitrary access/execution, or recovery break
- Important: missing required defense or meaningful weakening
- Observation: non-blocking defense-in-depth

### Requirement trace
[requirement → implementation/evidence]

### Verdict
block | proceed after fixes | proceed
```

Use `receive-code-review-rigor` to process disputed findings. A security verdict is not proof that functional requirements or test suites pass; use `evidence-before-completion` for those claims.

## Done when

- Every security-relevant changed boundary was inspected.
- Findings cite concrete paths or symbols and have a disposition.
- The verdict scope and any unavailable scan are explicit.
