# EverydayKit 2.0 — System Architecture

## 1. Architectural Overview
EverydayKit 2.0 scales the platform to **40 sectors and 1,000 unique browser-local tools** while adding a **Cloudflare Access–protected Owner Dashboard** backed by **Cloudflare Workers** and **Cloudflare D1**, preserving **100% static delivery** for all public tools.

```
                        +----------------------------------+
                        |         GitHub Repository        |
                        |  (Source, Generator, Unit Tests) |
                        +----------------+-----------------+
                                         | git push / CI build
                                         v
+--------------------+  static  +--------+-------------------------+
| Public Visitors    +--------->+ Cloudflare Pages (Static Edge)   |
| (No login, 1,000   |  HTML/JS | - index.html (Three.js + GSAP)   |
|  client-side tools)|          | - 40 sector pages                |
+---------+----------+          | - 1,000 static tool HTML pages   |
          |                     | - Sharded JSON manifests & JS    |
          | optional            +--------+-------------------------+
          | pageviews                    | _routes.json (only /owner/* & /api/*)
          v                              v
+--------------------+          +--------+-------------------------+
| Plausible Analytics|          | Cloudflare Access (Zero Trust)   |
| (Configurable:     |          | - Protects /owner/* & /api/owner/*
|  Cloud or CE VPS)  |          +--------+-------------------------+
+--------------------+                   | Verified Cf-Access-Jwt-Assertion
                                         v
                                +--------+-------------------------+
                                | Cloudflare Workers (Edge API)    |
                                | - Owner catalog & health CRUD    |
                                | - Optional feedback / D1 queries |
                                +--------+-------------------------+
                                         |
                                         v
                                +--------+-------------------------+
                                | Cloudflare D1 (SQLite Edge DB)   |
                                | - Sectors/tools metadata         |
                                | - Owner settings & audit log     |
                                +----------------------------------+
```

## 2. Preserved Frontend Architecture (v1.0 -> v2.0)
All existing v1.0 frontend patterns and code remain intact:
- **Zero UI Frameworks**: Pure HTML5, CSS3 custom properties, and Vanilla ES6+ JavaScript modules.
- **Pure Logic vs. DOM Separation**:
  - `js/logic/<sector>.js`: Pure, deterministic, zero-DOM calculation/transformation functions tested in `tests/unit/`.
  - `js/tools/<sector>/<tool-id>.js`: Lightweight UI controller lazy-loaded only on that tool's page.
- **Selective 3D & Motion**:
  - Three.js (`assets/vendor/three.module.min.js`) and GSAP (`assets/vendor/gsap.esm.js`) load **only** on the homepage/hub hero when WebGL is available and `prefers-reduced-motion` is off.
  - Individual tool pages never load Three.js, preserving fast LCP and INP.
- **Local User State**:
  - Theme preference, favorites, recent tools, to-do tasks, and daily notes remain stored locally in browser `localStorage` via `js/storage.js` (`safeStorage`), never uploaded to D1.

## 3. Scaling Strategy for 40 Sectors & 1,000 Tools
Loading a single JavaScript file containing 1,000 tool objects on every page load would inflate initial bundle size and parse time. EverydayKit 2.0 solves this with **sharded static manifests**:

1. **Build-Time Static Generation (`scripts/generate-tool-pages.mjs`)**:
   - Reads modular sector definitions from `config/sectors/*.js` (40 sector files, ~25 tools per sector).
   - Emits:
     - **40 Sector Landing Pages**: `sectors/<sector-slug>.html`
     - **1,000 SEO Tool Pages**: `tools/<sector-slug>/<tool-slug>.html`
     - **Compact Sector Index**: `assets/data/sectors-index.json` (~6 KB, loaded on homepage/nav)
     - **40 Per-Sector Tool Manifests**: `assets/data/sectors/<sector-slug>.json` (~4–6 KB each, loaded on sector browse)
     - **Compact Global Search Index**: `assets/data/search-index.json` (lazy-fetched **only** when the user opens search or types in the search box; ~120–160 KB uncompressed, ~25–35 KB Brotli-compressed by Cloudflare).
     - **Sharded Sitemaps**: `sitemap.xml` (sitemap index) referencing `sitemaps/sitemap-core.xml` and per-sector sitemaps to stay readable and search-engine compliant.
2. **Cloudflare Pages Deployment Footprint**:
   - ~1,050–1,250 static files total, well below Cloudflare Pages' **20,000 files/deployment** hard limit.
   - Served with unlimited free static bandwidth and zero Worker invocations per pageview.

## 4. Infrastructure & Backend Architecture (Cloudflare Free Tier)
### 4.1 Routing Isolation (`_routes.json`)
To protect the Cloudflare Workers **100,000 requests/day** free-tier limit:
```json
{
  "version": 1,
  "include": ["/api/*", "/owner/*"],
  "exclude": ["/assets/*", "/css/*", "/js/*", "/tools/*", "/sectors/*", "/pages/*"]
}
```
Public visitors browsing the 1,000 tools never trigger a Worker invocation.

### 4.2 Cloudflare Access (Protected Owner Dashboard)
- Protects `/owner/*` and `/api/owner/*` at the edge before requests reach Pages/Workers.
- Uses Cloudflare Zero Trust Free Tier (up to 50 users/month; owner needs 1 seat).
- Workers validate the `Cf-Access-Jwt-Assertion` header against the team's Cloudflare Access JWKS endpoint (`https://<team>.cloudflareaccess.com/cdn-cgi/access/certs`) — defense-in-depth so direct `*.workers.dev` URLs cannot bypass Access.

### 4.3 Cloudflare Workers (`workers/`)
Minimal ES module Worker endpoints:
- `GET /api/owner/overview`: Returns tool/sector catalog counts, D1 health, and optional feedback queue summary.
- `GET/PUT /api/owner/catalog`: Manage tool visibility flags, maintenance notices, or sector metadata stored in D1.
- `GET/PUT /api/owner/config`: Manage non-secret platform config (e.g., donation display metadata, announcements).
- `POST /api/feedback` (optional public endpoint, rate-limited/validated): Stores anonymous bug reports or tool requests in D1 without requiring user accounts.

### 4.4 Cloudflare D1 Schema (Operational Metadata Only)
D1 (SQLite) stores **only** platform operational data — never user accounts, passwords, or public tool inputs:
- `sectors`: `id`, `slug`, `name`, `description`, `icon`, `sort_order`, `is_active`
- `tools`: `id`, `sector_id`, `slug`, `name`, `status` (`active` | `maintenance`), `is_popular`, `updated_at`
- `feedback_submissions`: `id`, `tool_id`, `topic`, `message`, `status`, `created_at`
- `site_settings`: `key`, `value_json`, `updated_at`

## 5. Security Boundaries
- Public routes remain 100% static with strict CSP (`default-src 'self'; script-src 'self'; ...`), zero cookies, and zero auth tokens.
- Owner routes verify Cloudflare Access JWTs cryptographically in the Worker (`crypto.subtle`) and reject unauthenticated requests with `401`/`403`.
- All D1 queries use parameterized prepared statements (`db.prepare(...).bind(...)`) to prevent SQL injection.
