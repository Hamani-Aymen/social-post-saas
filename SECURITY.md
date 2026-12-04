# Security Policy

## Supported Versions

| Version | Supported |
| ------- | --------- |
| 0.1.x   | Yes       |
| < 0.1   | No        |

## Reporting a Vulnerability

**Do not open a public GitHub issue for security vulnerabilities.**

Prefer GitHub **Private vulnerability reporting** on this repository (Settings → Code security → Private vulnerability reporting). Enable that setting after the repo is public so reports have a private channel.

Include:

- Description of the issue
- Steps to reproduce
- Potential impact
- Suggested fix (if any)

### Response targets

- Acknowledgment: within a few business days when actively maintaining
- Fix timeline: depends on severity and available time

## Security practices (summary)

- JWT auth; secrets via environment variables (see `backend/.env.example`)
- DTO validation with Nest `ValidationPipe`
- Prisma parameterized queries
- Meta / Facebook tokens must never be committed
- Release Android builds require HTTPS API base URLs

More detail: [`docs/reference/security.md`](docs/reference/security.md).
