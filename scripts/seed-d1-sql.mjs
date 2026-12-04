import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { SECTORS, SUBCATEGORIES, ALL_TOOLS } from '../config/tool-registry.js';

function sqlStr(v) {
  return `'${String(v ?? '').replaceAll("'", "''")}'`;
}

const lines = ['-- Auto-generated D1 seed for EverydayKit 2.0 (40 sectors, 1,200 tools)'];

SECTORS.forEach((s, idx) => {
  lines.push(
    `INSERT OR REPLACE INTO sectors (id, slug, name, description, icon, sector_group, sort_order, is_active) VALUES (${sqlStr(s.id)}, ${sqlStr(s.id)}, ${sqlStr(s.name)}, ${sqlStr(s.description)}, ${sqlStr(s.icon)}, ${sqlStr(s.group)}, ${idx + 1}, 1);`
  );
});

SUBCATEGORIES.forEach((sub) => {
  lines.push(
    `INSERT OR REPLACE INTO subcategories (id, sector_id, name, icon, is_expansion) VALUES (${sqlStr(sub.id)}, ${sqlStr(sub.sectorId)}, ${sqlStr(sub.name)}, ${sqlStr(sub.icon)}, ${sub.isExpansion ? 1 : 0});`
  );
});

ALL_TOOLS.forEach((t) => {
  lines.push(
    `INSERT OR REPLACE INTO tools (id, slug, name, description, sector_id, subcategory_id, tags_json, icon, status, is_popular, created_at, updated_at) VALUES (${sqlStr(t.id)}, ${sqlStr(t.slug)}, ${sqlStr(t.name)}, ${sqlStr(t.description)}, ${sqlStr(t.sectorId)}, ${sqlStr(t.subcategoryId)}, ${sqlStr(JSON.stringify(t.tags || []))}, ${sqlStr(t.icon)}, ${sqlStr(t.status)}, ${t.popular ? 1 : 0}, ${sqlStr(t.createdAt)}, ${sqlStr(t.updatedAt)});`
  );
});

writeFileSync(resolve('db/seed.sql'), `${lines.join('\n')}\n`, 'utf8');
console.log(`Generated db/seed.sql (${SECTORS.length} sectors, ${SUBCATEGORIES.length} subcategories, ${ALL_TOOLS.length} tools).`);
