# EverydayKit — Product & Technical Requirements

## 1. Functional Requirements
### Global Platform Features
- **Navigation**: Responsive header (Logo, Home, All Tools, Categories, Favorites, About, Theme Toggle, Global Search trigger/field) and structured footer (Brand intro, Popular tools, Categories, About, Privacy Policy, Contact, Support Us, Copyright).
- **Global Search**: Real-time filtering by tool name, description, category, and keywords; keyboard navigation (`/` or `Ctrl+K` shortcut, Arrow keys, `Escape` to close); clear empty state.
- **Favorites**: Persist favorite tool IDs in `localStorage`; toggle from cards or tool pages; dedicated `pages/favorites.html`.
- **Recently Used**: Track recently opened tools locally with clear-history action.
- **Theme System**: Light, Dark, and System preference detection with pre-paint application (no flash of unstyled theme) and local persistence.
- **Share**: Web Share API on supported browsers with automatic clipboard copy fallback.
- **404 & Routing**: Dedicated `404.html` and clean navigation across root, `pages/`, and `tools/<category>/` without broken relative links.

### Tool Suite (34 Required Tools)
All 34 tools specified in the product brief must be independently functional, validate inputs, display helpful error messages, provide examples and usage instructions, support clear/copy/download actions where applicable, and link to related tools.

### Donations & Information Pages
- **Support Us (`pages/support.html`)**: Clearly voluntary donations; suggested amounts (₹10, ₹50, ₹100, ₹250, Custom); configurable placeholders in `config/donation-config.js` for UPI, Buy Me a Coffee, and Razorpay link. No direct card collection.
- **About (`pages/about.html`)**, **Privacy (`pages/privacy.html`)**, **Contact (`pages/contact.html`)**, **All Tools (`pages/all-tools.html`)**, **Favorites (`pages/favorites.html`)**.

## 2. Non-Functional Requirements
- **Technology**: HTML5, CSS3, Vanilla ES6+ JS, Three.js (homepage hero only), GSAP (selective animations), Lucide Icons, QRCode library, Browser `localStorage`. No React/Vue/Angular/Next.js/backend/database.
- **Security**: Strict CSP without `unsafe-inline` scripts, no `eval`/`new Function`, XSS-safe DOM rendering (`textContent`), Web Crypto API for random generation, ReDoS safeguards in Regex Tester, safe external links (`rel="noopener noreferrer"`).
- **Accessibility**: WCAG 2.2 AA target — semantic HTML, keyboard operability, visible focus states, contrast ≥ 4.5:1, `prefers-reduced-motion` support, `aria-live` announcements for dynamic feedback.
- **Responsive Design**: Mobile-first from 320px to 1920px+ with zero horizontal overflow.
- **SEO**: Unique `<title>`, `<meta name="description">`, canonical URLs, Open Graph tags, `robots.txt`, `sitemap.xml`, `manifest.webmanifest`.

## 3. Identified Risks & Mitigations
| Risk | Impact | Mitigation |
| :--- | :--- | :--- |
| Relative path breakage across nested pages (`/`, `/pages/`, `/tools/cat/`) | Broken CSS/JS/links on subpath hosting (e.g., GitHub Pages) | Resolve all asset/page URLs dynamically via `data-root` on `<html>` + `site-config.js` helper |
| ReDoS (catastrophic backtracking) in Regex Tester | Browser tab freeze on malicious/bad regex | Bound input length, detect nested quantifiers heuristic warning, and execute with chunk/iteration safety |
| WebGL unavailability or low-end mobile GPU | Broken homepage hero or poor LCP | Graceful CSS/SVG fallback when WebGL fails or `prefers-reduced-motion` is enabled; lazy-init Three.js |
| `localStorage` disabled or quota exceeded | Uncaught runtime exceptions in tools/theme/favorites | Wrap all storage access in `safeStorage` (`js/storage.js`) with in-memory fallback and user-friendly quota warnings |
| Inaccurate financial/tax assumptions | Misleading users | Display explicit assumption banners and disclaimers on all financial tools |
