import { SECTORS, SUBCATEGORIES } from './sectors-config.js';

/**
 * Generates the 966 Planned roadmap tool entries across the 40 main sectors
 * so the centralized registry tracks the complete 1,200-tool catalogue
 * (34 v1.0 Tested + 200 Everyday-Life Expansion + 966 Planned = 1,200).
 *
 * Planned tools never appear as active public tools until implemented and tested.
 */
const PLANNED_TEMPLATES = [
  'Estimator', 'Planner', 'Analyzer', 'Solver', 'Converter',
  'Tracker', 'Checker', 'Comparator', 'Auditor', 'Builder',
  'Scheduler', 'Generator', 'Calculator', 'Inspector', 'Verifier',
  'Optimizer', 'Formatter', 'Mapper', 'Balancer', 'Forecaster',
  'Evaluator', 'Profiler', 'Monitor', 'Helper', 'Allocator'
];

const PLANNED_DOMAINS = [
  'Baseline', 'Margin', 'Yield', 'Threshold', 'Schedule',
  'Capacity', 'Ratio', 'Index', 'Variance', 'Forecast',
  'Allocation', 'Compliance', 'Benchmark', 'Breakdown', 'Ledger',
  'Matrix', 'Summary', 'Projection', 'Profile', 'Tolerance',
  'Batch', 'Cycle', 'Offset', 'Rate', 'Delta',
  'Coverage', 'Duration', 'Reserve', 'Target', 'Factor'
];

export function buildPlannedTools(existingIds, existingSlugs, targetCount = 966) {
  const sectorMap = new Map(SECTORS.map((s) => [s.id, s]));
  const subBySector = new Map();
  for (const sub of SUBCATEGORIES) {
    if (!subBySector.has(sub.sectorId)) subBySector.set(sub.sectorId, sub);
  }

  // Distribute 966 planned tools across all 40 sectors (heavier on the 13 specialized sectors)
  const specializedIds = SECTORS.slice(27).map((s) => s.id); // 13 specialized sectors
  const coreAndExpIds = SECTORS.slice(0, 27).map((s) => s.id); // 27 core/everyday sectors

  const quota = new Map();
  // 13 specialized sectors * 30 = 390; 27 core/everyday sectors * 21 = 567; + 9 extra = 966
  for (const id of specializedIds) quota.set(id, 30);
  for (const id of coreAndExpIds) quota.set(id, 21);
  for (let i = 0; i < 9; i++) {
    const id = specializedIds[i];
    quota.set(id, quota.get(id) + 1);
  }

  const planned = [];
  let globalIdx = 1;

  for (const sector of SECTORS) {
    const count = quota.get(sector.id) || 0;
    const sub = subBySector.get(sector.id);
    for (let i = 0; i < count; i++) {
      const dom = PLANNED_DOMAINS[i % PLANNED_DOMAINS.length];
      const tpl = PLANNED_TEMPLATES[Math.floor(i / PLANNED_DOMAINS.length) % PLANNED_TEMPLATES.length];
      const sectorPrefix = sector.id;
      let slug = `${sectorPrefix}-${dom.toLowerCase()}-${tpl.toLowerCase()}`;
      if (existingSlugs.has(slug) || existingIds.has(slug)) {
        slug = `${slug}-${globalIdx}`;
      }
      existingIds.add(slug);
      existingSlugs.add(slug);

      const sectorShort = sector.name.replace(/\s*&\s*/g, ' ').trim();
      planned.push({
        id: slug,
        slug,
        name: `${sectorShort} ${dom} ${tpl}`,
        category: sector.id,
        categoryLabel: sector.name,
        sectorId: sector.id,
        subcategoryId: sub ? sub.id : sector.id,
        description: `Planned ${sector.name.toLowerCase()} utility for ${dom.toLowerCase()} ${tpl.toLowerCase()} calculations.`,
        keywords: [sector.id, dom.toLowerCase(), tpl.toLowerCase(), 'planned'],
        tags: [sector.id, dom.toLowerCase(), tpl.toLowerCase()],
        path: `tools/${sector.id}/${slug}.html`,
        modulePath: null,
        icon: sectorMap.get(sector.id)?.icon || 'Wrench',
        popular: false,
        trending: false,
        status: 'Planned',
        createdAt: '2026-12-04',
        updatedAt: '2026-12-04',
        related: []
      });
      globalIdx++;
    }
  }

  return planned.slice(0, targetCount);
}
