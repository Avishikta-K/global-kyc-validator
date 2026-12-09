# Security Policy

## Privacy & Offline Execution

`global-kyc-validator` performs **100% local, offline validation**:

- Zero runtime dependencies.
- Zero network requests or telemetry.
- No PII or identity document numbers are ever logged, stored, or transmitted.

## Supported Versions

| Version | Supported |
| ------- | --------- |
| 1.x     | Yes       |

## Reporting a Vulnerability

If you discover a security vulnerability (such as a ReDoS-susceptible regular expression or a checksum bypass), please **do not** open a public issue.

Instead, report it privately via GitHub Security Advisories on the repository:
`https://github.com/Avishikta-K/global-kyc-validator/security/advisories/new`

Please include:
- A clear description of the issue and affected country/document rule.
- Minimal reproduction input or test case.
- Suggested fix, if available.

We aim to acknowledge reports within 48 hours and release a patch promptly once confirmed.

