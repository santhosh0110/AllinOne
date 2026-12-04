# EverydayKit 2.0 — Cost & Dependency Audit

## 1. Executive Summary
EverydayKit 2.0 targets **$0/month** ongoing subscription costs. All **frontend technologies**, **static hosting (Cloudflare Pages)**, **owner APIs (Cloudflare Workers)**, **owner metadata DB (Cloudflare D1)**, **owner auth (Cloudflare Access)**, and **source control (GitHub)** operate cleanly within `$0/month` free tiers — **with one explicit architectural conflict**: **Plausible Analytics** cannot run inside Cloudflare's free serverless stack and has no free hosted plan.

---

## 2. Full Stack Cost & Free-Tier Matrix

| Layer | Technology | Monthly Cost | Free Tier Limits | Risk / Notes for 1,000 Tools |
| :--- | :--- | :--- | :--- | :--- |
| **Frontend UI** | HTML5, CSS3, Vanilla ES6+ JS | **$0** | N/A (open standards) | Zero runtime framework overhead; shard 1,000-tool manifests for fast LCP. |
| **3D & Motion** | Three.js, GSAP (local ESM) | **$0** | MIT / Standard license (check GSAP Club plugins: unused) | Only standard GSAP core used; loaded on homepage only. |
| **Icons & QR** | Lucide Icons, QRCode.js | **$0** | ISC / MIT open-source | Vendored locally in `assets/vendor/`. |
| **Static Hosting** | Cloudflare Pages | **$0** | Unlimited bandwidth, 20,000 files/deploy, 500 builds/mo, 25 MiB/file | 1,000 tools + 40 sectors (~1,100–2,500 files) fits comfortably under 20k files. |
| **Edge API** | Cloudflare Workers | **$0** | 100,000 req/day, 10 ms CPU/req, 128 MB RAM | **Safe only if isolated** via `_routes.json` to `/owner/*` and `/api/*`. |
| **Database** | Cloudflare D1 | **$0** | 5 GB total (500 MB/db, 10 DBs), 5M reads/day, 100k writes/day | Safe for catalog/owner config; **unsuitable for raw traffic analytics**. |
| **Owner Auth** | Cloudflare Access | **$0** | Up to 50 active users/month | Ideal for 1+ owners; hard blocks user #51 without auto-charging. |
| **Source Control** | GitHub | **$0** | Unlimited public/private repos; 2,000 CI min/mo (private) | Use GitHub Actions sparingly or let Cloudflare Pages build on push. |
| **Analytics** | **Plausible Cloud** *(Optional)* | **$9–$169+/mo** | **No free tier** (30-day trial only) | Starts at **$9/mo** (10k pageviews), **$19/mo** (100k), **$69/mo** (1M) on Starter. |
| **Analytics** | **Plausible CE** *(Self-Hosted)* | **~$4–$12/mo** *(standard VPS)* | Open-source AGPLv3, but needs 2 GB+ RAM, ClickHouse + Postgres, SSE 4.2/NEON | **Cannot run on Cloudflare Free Tier.** Requires external Docker VPS. |
| **Domain Name** | Custom Domain *(Optional)* | **~$10–$15/yr** | Free `*.pages.dev` subdomain available at `$0` | Custom domains are optional; `*.pages.dev` has zero cost. |

---

## 3. Identified Conflicts with the Zero-Subscription Requirement

### Conflict 1 (CRITICAL): Plausible Analytics vs. `$0/month` Requirement
- **Conflict**: Plausible Analytics has **no free hosted cloud tier** (starts at **$9/month** for up to 10,000 pageviews/month on Starter, scaling with traffic), and **Plausible Community Edition (CE)** cannot be self-hosted on Cloudflare Pages/Workers/D1 because it requires **Docker**, **PostgreSQL**, **ClickHouse** (`SSE 4.2` or `NEON` CPU), and **2–4 GB RAM** on an always-on Linux VPS (~$4–$12/month on standard cloud providers).
- **Resolution Applied in Architecture**:
  1. Plausible Analytics is **retained** (never silently replaced with another analytics vendor).
  2. Integration is built as a **configurable, disabled-by-default module** (`config/analytics-config.js`) so the core platform runs at **$0/month** out of the box.
  3. Plausible Cloud or an external Plausible CE VPS is documented transparently as an **optional paid/external dependency** the owner can enable anytime by toggling `ANALYTICS_CONFIG.enabled = true`.
  4. *(Note for owner review)*: If strictly `$0/month` *with* live analytics is mandatory without external VPS costs, the owner would need to explicitly approve either: (a) using an external Always-Free ARM VPS (e.g., Oracle Cloud Always Free Ampere A1, subject to signup/capacity availability) for Plausible CE, or (b) approving a zero-cost Cloudflare-native alternative like Cloudflare Web Analytics — **not done here without approval**.

### Conflict 2 (HIGH): Worker-Proxied Analytics or Public APIs vs. 100,000 Req/Day Workers Limit
- **Conflict**: Proxying Plausible scripts/events through a Cloudflare Worker (to keep CSP strictly `script-src 'self'`), or serving the 1,000 tool pages dynamically through Workers, burns 1+ Worker invocation per public pageview. Above 100,000 daily requests, Cloudflare Workers Free Tier blocks requests until the UTC reset (or requires Workers Paid at **$5/month**).
- **Resolution Applied in Architecture**:
  - Keep all 1,000 tool pages **100% static** on Cloudflare Pages (`_routes.json` excludes `/tools/*`, `/sectors/*`, `/assets/*`).
  - When Plausible is enabled, load directly from the configured Plausible origin via CSP allowlist instead of proxying through a Worker on the free tier.

### Conflict 3 (MEDIUM): D1 Write Quota (`100,000 rows written/day`) vs. Public Telemetry
- **Conflict**: Logging per-visit analytics or high-volume unthrottled writes into D1 would exhaust the 100,000 rows/day free-tier write limit and cause D1 errors.
- **Resolution Applied in Architecture**:
  - Restrict D1 strictly to Owner Dashboard catalog/config operations and optional rate-limited feedback submissions.

### Conflict 4 (LOW): GSAP Licensing & Commercial Usage Review
- **Status**: Core GSAP (`gsap` public package, standard No-Charge license) is `$0` for free websites and most apps; paid Club GSAP plugins (`SplitText`, `ScrollSmoother`, `MorphSVG`, etc.) are **not** used and must not be bundled. (Note: EverydayKit 2.0 uses only core GSAP animations.)

---

## 4. Dependency Inventory (Frontend Vendor Bundles)
All runtime frontend dependencies are vendored locally in `assets/vendor/` with zero runtime CDN requirements (unless Plausible is explicitly enabled):
- `three` (`three.module.min.js`) — MIT License — Homepage 3D hero only
- `gsap` (`gsap.esm.js`) — Standard GSAP License — Homepage animations only
- `lucide` (`lucide.esm.js`) — ISC License — Tree-shaken UI/tool icons
- `qrcode` (`qrcode.esm.js`) — MIT License — QR Code Generator tool (v1.0 preserved)
