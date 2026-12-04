# EverydayKit 2.0 — Deployment Guide

## 1. Deployment Topology
- **Source Control & CI**: GitHub (`main` branch)
- **Static Frontend & 1,000 Tools**: Cloudflare Pages (`$0/mo` Free Tier)
- **Owner & Catalog Edge API**: Cloudflare Workers / Pages Functions (`$0/mo` Free Tier)
- **Metadata Database**: Cloudflare D1 (`$0/mo` Free Tier)
- **Owner Auth Gate**: Cloudflare Access (`$0/mo` Free Tier, up to 50 users)
- **Analytics (Optional/Configurable)**: Plausible Cloud (paid) or Self-Hosted Plausible CE (external Docker VPS)

---

## 2. Pre-Deployment Preparation
1. **Verify Tests & Build**:
   ```bash
   npm test
   npm run pages:build
   ```
2. **Confirm Static Routing Guard (`_routes.json`)**:
   Ensure `_routes.json` restricts Worker execution strictly to `/api/*` and `/owner/*` so public visits to all 1,000 tool pages stay on Cloudflare Pages static edge (unlimited bandwidth, zero Worker quota usage).
3. **Configure Site & Donation Placeholders**:
   - Update `SITE_CONFIG.baseUrl` in `config/site-config.js` and `sitemap.xml` / `robots.txt`.
   - Update payment placeholders in `config/donation-config.js` (never commit private keys or bank secrets).

---

## 3. Cloudflare Setup Steps

### Step 1: Create Cloudflare D1 Database
```bash
npx wrangler d1 create everydaykit-db
```
Apply schema migrations (when implemented in Phase 2+):
```bash
npx wrangler d1 execute everydaykit-db --remote --file=./db/schema.sql
```
Bind `DB` in `wrangler.toml` (never commit account IDs/secrets if repo is public; use Cloudflare dashboard bindings or environment variables).

### Step 2: Deploy to Cloudflare Pages
1. Connect the GitHub repository in **Cloudflare Dashboard -> Workers & Pages -> Create -> Pages**.
2. Set build configuration:
   - **Build command**: `npm run pages:build` (or empty if generated HTML is committed)
   - **Build output directory**: `.`
3. Add D1 binding (`DB` -> `everydaykit-db`) in **Settings -> Functions -> D1 database bindings**.
4. Add environment variables (`CF_ACCESS_TEAM_DOMAIN`, `CF_ACCESS_AUD`) for Worker JWT verification.

### Step 3: Configure Cloudflare Access (Owner Dashboard Protection)
1. Open **Cloudflare Zero Trust -> Access -> Applications -> Add an application -> Self-hosted**.
2. Protect paths:
   - `yourdomain.com/owner/*`
   - `yourdomain.com/api/owner/*`
3. Create an **Allow** policy restricted strictly to the owner's email address (e.g., One-time PIN or GitHub/Google identity provider).
4. Copy the **Application Audience (AUD) Tag** and your Zero Trust team domain into Worker environment variables so the Worker verifies `Cf-Access-Jwt-Assertion` on every `/api/owner/*` request.

### Step 4: Configure Plausible Analytics (Optional)
- **Option A — Zero-Cost Default**: Leave `ANALYTICS_CONFIG.enabled = false` in `config/analytics-config.js`.
- **Option B — Plausible Cloud**: Enable in `config/analytics-config.js`, add your domain in Plausible Cloud, and permit `https://plausible.io` in CSP `script-src` and `connect-src`.
- **Option C — Self-Hosted Plausible CE**: Provision a Docker VPS (minimum 2 GB RAM, SSE 4.2/NEON CPU, 20+ GB SSD), deploy `plausible/community-edition` with PostgreSQL and ClickHouse behind HTTPS, and point `config/analytics-config.js` + CSP to your stats subdomain.

### Step 5: Custom Domain & HTTPS
1. In Cloudflare Pages -> **Custom domains**, add your domain and complete DNS CNAME setup.
2. Enable **Always Use HTTPS** and **Automatic HTTPS Rewrites** in Cloudflare SSL/TLS settings.

---

## 4. Free-Tier Operational Guardrails
- **Pages Deployments**: Keep total files under `20,000` (1,000 tools ≈ 1,100–2,500 files) and stay within `500 builds/month` (use `paths-ignore` or batch merges on GitHub).
- **Workers**: Do not proxy static assets or public tool requests through Workers (`100,000 req/day` free limit).
- **D1**: Do not log per-pageview analytics into D1 (`100,000 rows written/day` free limit).
- **Access**: Restrict Owner policies to authorized admins (`50 users/month` free limit).
