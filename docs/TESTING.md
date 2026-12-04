# EverydayKit — Testing Strategy

## Automated Test Suite
Executed via Node.js built-in test runner (`node --test`):
- **Unit Tests (`tests/unit/`)**:
  - `calculators.test.js`: Basic calculator parser (precedence, decimals, division by zero), percentage modes, age (leap years, future date rejection), date difference (inclusive/exclusive), discount.
  - `finance.test.js`: Loan EMI & amortization sums, GST add/remove precision, salary conversions & deductions, savings compound growth, tip split.
  - `text.test.js`: Word/sentence/paragraph counts, character counts with/without spaces, case conversions, duplicate line removal, text formatting.
  - `generators.test.js`: Password entropy/character class guarantees, UUID v4 format compliance, random number range & integer/decimal validation, QR payload builders (URL, email, phone, Wi-Fi escaping).
  - `developer.test.js`: JSON format/minify/error reporting, Base64 UTF-8 roundtrip & invalid input handling, URL encode/decode, Unix seconds/ms timestamp conversions, Regex matching & ReDoS guard.
  - `conversion.test.js`: Fuel cost (one-way & return), distance, weight, temperature (C/F/K precision & absolute zero guard), length conversions.
  - `productivity.test.js`: To-do state transitions, Pomodoro/Countdown time formatting, Stopwatch lap deltas, Daily Notes serialization.
- **Integration Tests (`tests/integration/`)**:
  - `registry-and-pages.test.js`: Verifies all 34 tools exist in `tool-registry.js`, every HTML file exists on disk, SEO tags & CSP meta exist on every page, sitemap covers all pages, and `safeStorage` handles quota/unavailable storage errors.
- **Manual QA Checklist (`tests/manual-test-checklist.md`)**:
  - Responsive checks at 320px, 375px, 430px, 768px, 1024px, 1440px, 1920px.
  - Keyboard navigation, screen-reader announcements, WebGL fallback, and browser history checks.
