import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { PUBLIC_TOOLS } from '../config/tool-registry.js';
import { SITE_CONFIG } from '../config/site-config.js';

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

const INFO_PAGES = [
  'index.html',
  'pages/calculators.html',
  'pages/converters.html',
  'pages/document-tools.html',
  'pages/pdf-tools.html',
  'pages/image-tools.html',
  'pages/business-tools.html',
  'pages/productivity.html',
  'pages/all-tools.html',
  'pages/favorites.html',
  'pages/settings.html',
  'pages/offline.html',
  'pages/about.html',
  'pages/support.html',
  'pages/privacy.html',
  'pages/contact.html'
];

for (const tool of PUBLIC_TOOLS) {
  const outPath = resolve(tool.path);
  mkdirSync(dirname(outPath), { recursive: true });

  const canonical = `${SITE_CONFIG.baseUrl}/${tool.path}`;
  const title = `${tool.name} — Free Online Tool | ${SITE_CONFIG.name}`;
  const desc = `${tool.description} 100% free, no registration, runs locally in your browser.`;
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: tool.name,
    description: tool.description,
    applicationCategory: tool.categoryLabel,
    operatingSystem: 'Any',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD'
    },
    url: canonical
  });

  const html = `<!DOCTYPE html>
<html lang="en" data-root="../..">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(desc)}">
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; worker-src 'self'; style-src 'self'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self';">
  <link rel="canonical" href="${escapeHtml(canonical)}">
  <link rel="manifest" href="../../manifest.webmanifest">
  <link rel="icon" href="../../assets/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="../../assets/icons/apple-touch-icon.png">
  <meta name="theme-color" content="#8B72F8">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(desc)}">
  <meta property="og:url" content="${escapeHtml(canonical)}">
  <meta name="twitter:card" content="summary">
  <script type="application/ld+json">${jsonLd}</script>
  <script src="../../js/theme-init.js"></script>
  <link rel="stylesheet" href="../../css/variables.css">
  <link rel="stylesheet" href="../../css/reset.css">
  <link rel="stylesheet" href="../../css/themes.css">
  <link rel="stylesheet" href="../../css/layout.css">
  <link rel="stylesheet" href="../../css/components.css">
  <link rel="stylesheet" href="../../css/animations.css">
  <link rel="stylesheet" href="../../css/responsive.css">
  <link rel="stylesheet" href="../../css/pages/tool.css">
</head>
<body data-page="tool" data-tool-id="${escapeHtml(tool.id)}">
  <a href="#main-content" class="skip-link">Skip to main content</a>
  <header id="site-header" class="site-header"></header>

  <main id="main-content">
    <section id="tool-header" class="tool-page-header" aria-label="Tool heading">
      <div class="container">
        <h1 class="tool-page-title">${escapeHtml(tool.name)}</h1>
        <p class="tool-page-desc">${escapeHtml(tool.description)}</p>
      </div>
    </section>

    <section class="section" aria-label="Tool workspace">
      <div id="tool-workspace" class="container tool-workspace">
        <noscript>
          <div class="alert alert-warning">
            JavaScript is required to run ${escapeHtml(tool.name)} locally in your browser.
          </div>
        </noscript>
      </div>
    </section>

    <section id="tool-info" class="section" aria-label="Instructions and privacy"></section>
    <section id="related-tools" class="section" aria-label="Related tools"></section>
  </main>

  <footer id="site-footer" class="site-footer"></footer>
  <script type="module" src="../../js/app.js"></script>
</body>
</html>
`;

  writeFileSync(outPath, html, 'utf8');
}

// Build sitemap.xml
const allUrls = [
  ...INFO_PAGES.map((p) => (p === 'index.html' ? `${SITE_CONFIG.baseUrl}/` : `${SITE_CONFIG.baseUrl}/${p}`)),
  ...PUBLIC_TOOLS.map((t) => `${SITE_CONFIG.baseUrl}/${t.path}`)
];

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls.map((u) => `  <url>\n    <loc>${escapeHtml(u)}</loc>\n  </url>`).join('\n')}
</urlset>
`;

writeFileSync(resolve('sitemap.xml'), sitemap, 'utf8');
console.log(`Generated ${PUBLIC_TOOLS.length} static tool pages and sitemap.xml (${allUrls.length} URLs).`);
