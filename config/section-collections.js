import { getToolById } from './tool-registry.js';

/**
 * Curated collections for the Horizontal Top Navbar sections:
 * Converters, Document Tools, Business Tools, and Productivity.
 */
export const SECTION_DEFINITIONS = Object.freeze({
  converters: {
    id: 'converters',
    badge: 'Converters · Instant & Local',
    title: 'Precision Converters',
    subtitle: 'Convert units, currencies, structured data formats, text casing, and color models cleanly in your browser.',
    searchPlaceholder: 'Filter converters (e.g. distance, CSV, Base64, MPG, color)...',
    groups: [
      {
        id: 'unit-converters',
        name: 'Unit & Measurement Converters',
        description: 'Physical units for distance, length, weight, temperature, fuel economy, cooking, and farm acreage.',
        icon: 'Scale',
        toolIds: [
          'distance-converter',
          'weight-converter',
          'length-converter',
          'temperature-converter',
          'mpg-l100km-kml-converter',
          'farm-land-area-converter',
          'crop-yield-per-hectare-calculator',
          'baking-unit-converter',
          'oven-temperature-converter'
        ]
      },
      {
        id: 'currency-converters',
        name: 'Currency & Tax Converters',
        description: 'Convert FX spreads, GST inclusive/exclusive amounts, reverse sales tax, and salary periods.',
        icon: 'Coins',
        toolIds: [
          'currency-exchange-fee-calculator',
          'gst-calculator',
          'sales-tax-reverse-calculator',
          'salary-calculator'
        ]
      },
      {
        id: 'data-converters',
        name: 'File, Data & Encoding Converters',
        description: 'Transform CSV, TSV, JSON, YAML, XML, Markdown, HTML, SQL, JSONL, ZIP archives, Base64, and timestamps locally.',
        icon: 'Database',
        toolIds: [
          'csv-to-json-converter',
          'json-to-csv-converter',
          'tsv-csv-converter',
          'yaml-to-json-file-converter',
          'xml-to-json-converter',
          'json-to-xml-converter',
          'markdown-to-html-converter',
          'html-to-markdown-converter',
          'jsonl-ndjson-converter',
          'sql-insert-converter',
          'zip-archive-creator',
          'zip-archive-extractor',
          'data-storage-unit-converter',
          'base64-encoder-decoder',
          'url-encoder-decoder',
          'timestamp-converter',
          'markdown-to-plain-stripper',
          'json-formatter',
          'env-json-config-converter'
        ]
      },
      {
        id: 'text-converters',
        name: 'Text, Language & Color Converters',
        description: 'Text case conversion, SEO URL slugs, Morse code, NATO alphabet, citations, and HEX/RGB/HSL.',
        icon: 'CaseSensitive',
        toolIds: [
          'case-converter',
          'slug-url-generator',
          'morse-code-translator',
          'nato-phonetic-alphabet-converter',
          'headline-capitalization-checker',
          'citation-apa-mla-formatter',
          'color-hex-rgb-hsl-converter'
        ]
      }
    ]
  },

  'document-tools': {
    id: 'document-tools',
    badge: '38 Dynamic Document Generators',
    title: 'Dynamic Document Tools',
    subtitle: 'Create GST invoices, proforma invoices, offer & experience letters, rental agreements, NDAs, contracts, salary slips, resumes, SOPs & certificates with stamps, QR, e-signature & multi-format ZIP export.',
    searchPlaceholder: 'Filter document tools (e.g. GST invoice, proforma, offer letter, rental agreement, NDA, resume)...',
    groups: [
      {
        id: 'billing-invoices',
        name: 'Invoices & Commercial Billing',
        description: 'GST CGST/SGST vs. IGST invoices, proforma invoices, credit/debit notes, retail bills, receipts, donation & rent receipts.',
        icon: 'FileSpreadsheet',
        toolIds: [
          'invoice-creator',
          'gst-invoice-generator',
          'proforma-invoice-generator',
          'credit-note-generator',
          'bill-generator',
          'receipt-generator',
          'rent-receipt-generator',
          'donation-receipt-generator',
          'payment-reminder-letter-generator'
        ]
      },
      {
        id: 'quotes-orders-logistics',
        name: 'Quotations, Orders, Dispatch & Warranty',
        description: 'Formal quotations, cost estimates, purchase orders, packing slips, warranty cards, and delivery challans.',
        icon: 'ClipboardList',
        toolIds: [
          'quotation-generator',
          'estimate-generator',
          'purchase-order-generator',
          'delivery-challan-generator',
          'packing-slip-generator',
          'warranty-card-generator'
        ]
      },
      {
        id: 'payroll-expense-hr',
        name: 'Payroll, Expenses & HR Letters',
        description: 'Salary slips, expense vouchers, business proposals, and employment offer, appointment, experience & resignation letters.',
        icon: 'UserCheck',
        toolIds: [
          'salary-slip-generator',
          'expense-voucher-generator',
          'business-proposal-generator',
          'employee-document-generator',
          'offer-letter-generator',
          'appointment-letter-generator',
          'experience-letter-generator',
          'resignation-letter-generator'
        ]
      },
      {
        id: 'structured-docs',
        name: 'Career, Documentation, Contracts & Governance',
        description: 'Build ATS-friendly resumes, rental agreements, cover letters, technical docs, SOPs, policies, meeting minutes, reports, and certificates locally.',
        icon: 'BookOpen',
        toolIds: [
          'resume-builder',
          'cover-letter-generator',
          'rental-agreement-generator',
          'technical-documentation-builder',
          'sop-generator',
          'policy-generator',
          'meeting-minutes-creator',
          'report-generator',
          'certificate-generator',
          'letter-generator',
          'proposal-template-builder',
          'nda-agreement-generator',
          'service-agreement-generator',
          'project-status-report-generator',
          'internship-certificate-generator'
        ]
      }
    ]
  },

  'pdf-tools': {
    id: 'pdf-tools',
    badge: '22 Client-Side PDF Utilities',
    title: 'PDF Tools Workspace',
    subtitle: 'Merge, split, compress, rotate, reorder, watermark, stamp headers/footers, edit metadata, standardize pages, compare, flatten & convert PDFs 100% locally.',
    searchPlaceholder: 'Filter PDF tools (e.g. merge, split, metadata, header, compare, rotate)...',
    groups: [
      {
        id: 'pdf-organize',
        name: 'Organize, Merge, Split & Resize',
        description: 'Combine PDFs, split ranges, insert blank pages, extract odd/even pages, standardize A4/Letter sizes, reorder, rotate, or crop margins.',
        icon: 'FileText',
        toolIds: [
          'merge-pdf',
          'split-pdf',
          'reorder-pdf-pages',
          'extract-pdf-pages',
          'pdf-odd-even-extractor',
          'pdf-blank-page-inserter',
          'pdf-standardize-pages',
          'rotate-pdf-pages',
          'crop-pdf-pages'
        ]
      },
      {
        id: 'pdf-annotate-secure',
        name: 'Annotate, Metadata, Forms & Privacy',
        description: 'Add watermarks, running headers/footers, Page X of Y numbers, edit PDF metadata, compare two PDFs, fill AcroForms, compress, and flatten.',
        icon: 'Shield',
        toolIds: [
          'compress-pdf',
          'watermark-pdf',
          'pdf-header-footer-stamping',
          'sign-stamp-pdf',
          'page-numbers-pdf',
          'pdf-metadata-editor',
          'pdf-compare-inspector',
          'fill-pdf-forms',
          'protect-pdf-metadata',
          'flatten-pdf-pages'
        ]
      },
      {
        id: 'pdf-convert-extract',
        name: 'Convert & Extract',
        description: 'Render PDF pages to PNG/JPG images, pack images into a PDF, and extract selectable text cleanly.',
        icon: 'Images',
        toolIds: [
          'pdf-to-images',
          'images-to-pdf',
          'extract-pdf-text'
        ]
      }
    ]
  },

  'image-tools': {
    id: 'image-tools',
    badge: '22 Browser Image & SVG Tools',
    title: 'Image Tools Studio',
    subtitle: 'Resize, crop, compress, round avatars, frame mockups, split grids, strip EXIF, redact sensitive areas, caption banners & sanitize SVGs locally.',
    searchPlaceholder: 'Filter image tools (e.g. resize, round corners, mockup, exif, grid, blur, svg)...',
    groups: [
      {
        id: 'image-resize-convert',
        name: 'Resize, Crop, Split & Convert',
        description: 'Compression, resizing, cropping, N×M grid splitting, rotation/flip, and PNG/JPG/WebP/BMP conversion.',
        icon: 'Image',
        toolIds: [
          'image-resizer',
          'image-compressor',
          'image-cropper',
          'image-grid-splitter',
          'image-format-converter',
          'image-rotate-flip',
          'social-media-image-resizer',
          'passport-photo-resizer'
        ]
      },
      {
        id: 'image-edit-effects',
        name: 'Frames, Effects, Redaction & Watermarking',
        description: 'Round corners/avatars, mockup window framing, privacy pixelation, watermarks, chroma removal, filters, and favicons.',
        icon: 'Wand2',
        toolIds: [
          'image-round-corners',
          'image-mockup-framer',
          'image-pixelate-blur-redactor',
          'image-watermark-tool',
          'image-background-remover',
          'image-filters-studio',
          'favicon-app-icon-generator',
          'image-caption-banner-maker',
          'image-collage-grid-maker'
        ]
      },
      {
        id: 'image-inspect-brand',
        name: 'Privacy Cleaning, Inspection & Vector',
        description: 'Strip EXIF/GPS camera data, benchmark format file sizes, inspect metadata, extract palettes, and sanitize SVGs.',
        icon: 'Palette',
        toolIds: [
          'image-exif-cleaner',
          'image-compare-overlay-checker',
          'image-metadata-viewer',
          'image-color-palette-extractor',
          'svg-sanitizer-previewer'
        ]
      }
    ]
  },

  'business-tools': {
    id: 'business-tools',
    badge: 'Retail, Operations & Finance',
    title: 'Business Tools & Utilities',
    subtitle: 'Manage inventory reorder points, profit margins, pricing sensitivity, expense vouchers, and sales/shift operations.',
    searchPlaceholder: 'Filter business utilities (e.g. margin, inventory, break-even, LTV)...',
    groups: [
      {
        id: 'inventory-stock',
        name: 'Inventory & Stock Management',
        description: 'Reorder point formulas, parcel dimensional weights, EAN-13/UPC-A validation, and delivery notes.',
        icon: 'Package',
        toolIds: [
          'inventory-reorder-point-calculator',
          'eoq-economic-order-calculator',
          'container-load-cbm-calculator',
          'pallet-tihi-stacking-calculator',
          'shipping-dimensional-weight-calculator',
          'retail-sku-barcode-ean-validator',
          'delivery-challan-generator',
          'purchase-order-generator'
        ]
      },
      {
        id: 'profit-margin',
        name: 'Profit, Margin & Pricing',
        description: 'Markup vs. gross margin analysis, sale volume lift, line-item tax builders, quotes, and estimates.',
        icon: 'TrendingUp',
        toolIds: [
          'profit-margin-markup-calculator',
          'discount-margin-impact-calculator',
          'marketplace-net-payout-calculator',
          'fba-fulfillment-margin-calculator',
          'break-even-roas-calculator',
          'invoice-line-total-builder',
          'quotation-generator',
          'estimate-generator'
        ]
      },
      {
        id: 'pricing-tools',
        name: 'Billing, Expense & Cash Management',
        description: 'Day-to-day till counting, expense claims, meeting cost tracking, invoices, and bills.',
        icon: 'Wallet',
        toolIds: [
          'expense-voucher-generator',
          'cash-register-till-counter',
          'meeting-cost-calculator',
          'consulting-retainer-fee-calculator',
          'freelance-minimum-hourly-rate-calculator',
          'cap-rate-noi-calculator',
          'bill-generator',
          'receipt-generator'
        ]
      },
      {
        id: 'expense-sales',
        name: 'Sales & Growth Metrics',
        description: 'Break-even units, customer LTV:CAC ratio, staff shift labor %, GST invoices, and proposals.',
        icon: 'BarChart3',
        toolIds: [
          'break-even-units-calculator',
          'customer-ltv-cac-calculator',
          'staff-shift-coverage-calculator',
          'invoice-creator',
          'gst-invoice-generator',
          'business-proposal-generator'
        ]
      }
    ]
  },

  productivity: {
    id: 'productivity',
    badge: 'Focus, Planning & Workflows',
    title: 'Productivity Workspace',
    subtitle: 'Plan tasks, track habits, run Pomodoro focus blocks, manage checklists, and coordinate schedules across timezones.',
    searchPlaceholder: 'Filter productivity tools (e.g. todo, Pomodoro, habit, meeting, timer)...',
    groups: [
      {
        id: 'task-planner',
        name: 'Task & Priority Planners',
        description: 'Organize to-dos locally, prioritize by urgency/importance, and balance household or team chores.',
        icon: 'CheckSquare',
        toolIds: [
          'todo-list',
          'daily-focus-time-blocker',
          'eisenhower-matrix-sorter',
          'chore-rotation-generator',
          'family-chore-fairness-splitter',
          'decision-matrix-scorer'
        ]
      },
      {
        id: 'habit-tracker',
        name: 'Habit, Focus & Wellness Trackers',
        description: 'Track streaks, deep-work vs. meeting ratios, morning routines, and paced breathing breaks.',
        icon: 'Flame',
        toolIds: [
          'habit-streak-calculator',
          'focus-ratio-analyzer',
          'morning-routine-planner',
          'stress-breathing-pacer'
        ]
      },
      {
        id: 'time-tracker',
        name: 'Time & Focus Timers',
        description: 'Pomodoro work sprints, high-precision stopwatch, event countdowns, and weekly timesheets.',
        icon: 'Clock',
        toolIds: [
          'pomodoro-timer',
          'stopwatch',
          'countdown-timer',
          'work-hours-timesheet-calculator',
          'pomodoro-study-blocks-planner'
        ]
      },
      {
        id: 'checklists-notes',
        name: 'Checklists, Notes & Text Cleanup',
        description: 'Browser-local daily notes, smart travel packing checklists, fridge storage, and batch text tools.',
        icon: 'FileText',
        toolIds: [
          'daily-notes',
          'packing-list-generator',
          'fridge-storage-planner',
          'remove-duplicate-lines',
          'find-and-replace-batch'
        ]
      },
      {
        id: 'meeting-schedule',
        name: 'Meeting & Schedule Planners',
        description: 'Multi-timezone meeting overlap, workday deadlines, PERT task estimates, and sprint capacity.',
        icon: 'CalendarRange',
        toolIds: [
          'timezone-meeting-planner',
          'deadline-workday-calculator',
          'study-schedule-planner',
          'event-countdown-milestone-planner',
          'project-buffer-estimator',
          'team-capacity-planner'
        ]
      }
    ]
  }
});

export function getSectionTools(sectionId) {
  const def = SECTION_DEFINITIONS[sectionId];
  if (!def) return [];
  const seen = new Set();
  const list = [];
  for (const g of def.groups) {
    for (const id of g.toolIds) {
      if (seen.has(id)) continue;
      const tool = getToolById(id);
      if (tool) {
        seen.add(id);
        list.push(tool);
      }
    }
  }
  return list;
}
