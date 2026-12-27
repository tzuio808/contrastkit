# Security Policy

## Reporting a vulnerability

Please do not publish exploitable security details in a public issue. Use GitHub's private vulnerability reporting feature for this repository when available, or contact the maintainers privately through their published GitHub profile.

Include the affected version, a clear description, reproduction steps, and potential impact. Do not include real credentials, private data, or another person's private files.

## Security design

- The core package has no runtime dependencies.
- Color values are parsed as data; they are never evaluated as code.
- The demo uses local browser APIs and makes no network requests beyond loading its own files from the local development server.
- User-provided text is inserted with `textContent`, not `innerHTML`.
- No analytics, telemetry, tracking pixels, API keys, or upload endpoints are included.

These practices reduce risk but are not a guarantee of security. Applications integrating ContrastKit remain responsible for their own input handling, hosting, and security policies.
