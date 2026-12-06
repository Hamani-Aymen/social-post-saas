# Security Policy

## Supported Versions

| Version | Supported |
| ------- | --------- |
| 0.1.x   | Yes       |
| < 0.1   | No        |

## Reporting a Vulnerability

**Do not open a public GitHub issue for security vulnerabilities.**

Use GitHub **Private vulnerability reporting** from the repository's **Security** tab → **Report a vulnerability**. Do not disclose vulnerabilities in public issues or discussions. If private reporting is unavailable to you, contact [Hamani Aymen](https://github.com/Hamani-Aymen) before sharing technical details publicly.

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
