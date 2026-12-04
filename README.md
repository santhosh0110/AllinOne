# EverydayKit 2.0

**One website. Every useful tool. Absolutely free.**

EverydayKit 2.0 is a free, privacy-first online utility platform featuring **1,200 registered tools across 40 main sectors**, including **234 live, unit-tested, client-side functional tools** (34 core utilities + **200 newly implemented everyday-life tools** across **20 subcategories**) and an interactive collapsible **Side Navigation** — all with zero public registration, zero paywalls, and optional support.

---

## Key Capabilities

- **Interactive Side Navigation**: Desktop collapsible sidebar + mobile drawer (`js/components/sidebar.js`) with All Tools, Popular Tools, Trending Tools, Recently Used, My Favorites, **40 expandable Main Sectors**, nested subcategories (including all **20 new everyday-life subcategories**), Lucide icons, live tool counts, GSAP transitions, and no-reload category filtering.
- **234 Live Functional Tools (34 Core + 200 New Expansion Tools)**:
  - **7 Core Sectors** (34 tools): Calculators, Finance & Money, Text & Writing, QR & Generators, Developer Tools, Travel & Conversion, Productivity.
  - **20 Everyday-Life Subcategories** (10 tested tools each = 200 tools): Personal Daily Life, Home Management, Kitchen & Food, Shopping, Personal Finance, Office & Productivity, Education, Travel & Tourism, Vehicle & Transport, Health & Wellness, Fitness & Sports, Family & Children, Events & Celebrations, Communication & Writing, Digital & Technology, Security & Privacy, Environment & Sustainability, Small Business & Retail, Agriculture & Farming, Construction & Maintenance.
- **1,200-Tool Registry & Protected Owner Dashboard**:
  - Centralized registry (`config/tool-registry.js`, `config/sectors-config.js`, `config/expansion-catalog.js`, `config/planned-catalog.js`) tracking all 1,200 tools with unique IDs, slugs, statuses (`Planned`, `In Development`, `Completed`, `Tested`), and automated duplicate detection.
  - Only `Completed` and `Tested` tools appear publicly.
  - Cloudflare Access–protected Owner Dashboard (`owner/index.html`) + Cloudflare Worker API (`workers/owner-api.js`) + Cloudflare D1 schema (`db/schema.sql`).
- **Global Search, Sorting & Configurable Plausible Analytics**:
  - Search across name, description, category, subcategory, keywords, and tags; filter/sort by Sector, Subcategory, Recently Added, Most Used, A–Z, and Popularity.
  - Configurable, disabled-by-default Plausible Analytics (`config/analytics-config.js`) tracking `tool_opened`, `tool_completed`, `category_selected`, `search_performed`, `favorite_added`, and `favorite_removed` with zero sensitive input capture.

---

## Technology Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript (ES6+), Three.js, GSAP, Lucide Icons, QRCode.js
- **Infrastructure**: Cloudflare Pages (`_routes.json` static isolation), Cloudflare Workers, Cloudflare D1, Cloudflare Access
- **Analytics**: Plausible Analytics (configurable)
- **Source Control**: GitHub

---

## Local Setup & Commands

```bash
# Serve locally (ES6 modules require HTTP/HTTPS)
npx serve . -p 8080

# Run full automated unit + integration test suite
npm test

# Rebuild vendored icons/libs, sharded manifests, static HTML pages & D1 seed SQL
npm run vendor:sync
npm run manifests:build
npm run pages:build
node scripts/seed-d1-sql.mjs
```

---

## Documentation

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) & [docs/SYSTEM_ARCHITECTURE.md](docs/SYSTEM_ARCHITECTURE.md)
- [docs/TOOL-CATALOGUE.md](docs/TOOL-CATALOGUE.md)
- [docs/SIDEBAR-NAVIGATION.md](docs/SIDEBAR-NAVIGATION.md)
- [docs/DATABASE-SCHEMA.md](docs/DATABASE-SCHEMA.md)
- [docs/IMPLEMENTATION-STATUS.md](docs/IMPLEMENTATION-STATUS.md)
- [docs/TESTING-REPORT.md](docs/TESTING-REPORT.md)
- [docs/ANALYTICS_ARCHITECTURE.md](docs/ANALYTICS_ARCHITECTURE.md)
- [docs/COST_AND_DEPENDENCY_AUDIT.md](docs/COST_AND_DEPENDENCY_AUDIT.md)
- [docs/DEPLOYMENT_GUIDE.md](docs/DEPLOYMENT_GUIDE.md)
