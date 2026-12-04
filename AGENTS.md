# AGENTS.md — EverydayKit 2.0 Engineering Guidelines

## Project Identity
- **Product**: EverydayKit 2.0 ("One website. Every useful tool. Absolutely free.")
- **Target Scale**: 40 sectors, 1,000 unique functional tools before public launch.
- **Confirmed Stack**:
  - **Frontend**: HTML5, CSS3, Vanilla JavaScript (ES6+), Three.js, GSAP, Lucide Icons (plus existing QRCode.js preserved for QR tools).
  - **Infrastructure**: Cloudflare Pages (static delivery), Cloudflare Workers (owner/edge APIs), Cloudflare D1 (owner/catalog operational metadata), Cloudflare Access (Zero Trust owner authentication).
  - **Analytics**: Plausible Analytics (configurable integration; never silently replaced).
  - **Source Control**: GitHub.

## Non-Negotiable Rules
1. **Frontend Technology Constraints**:
   - Never introduce React, Vue, Angular, Next.js, Svelte, or external client-side UI frameworks.
   - Preserve all existing working v1.0 code (`js/logic/`, `js/tools/`, `js/components/`, `config/`, `tests/`).
   - Node.js is permitted only for build, generation, lint, and testing scripts — never as a runtime dependency on the deployed site.
2. **Zero Public Accounts & Free Access**:
   - Never add public registration, public login, user accounts, subscriptions, paywalls, or mandatory payments.
   - Every one of the 1,000 tools must remain 100% free and immediately accessible without login.
   - Authentication is strictly limited to the **Owner Dashboard** protected by **Cloudflare Access**.
3. **Client-Side First & Free-Tier Protection**:
   - All tool calculations, conversions, text processing, and generators must execute 100% client-side in the browser wherever possible.
   - Never route public static page loads or tool calculations through Cloudflare Workers (`_routes.json` must restrict Workers to `/api/*` and `/owner/*`) so static traffic stays on Cloudflare Pages' unlimited free bandwidth rather than exhausting the 100,000 req/day Workers Free Tier.
4. **Privacy, Analytics & Security**:
   - Plausible Analytics is the only approved analytics integration (`config/analytics-config.js`, disabled by default until configured). Never substitute another analytics provider without explicit owner approval.
   - Never transmit user-entered tool inputs, generated passwords, local tasks, or local notes to Workers, D1, or Plausible.
   - Never use `eval()`, `new Function()`, or unsafe `innerHTML` with user-controlled input. Always use `textContent` and safe DOM helpers (`js/utils/dom.js`).
   - Use `crypto.getRandomValues()` for passwords, UUIDs, and random generation.
   - Maintain strict CSP headers/meta tags compatible with configured self/Plausible origins (no inline `<script>` or inline `style=""` attributes).
   - Verify Cloudflare Access JWT (`Cf-Access-Jwt-Assertion`) on all `/api/owner/*` Worker routes.
5. **Design, 3D & Accessibility**:
   - Use CSS custom properties from `css/variables.css` and `css/themes.css`.
   - Mobile-first CSS supporting 320px–1920px+ with zero horizontal overflow.
   - Target WCAG 2.2 AA: semantic landmarks, visible focus states, accessible labels, and `prefers-reduced-motion` support.
   - Load Three.js and GSAP selectively only on pages that use 3D/hero visuals; never load Three.js on individual tool pages. Provide WebGL fallbacks.
6. **Scalability for 40 Sectors & 1,000 Tools**:
   - Avoid loading a giant monolithic 1,000-tool registry on every page. Use sharded per-sector manifests and lazy-loaded search indexes + dynamic per-tool ES module imports.
   - Every tool's pure calculation logic must live under `js/logic/` with unit tests under `tests/unit/`.
7. **Donations & Config**:
   - All optional donation placeholders live in `config/donation-config.js` (or owner-managed non-secret D1 config). Never collect card credentials directly.
8. **Cost & Verification Discipline**:
   - Target `$0/month` operational cost using Cloudflare free tiers. Document any paid or external infrastructure dependency transparently before implementation.
   - Run `npm test` after changes and never report unexecuted tests as passing.
   - Keep `docs/` synchronized with architecture and implementation decisions.
