import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  SECTORS,
  SUBCATEGORIES,
  ALL_TOOLS,
  PUBLIC_TOOLS,
  getRegistryStats
} from '../config/tool-registry.js';

const dataDir = resolve('assets/data');
const sectorsDir = resolve(dataDir, 'sectors');
mkdirSync(sectorsDir, { recursive: true });

// 1. Sectors & subcategories index (lightweight metadata for sidebar & homepage)
const sectorStats = SECTORS.map((sec) => {
  const subs = SUBCATEGORIES.filter((s) => s.sectorId === sec.id);
  const publicCount = PUBLIC_TOOLS.filter((t) => t.sectorId === sec.id).length;
  const totalCount = ALL_TOOLS.filter((t) => t.sectorId === sec.id).length;
  return {
    ...sec,
    publicCount,
    totalCount,
    subcategories: subs.map((sub) => ({
      ...sub,
      publicCount: PUBLIC_TOOLS.filter((t) => t.subcategoryId === sub.id).length,
      totalCount: ALL_TOOLS.filter((t) => t.subcategoryId === sub.id).length
    }))
  };
});

writeFileSync(
  resolve(dataDir, 'sectors-index.json'),
  JSON.stringify({ stats: getRegistryStats(), sectors: sectorStats }, null, 2),
  'utf8'
);

// 2. Per-sector sharded manifests (public tools only for fast browsing)
for (const sec of SECTORS) {
  const secTools = PUBLIC_TOOLS.filter((t) => t.sectorId === sec.id);
  writeFileSync(resolve(sectorsDir, `${sec.id}.json`), JSON.stringify(secTools), 'utf8');
}

// 3. Compact lazy-loaded search index (public tools only)
const searchIndex = PUBLIC_TOOLS.map((t) => ({
  id: t.id,
  slug: t.slug,
  name: t.name,
  description: t.description,
  sectorId: t.sectorId,
  categoryLabel: t.categoryLabel,
  subcategoryId: t.subcategoryId,
  tags: t.tags,
  keywords: t.keywords || [],
  inputFormats: t.inputFormats || [],
  outputFormats: t.outputFormats || [],
  requiresUpload: Boolean(t.requiresUpload),
  supportsDownload: Boolean(t.supportsDownload),
  icon: t.icon,
  path: t.path,
  popular: Boolean(t.popular),
  trending: Boolean(t.trending),
  createdAt: t.createdAt,
  updatedAt: t.updatedAt
}));

writeFileSync(resolve(dataDir, 'search-index.json'), JSON.stringify(searchIndex), 'utf8');
console.log(`Built sharded manifests: ${SECTORS.length} sectors, ${PUBLIC_TOOLS.length} public tools, ${ALL_TOOLS.length} total registered.`);
