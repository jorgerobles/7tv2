# AI Agent Instructions — 7TV Project

## Verification Protocol

- **Unit tests + type-check are NOT sufficient** — runtime errors (e.g., `toIdSchema is not a function`) can pass both
- After any phase with UI changes, verify with **Chrome headless** (Puppeteer/Playwright)
  1. Start dev server
  2. Open the app and interact with changed components
  3. Check for console errors (runtime JS errors, failed API calls, React render errors)
  4. Confirm no "Uncaught runtime errors" overlay
