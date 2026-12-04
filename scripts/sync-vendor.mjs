import { copyFileSync, mkdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { build } from 'esbuild';
import { SECTORS, SUBCATEGORIES, ALL_TOOLS } from '../config/tool-registry.js';

const vendorDir = resolve('assets/vendor');
mkdirSync(vendorDir, { recursive: true });

// Auto-generate tree-shaken Lucide entry covering all UI, sector, subcategory & tool icons
const UI_ICONS = [
  'AlertCircle', 'AlertTriangle', 'ArrowLeft', 'ArrowLeftRight', 'ArrowRight', 'ArrowUp', 'ArrowDown',
  'ArrowUpAZ', 'ArrowDownZA', 'Bot', 'Check', 'CheckCircle2', 'ChevronDown', 'ChevronRight', 'ChevronUp',
  'Clock', 'Coffee', 'Command', 'Copy', 'CornerDownLeft', 'Database', 'Download', 'Edit3',
  'ExternalLink', 'FileDown', 'FileUp', 'Filter', 'Flame', 'Folder', 'FolderTree', 'Globe', 'Grid',
  'Hand', 'Heart', 'Home', 'Images', 'Info', 'Keyboard', 'Layers', 'LayoutDashboard', 'ListFilter', 'Lock',
  'Mail', 'Menu', 'MessageSquare', 'Moon', 'PanelLeftClose', 'PanelLeftOpen', 'Pause',
  'Play', 'Plus', 'RefreshCw', 'RotateCcw', 'Search', 'Send', 'Settings', 'Share2', 'ShieldCheck',
  'Sliders', 'SlidersHorizontal', 'Smartphone', 'SortAsc', 'Sparkles', 'Star', 'Sun',
  'Trash2', 'TrendingUp', 'Upload', 'Wand2', 'Wifi', 'WifiOff', 'Wrench', 'X', 'Zap'
];

const iconSet = new Set(UI_ICONS);
for (const s of SECTORS) iconSet.add(s.icon);
for (const sub of SUBCATEGORIES) iconSet.add(sub.icon);
for (const t of ALL_TOOLS) iconSet.add(t.icon);

const sortedIcons = [...iconSet].sort();
const lucideEntryPath = resolve('scripts/lucide-icons-entry.js');
writeFileSync(
  lucideEntryPath,
  `export { createElement } from '../node_modules/lucide/dist/esm/lucide.js';\nexport {\n  ${sortedIcons.join(',\n  ')}\n} from '../node_modules/lucide/dist/esm/lucide.js';\n`,
  'utf8'
);

copyFileSync(
  resolve('node_modules/three/build/three.module.min.js'),
  resolve(vendorDir, 'three.module.min.js')
);
copyFileSync(
  resolve('node_modules/pdf-lib/dist/pdf-lib.esm.min.js'),
  resolve(vendorDir, 'pdf-lib.esm.js')
);
copyFileSync(
  resolve('node_modules/pdfjs-dist/build/pdf.min.mjs'),
  resolve(vendorDir, 'pdfjs.esm.js')
);
copyFileSync(
  resolve('node_modules/pdfjs-dist/build/pdf.worker.min.mjs'),
  resolve(vendorDir, 'pdf.worker.min.mjs')
);
copyFileSync(
  resolve('node_modules/js-yaml/dist/js-yaml.mjs'),
  resolve(vendorDir, 'js-yaml.esm.js')
);

const fontsDir = resolve('assets/fonts');
mkdirSync(fontsDir, { recursive: true });
const FONT_FILES = [
  ['@fontsource/plus-jakarta-sans/files', 'plus-jakarta-sans-latin-600-normal.woff2'],
  ['@fontsource/plus-jakarta-sans/files', 'plus-jakarta-sans-latin-700-normal.woff2'],
  ['@fontsource/plus-jakarta-sans/files', 'plus-jakarta-sans-latin-800-normal.woff2'],
  ['@fontsource/inter/files', 'inter-latin-400-normal.woff2'],
  ['@fontsource/inter/files', 'inter-latin-500-normal.woff2'],
  ['@fontsource/inter/files', 'inter-latin-600-normal.woff2'],
  ['@fontsource/inter/files', 'inter-latin-700-normal.woff2'],
  ['@fontsource/jetbrains-mono/files', 'jetbrains-mono-latin-400-normal.woff2'],
  ['@fontsource/jetbrains-mono/files', 'jetbrains-mono-latin-500-normal.woff2'],
  ['@fontsource/jetbrains-mono/files', 'jetbrains-mono-latin-600-normal.woff2']
];
for (const [pkgDir, file] of FONT_FILES) {
  copyFileSync(resolve('node_modules', pkgDir, file), resolve(fontsDir, file));
}

await Promise.all([
  build({
    entryPoints: [resolve('node_modules/gsap/index.js')],
    bundle: true,
    minify: true,
    format: 'esm',
    outfile: resolve(vendorDir, 'gsap.esm.js')
  }),
  build({
    entryPoints: [lucideEntryPath],
    bundle: true,
    minify: true,
    format: 'esm',
    outfile: resolve(vendorDir, 'lucide.esm.js')
  }),
  build({
    entryPoints: [resolve('node_modules/qrcode/lib/browser.js')],
    bundle: true,
    minify: true,
    format: 'esm',
    outfile: resolve(vendorDir, 'qrcode.esm.js')
  }),
  build({
    entryPoints: [resolve('node_modules/jszip/dist/jszip.min.js')],
    bundle: true,
    minify: true,
    format: 'esm',
    platform: 'browser',
    outfile: resolve(vendorDir, 'jszip.esm.js')
  }),
  build({
    entryPoints: [resolve('node_modules/three/examples/jsm/loaders/GLTFLoader.js')],
    bundle: true,
    minify: true,
    format: 'esm',
    platform: 'browser',
    plugins: [{
      name: 'three-external-rewrite',
      setup(b) {
        b.onResolve({ filter: /^three$/ }, () => ({ path: './three.module.min.js', external: true }));
      }
    }],
    outfile: resolve(vendorDir, 'gltf-loader.esm.js')
  })
]);

try {
  unlinkSync(lucideEntryPath);
} catch {}

console.log(`Vendor browser ES modules synced to assets/vendor/ (${sortedIcons.length} Lucide icons).`);
