# EverydayKit 2.0 — Architecture Overview

EverydayKit 2.0 extends the static multi-page ES6+ architecture to support **40 main sectors**, **20 everyday-life subcategories**, **1,200 registered tools** (`234 Tested` live tools + `966 Planned` roadmap entries), an interactive **Side Navigation**, configurable **Plausible Analytics**, and a **Cloudflare Access + Workers + D1 Owner Dashboard**.

## Core Layers
1. **Centralized Registry & Sharded Manifests**:
   - `config/sectors-config.js`: Defines all 40 main sectors and 40 subcategories (7 core + 20 everyday-life expansion + 13 specialized).
   - `config/expansion-catalog.js`: Defines the 200 new everyday-life tools (10 per expansion subcategory).
   - `config/planned-catalog.js`: Defines 966 `Planned` tools across the 40 sectors (`34 + 200 + 966 = 1,200` total).
   - `config/tool-registry.js`: Single source of truth exposing `ALL_TOOLS` (1,200), `PUBLIC_TOOLS` (`Completed`/`Tested` only = 234), duplicate detection (`detectDuplicateTools`), and KPI stats (`getRegistryStats`).
   - `scripts/build-manifests.mjs`: Generates `assets/data/sectors-index.json`, `assets/data/search-index.json`, and 40 sharded `assets/data/sectors/*.json` files.
2. **Modular Pure Logic & Lazy UI Workspaces**:
   - All 34 v1.0 tools remain preserved under `js/logic/*.js` and `js/tools/<category>/*.js`.
   - All 200 expansion tools live in 20 pure logic modules (`js/logic/expansion/<subcategory>.js`) paired with 20 lazy-loaded UI controller modules (`js/tools/expansion/<subcategory>.js`) powered by `js/tools/expansion-runner.js`.
   - `scripts/generate-tool-pages.mjs` generates dedicated SEO HTML pages (`tools/<sector>/<slug>.html`) and `sitemap.xml` exclusively for `PUBLIC_TOOLS`.
3. **Interactive Side Navigation (`js/components/sidebar.js`)**:
   - Renders inside `.app-shell` alongside `<main>` across public pages with GSAP expand/collapse transitions, desktop collapse rail, mobile drawer, tool counts, and no-reload category filtering (`everydaykit:sidebar-select`).
4. **Cloudflare Edge & Owner Dashboard**:
   - `_routes.json` isolates Cloudflare Workers strictly to `/api/*` and `/owner/*` so public static traffic never consumes Worker invocations.
   - `workers/owner-api.js` verifies `Cf-Access-Jwt-Assertion` via Web Crypto JWKS and queries D1 (`db/schema.sql`).
   - `owner/index.html` + `js/pages/owner-dashboard.js` surfaces catalogue metrics, duplicate audits, sector/subcategory breakdowns, and usage rankings.

See [SYSTEM_ARCHITECTURE.md](SYSTEM_ARCHITECTURE.md) for the full infrastructure diagram and security boundaries.
