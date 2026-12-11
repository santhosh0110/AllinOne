/**
 * EverydayKit 2.0 — 20 Enhanced Interactive Tools & Document Studio Additions (Batch 6).
 * Elevates live tested utilities from 550 -> 570 across Document Studio, PDF, Image,
 * Dev/Security, Config Conversion, SEO, Analytics, WCAG Design, Finance & Productivity.
 */

const CREATED = '2026-12-11';
const UPDATED = '2026-12-11';

// [id, name, sectorId, subcategoryId, description, tags, icon, popular, engine, inputFormats, outputFormats, requiresUpload, supportsDownload]
const RAW_ENHANCED = [
  // 6 Enhanced Dynamic Document Generators (PDF, DOCX, XLSX, PPTX, PNG, CSV, HTML, ZIP Bundle + Stamps/QR/E-Sign)
  [
    'credit-note-generator',
    'GST Credit & Debit Note Generator',
    'small-business-retail',
    'document-generators',
    'Issue GST Credit and Debit Notes with original invoice reference, CGST/SGST/IGST math, status stamps, QR & multi-format ZIP export.',
    ['credit note', 'debit note', 'gst adjustment', 'invoice return'],
    'FileMinus',
    true,
    'doc',
    ['Text'],
    ['PDF', 'DOCX', 'XLSX', 'PNG', 'ZIP'],
    false,
    true
  ],
  [
    'rent-receipt-generator',
    'HRA Rent Receipt Generator',
    'real-estate-property',
    'real-estate-analytics',
    'Generate HRA-ready monthly rent receipts with landlord PAN, property address, payment mode, QR, e-signature & verified PDF export.',
    ['rent receipt', 'hra', 'landlord', 'tenant', 'tax exemption'],
    'Home',
    true,
    'doc',
    ['Text'],
    ['PDF', 'DOCX', 'PNG', 'HTML', 'ZIP'],
    false,
    true
  ],
  [
    'nda-agreement-generator',
    'Mutual NDA Agreement Generator',
    'legal-compliance',
    'legal-timers',
    'Draft mutual Non-Disclosure Agreements with party details, confidential scope clauses, survival terms, e-signature & PDF/DOCX export.',
    ['nda', 'non disclosure', 'contract', 'confidentiality'],
    'FileLock',
    true,
    'doc',
    ['Text'],
    ['PDF', 'DOCX', 'HTML', 'ZIP'],
    false,
    true
  ],
  [
    'service-agreement-generator',
    'Freelance Service Contract Generator',
    'freelance-consulting',
    'consulting-billing',
    'Create structured Master Service Agreements and SoWs with milestone fee tables, IP rights, payment terms, e-signature & PDF export.',
    ['service agreement', 'sow', 'freelance contract', 'milestones'],
    'Briefcase',
    false,
    'doc',
    ['Text'],
    ['PDF', 'DOCX', 'XLSX', 'ZIP'],
    false,
    true
  ],
  [
    'project-status-report-generator',
    'Project Status Report Builder',
    'office-productivity',
    'doc-writing',
    'Build weekly RAG executive project status reports with workstream trackers, risks, blockers & instant DOCX/PPTX/PDF export.',
    ['status report', 'pmo', 'rag status', 'weekly update'],
    'ClipboardList',
    false,
    'doc',
    ['Text'],
    ['PDF', 'DOCX', 'PPTX', 'ZIP'],
    false,
    true
  ],
  [
    'internship-certificate-generator',
    'Internship & Completion Certificate Generator',
    'education',
    'doc-writing',
    'Design verifiable internship & training completion certificates with stamp badges, verification QR code, drawn e-signature & PDF export.',
    ['internship certificate', 'completion certificate', 'award', 'qr verify'],
    'Award',
    true,
    'doc',
    ['Text'],
    ['PDF', 'PNG', 'HTML', 'ZIP'],
    false,
    true
  ],

  // 2 New PDF Studio Tools
  [
    'sign-stamp-pdf',
    'Sign & Stamp PDF Document',
    'small-business-retail',
    'pdf-tools',
    'Place crisp approval stamps (APPROVED, SIGNED, VERIFIED, PAID, CONFIDENTIAL), signatory text & date on chosen PDF pages offline.',
    ['sign pdf', 'stamp pdf', 'approval stamp', 'pdf signature'],
    'Stamp',
    true,
    'pdf',
    ['PDF'],
    ['PDF'],
    true,
    true
  ],
  [
    'flatten-pdf-pages',
    'Flatten & Rasterize PDF Pages',
    'small-business-retail',
    'pdf-tools',
    'Rasterize PDF pages locally at custom DPI into flat image-backed pages to lock forms, annotations & layers before sharing.',
    ['flatten pdf', 'rasterize pdf', 'lock pdf', 'print safe'],
    'Layers',
    false,
    'pdf',
    ['PDF'],
    ['PDF'],
    true,
    true
  ],

  // 2 New Image Studio Tools
  [
    'image-caption-banner-maker',
    'Image Caption & Banner Maker',
    'design-color',
    'image-tools',
    'Add crisp top/bottom caption bars, typography, and brand banner colors onto PNG/JPG/WebP photos locally in Canvas.',
    ['image caption', 'meme maker', 'banner text', 'social graphic'],
    'Type',
    false,
    'image',
    ['PNG', 'JPG', 'WebP'],
    ['PNG'],
    true,
    true
  ],
  [
    'image-collage-grid-maker',
    'Multi-Photo Collage Grid Maker',
    'design-color',
    'image-tools',
    'Combine 2–6 uploaded photos into symmetrical 2×N, 3×N, or vertical photo grid collages with custom spacing & matte backgrounds.',
    ['photo collage', 'image grid', 'combine photos', 'grid maker'],
    'LayoutGrid',
    true,
    'image',
    ['PNG', 'JPG', 'WebP'],
    ['JPG'],
    true,
    true
  ],

  // 10 Enhanced Dev, Security, Config, SEO, Analytics, Design, Finance & Productivity Utilities
  [
    'json-typescript-interface-generator',
    'JSON to TypeScript Interface Generator',
    'developer',
    'developer-data',
    'Infer clean nested TypeScript interfaces, array unions, and property types from any JSON payload instantly.',
    ['json to typescript', 'ts interface', 'type generator', 'codegen'],
    'FileCode',
    true,
    'enhanced',
    ['JSON'],
    ['Text'],
    false,
    true
  ],
  [
    'jwt-token-decoder-inspector',
    'JWT Token Decoder & Expiry Inspector',
    'security-privacy',
    'developer-data',
    'Decode JWT header and payload claims completely offline in your browser with automatic iat/exp date & expiration status inspection.',
    ['jwt decoder', 'json web token', 'auth token', 'claims inspector'],
    'KeyRound',
    true,
    'enhanced',
    ['Text'],
    ['JSON'],
    false,
    false
  ],
  [
    'cron-schedule-explainer',
    'Cron Expression Explainer & Next Runs',
    'digital-technology',
    'developer-data',
    'Parse any 5-field cron schedule into plain English and preview the next 8 exact UTC trigger timestamps locally.',
    ['cron', 'crontab', 'scheduler', 'next run', 'devops'],
    'Clock',
    false,
    'enhanced',
    ['Text'],
    ['Text'],
    false,
    false
  ],
  [
    'env-json-config-converter',
    '.env / INI to JSON Config Converter',
    'conversion',
    'file-conversion',
    'Convert dotenv (.env) and INI configuration sections cleanly into formatted JSON objects and back.',
    ['env to json', 'ini parser', 'dotenv', 'config converter'],
    'ArrowLeftRight',
    false,
    'enhanced',
    ['Text', 'JSON'],
    ['JSON', 'Text'],
    false,
    true
  ],
  [
    'text-diff-line-comparator',
    'Text & Code Diff Comparator',
    'developer',
    'developer-data',
    'Compare two code blocks or configs line by line using LCS diff to highlight added, removed, and matching lines locally.',
    ['diff checker', 'text compare', 'code diff', 'lcs'],
    'GitCompare',
    true,
    'enhanced',
    ['Text'],
    ['Text'],
    false,
    false
  ],
  [
    'serp-meta-og-previewer',
    'SEO Title, Meta & OpenGraph Previewer',
    'marketing-seo',
    'web-internet',
    'Check Google SERP title/description pixel lengths, inspect desktop search snippet appearance, and copy clean OpenGraph HTML tags.',
    ['seo preview', 'serp snippet', 'meta tags', 'open graph'],
    'Search',
    true,
    'enhanced',
    ['Text'],
    ['HTML'],
    false,
    false
  ],
  [
    'ab-test-significance-calculator',
    'A/B Test Significance & Lift Calculator',
    'data-analytics',
    'statistics-testing',
    'Calculate conversion rate lift %, two-tailed z-score, p-value, and 95%/99% statistical confidence between Control A and Variant B.',
    ['ab test', 'statistical significance', 'p value', 'cro', 'lift'],
    'BarChart3',
    false,
    'enhanced',
    ['Numeric'],
    ['Numeric'],
    false,
    false
  ],
  [
    'wcag-color-contrast-checker',
    'WCAG 2.2 Color Contrast Checker',
    'design-color',
    'design-systems',
    'Calculate exact WCAG 2.2 relative luminance contrast ratios for AA/AAA compliance and render a live legible text swatch.',
    ['wcag contrast', 'accessibility', 'a11y colors', 'contrast ratio'],
    'Eye',
    true,
    'enhanced',
    ['HEX'],
    ['Numeric'],
    false,
    false
  ],
  [
    'compound-stepup-wealth-planner',
    'SIP & Compound Wealth Projector',
    'personal-finance',
    'core-finance',
    'Project long-term lump-sum + monthly SIP corpus with annual step-up percentage, year-by-year table & inflation-adjusted purchasing power.',
    ['sip projector', 'compound wealth', 'step up sip', 'inflation adjusted'],
    'TrendingUp',
    false,
    'enhanced',
    ['Numeric'],
    ['Numeric'],
    false,
    false
  ],
  [
    'daily-focus-time-blocker',
    'Daily Focus Time-Block Planner',
    'productivity',
    'core-productivity',
    'Plan daily time-blocked focus sessions with completion tracking, planned vs completed hours summary & automatic browser persistence.',
    ['time blocking', 'daily planner', 'focus blocks', 'schedule'],
    'CalendarCheck',
    true,
    'enhanced',
    ['Text'],
    ['Text'],
    false,
    false
  ]
];

export const ENHANCED_20_TOOLS = Object.freeze(
  RAW_ENHANCED.map(([id, name, sectorId, subcategoryId, description, tags, icon, popular, engine, inputFormats, outputFormats, requiresUpload, supportsDownload]) => {
    const dir = engine === 'doc'
      ? 'document-generators'
      : (engine === 'pdf' ? 'pdf-tools' : (engine === 'image' ? 'image-tools' : 'enhanced'));
    return {
      id,
      slug: id,
      name,
      category: sectorId,
      categoryLabel: sectorId,
      sectorId,
      subcategoryId,
      description,
      keywords: tags,
      tags,
      path: `tools/${dir}/${id}.html`,
      modulePath: `./tools/${dir}/${id}.js`,
      icon,
      popular,
      trending: popular,
      status: 'Tested',
      createdAt: CREATED,
      updatedAt: UPDATED,
      engine,
      inputFormats,
      outputFormats,
      requiresUpload,
      supportsDownload,
      related: []
    };
  })
);
