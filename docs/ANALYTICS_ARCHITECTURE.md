# EverydayKit 2.0 — Analytics Architecture (Plausible Analytics)

## 1. Policy & Constraints
- **Approved Provider**: **Plausible Analytics** (privacy-friendly, cookieless, GDPR/CCPA/PECR-friendly by design).
- **Non-Substitution Rule**: Plausible is retained as the project's analytics provider and must **not** be replaced with Google Analytics, Cloudflare Web Analytics, or any other provider without explicit owner approval.
- **Privacy Guarantee**: Analytics tracks **only** aggregate pageviews and high-level UI events (e.g., `tool_used` by tool ID, never user-entered inputs, never passwords, never notes/tasks, never PII).

---

## 2. Self-Hosting Investigation: Plausible Community Edition (CE)

### 2.1 Infrastructure Requirements of Plausible CE
Plausible CE is a multi-service Dockerized application (Elixir/Phoenix app + two databases):
1. **Application Container (`plausible`)**: Elixir/Phoenix web app & ingestion pipeline.
2. **Event Database (`ClickHouse`)**: Columnar OLAP engine storing all pageviews and custom events.
   - **Hard CPU Requirement**: Requires **SSE 4.2** (x86_64) or **NEON** (ARM64) CPU instructions; containers crash immediately on hardware lacking these instruction sets.
3. **Metadata Database (`PostgreSQL`)**: Stores site configs, user logins, goals, and dashboard state.
4. **System Resources**:
   - **RAM**: **2 GB minimum** (handles up to ~50k–100k monthly pageviews); **4 GB+ RAM** recommended for heavier traffic or concurrent dashboard queries to prevent ClickHouse OOM kills.
   - **Storage**: **20+ GB SSD** minimum (grows with event retention).
   - **Runtime**: Persistent Linux host with Docker & Docker Compose.

### 2.2 Compatibility Assessment with EverydayKit's Cloudflare Stack
| Component | Can it host Plausible CE? | Reason |
| :--- | :--- | :--- |
| **Cloudflare Pages** | **No** | Static file CDN only; cannot run Elixir, Docker, PostgreSQL, or ClickHouse. |
| **Cloudflare Workers** | **No** | Stateless V8 isolates (128 MB RAM, 10 ms CPU limit); no Docker containers, persistent sockets, or ClickHouse binary execution. |
| **Cloudflare D1** | **No** | SQLite relational DB (500 MB/db, 100k writes/day); incompatible with ClickHouse OLAP queries and Plausible CE's PostgreSQL + ClickHouse schema. |

**Conclusion**: **Plausible Community Edition CANNOT be self-hosted inside the Cloudflare Pages/Workers/D1 zero-cost stack.** Self-hosting Plausible CE requires provisioning an external Docker-capable Linux VPS/VM (minimum 2 GB RAM, SSE 4.2/NEON CPU, 20 GB SSD).

### 2.3 Limitations of Self-Hosting Plausible CE
- **Cost**: Standard 2–4 GB RAM VPS instances typically cost **$4–$12/month** (an external "Always Free" ARM VM such as Oracle Cloud Free Tier exists in theory, *but* requires credit card verification, suffers frequent regional capacity exhaustion, and sits outside the Cloudflare stack).
- **Maintenance Burden**: Requires OS patching, Docker upgrades, TLS certificate management, ClickHouse memory tuning, and PostgreSQL/ClickHouse backups.
- **No Built-in Cloudflare Access Integration Without Extra Setup**: Requires placing a reverse proxy or Cloudflare Tunnel in front of the VPS.

---

## 3. Configurable Plausible Integration Architecture
Because both Plausible Cloud and external Plausible CE self-hosting fall outside a guaranteed `$0/mo` Cloudflare-only deployment, EverydayKit 2.0 implements Plausible as a **configurable, disabled-by-default module** (`config/analytics-config.js`):

```js
export const ANALYTICS_CONFIG = Object.freeze({
  enabled: false, // Set true only when Plausible Cloud or a CE host is configured
  domain: 'everydaykit.example',
  scriptSrc: 'https://plausible.io/js/script.js', // Or self-hosted CE URL / proxy path
  apiEndpoint: 'https://plausible.io/api/event',
  trackOutboundLinks: false,
  trackToolUsageEvents: true // Fires tool_id only; zero user inputs
});
```

### Integration Modes Supported
1. **Disabled (Default `$0/mo` Mode)**:
   - No external analytics script is loaded. Zero third-party requests, zero cost, strict `script-src 'self'` CSP remains untouched.
2. **Plausible Cloud (Optional Paid SaaS)**:
   - Owner sets `enabled: true` and uses `https://plausible.io/js/script.js` (or custom subdomain CNAME).
   - **Important CSP Update**: When loading directly from `plausible.io`, CSP must explicitly permit `script-src 'self' https://plausible.io` and `connect-src 'self' https://plausible.io`.
3. **Self-Hosted Plausible CE (External Docker VPS)**:
   - Owner deploys Plausible CE on an external 2 GB+ RAM VPS (e.g., `stats.everydaykit.example`) and updates `scriptSrc` and `apiEndpoint` in `config/analytics-config.js`.
4. **First-Party Worker Proxy (Optional — Caution on Free Tier)**:
   - While a Cloudflare Worker *can* proxy `/js/script.js` and `/api/event` to Plausible Cloud/CE to preserve `script-src 'self'`, **every pageview would consume 1 Worker invocation**. On the Cloudflare Workers Free Tier (`100,000 requests/day`), high public traffic would exhaust the daily Worker quota and block `/api/owner/*` too. Therefore, **direct script loading with explicit CSP origin is recommended over Worker proxying on the free tier.**

## 4. Safe Event Taxonomy (When Enabled)
- **Allowed**: `pageview` (URL path without query strings containing sensitive data), custom event `tool_open` (`{ toolId, sector }`).
- **Strictly Forbidden**: Calculator expressions, financial inputs, passwords, UUIDs, notes, to-do text, search queries containing personal strings, IP storage, or cookies.

## 5. Owner Dashboard Analytics View
- When Plausible is enabled and the owner configures a read-only Plausible Stats API key as a **Cloudflare Worker Secret** (`PLAUSIBLE_API_KEY` — Business plan or CE), the protected Worker (`/api/owner/analytics`) can fetch aggregate stats for `/owner/dashboard.html`.
- When Plausible is disabled or API access is unavailable, the Owner Dashboard gracefully displays a clear status banner ("Plausible Analytics not configured") without breaking catalog management.
