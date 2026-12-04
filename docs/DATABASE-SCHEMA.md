# EverydayKit 2.0 — Database Schema (Cloudflare D1)

Defined in [db/schema.sql](file:///s:/AllinOne/AllinOne/db/schema.sql) and seeded via [scripts/seed-d1-sql.mjs](file:///s:/AllinOne/AllinOne/scripts/seed-d1-sql.mjs) (`db/seed.sql`).

## Tables
1. **`sectors`**: `id` (PK), `slug` (UNIQUE), `name`, `description`, `icon`, `sector_group`, `sort_order`, `is_active`
2. **`subcategories`**: `id` (PK), `sector_id` (FK -> `sectors.id`), `name`, `icon`, `is_expansion`
3. **`tools`**: `id` (PK), `slug` (UNIQUE), `name`, `description`, `sector_id` (FK), `subcategory_id` (FK), `tags_json`, `icon`, `status` (`Planned` | `In Development` | `Completed` | `Tested`), `is_popular`, `usage_count`, `created_at`, `updated_at`
4. **`site_settings`**: `key` (PK), `value_json`, `updated_at`
5. **`feedback_submissions`**: `id` (PK AUTOINCREMENT), `tool_id`, `topic`, `message`, `status` (`open` | `reviewed` | `resolved`), `created_at`

## Privacy & Quota Rules
- Public tool calculations, passwords, notes, and to-dos are **never** stored in D1.
- Worker endpoints (`workers/owner-api.js`) use parameterized prepared statements (`.bind(...)`) and restrict `/api/owner/*` via Cloudflare Access JWT verification.
