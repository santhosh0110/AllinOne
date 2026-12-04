import { validateDocumentState } from '../../shared/document-engine/validation-engine.js';

export const STRUCTURED_DOC_SCHEMAS = {
  'resume-builder': {
    kind: 'structured-doc',
    documentTitle: 'Professional Resume',
    numberPrefix: 'CV',
    defaultTemplate: 'modern',
    defaultPageSize: 'a4',
    defaults: {
      businessName: 'Ananya Krishnan',
      businessAddress: 'Bengaluru, India · linkedin.com/in/ananya-k',
      businessPhone: '+91 98450 11223',
      businessEmail: 'ananya@example.com',
      documentNumber: 'CV-01',
      issueDate: '2026-12-04',
      headline: 'Senior Frontend Engineer · Design Systems & Edge Web Apps',
      summary: '8+ years building fast, accessible Vanilla JS and web-standard applications on edge CDNs with sub-1s LCP and WCAG 2.2 AA compliance.',
      experience: [
        { role: 'Senior Frontend Engineer — Apex Cloud', period: '2023 – Present', highlights: 'Architected client-side document & PDF engine serving 100k+ monthly workflows.' },
        { role: 'UI Engineer — Vertex Systems', period: '2020 – 2023', highlights: 'Cut bundle payload by 48% and delivered cross-theme component tokens.' }
      ],
      education: 'B.E. Computer Science, VTU (2016)',
      skills: 'HTML5, CSS3, ES6+, Web Workers, Canvas, Web Crypto, Three.js, GSAP, Accessibility',
      signatoryName: 'Ananya Krishnan'
    },
    previewMeta: [{ label: 'Title', field: 'headline' }, { label: 'Education', field: 'education' }],
    buildSections: (s) => [
      { heading: 'Professional Summary', body: s.summary },
      { heading: 'Experience', items: (s.experience || []).map((e) => `${e.role} (${e.period}) — ${e.highlights}`) },
      { heading: 'Core Skills', body: s.skills },
      { heading: 'Education', body: s.education }
    ],
    sections: [
      {
        title: 'Candidate Details',
        fields: [
          { name: 'businessName', label: 'Full Name', type: 'text', required: true },
          { name: 'headline', label: 'Role Headline', type: 'text', required: true },
          { name: 'businessEmail', label: 'Email', type: 'email', required: true },
          { name: 'businessPhone', label: 'Phone', type: 'tel' },
          { name: 'businessAddress', label: 'Location & Links', type: 'text', fullWidth: true },
          { name: 'summary', label: 'Professional Summary', type: 'textarea', required: true, fullWidth: true }
        ]
      },
      {
        type: 'repeater',
        name: 'experience',
        title: 'Work Experience',
        rowLabel: 'Role',
        addLabel: 'Add Role',
        minRows: 1,
        columns: [
          { name: 'role', label: 'Role & Company', type: 'text', required: true },
          { name: 'period', label: 'Period', type: 'text', required: true },
          { name: 'highlights', label: 'Key Impact', type: 'textarea', fullWidth: true }
        ],
        createEmptyRow: () => ({ role: '', period: '', highlights: '' })
      },
      {
        title: 'Skills & Education',
        fields: [
          { name: 'skills', label: 'Skills (comma-separated)', type: 'textarea', fullWidth: true },
          { name: 'education', label: 'Education', type: 'text', fullWidth: true }
        ]
      }
    ]
  },

  'cover-letter-generator': {
    kind: 'letter',
    documentTitle: 'Cover Letter',
    numberPrefix: 'CL',
    defaultTemplate: 'classic',
    defaultPageSize: 'a4',
    defaults: {
      businessName: 'Rohan Sharma',
      businessAddress: 'Pune, India',
      businessPhone: '+91 98230 11224',
      businessEmail: 'rohan@example.com',
      documentNumber: 'CL-01',
      issueDate: '2026-12-04',
      recipientName: 'Hiring Manager',
      companyName: 'CloudScale Systems',
      targetRole: 'Product Engineer',
      openingHook: 'I am excited to apply for the Product Engineer position at CloudScale Systems, where my background in fast browser-first tools aligns directly with your mission.',
      bodyDetails: 'Recently I built client-side PDF and conversion workflows with zero external server overhead, automated 60+ test suites, and maintained strict WCAG 2.2 accessibility.',
      closingNote: 'Thank you for your time and consideration. I welcome the opportunity to discuss how I can contribute to your team.',
      signatoryName: 'Rohan Sharma'
    },
    previewMeta: [{ label: 'Date', field: 'issueDate' }, { label: 'Company', field: 'companyName' }, { label: 'Role', field: 'targetRole' }],
    parties: [{ title: 'To', fields: [{ field: 'recipientName', strong: true }, { field: 'companyName' }] }],
    buildLetterParagraphs: (s) => [
      `Subject: Application for ${s.targetRole || 'Role'} at ${s.companyName || 'Organization'}`,
      `Dear ${s.recipientName || 'Hiring Manager'},`,
      s.openingHook,
      s.bodyDetails,
      s.closingNote
    ].filter(Boolean),
    sections: [
      {
        title: 'Sender & Recipient',
        fields: [
          { name: 'businessName', label: 'Your Name', type: 'text', required: true },
          { name: 'businessEmail', label: 'Your Email', type: 'email', required: true },
          { name: 'businessPhone', label: 'Phone', type: 'tel' },
          { name: 'issueDate', label: 'Date', type: 'date', required: true },
          { name: 'recipientName', label: 'Recipient Name', type: 'text', required: true },
          { name: 'companyName', label: 'Target Company', type: 'text', required: true },
          { name: 'targetRole', label: 'Target Role', type: 'text', required: true }
        ]
      },
      {
        title: 'Letter Body',
        fields: [
          { name: 'openingHook', label: 'Opening Paragraph', type: 'textarea', required: true, fullWidth: true },
          { name: 'bodyDetails', label: 'Experience Highlights', type: 'textarea', required: true, fullWidth: true },
          { name: 'closingNote', label: 'Closing Paragraph', type: 'textarea', fullWidth: true },
          { name: 'signatoryName', label: 'Signature Name', type: 'text' }
        ]
      }
    ]
  },

  'technical-documentation-builder': {
    kind: 'structured-doc',
    documentTitle: 'Technical Documentation',
    numberPrefix: 'DOC',
    defaultTemplate: 'minimal',
    defaultPageSize: 'a4',
    defaults: {
      businessName: 'Engineering Docs',
      documentNumber: 'TECH-1.0',
      issueDate: '2026-12-04',
      moduleName: 'Local File & PDF Worker Pipeline',
      overview: 'Client-side Web Worker & WASM-free pipeline verifying file magic bytes before processing locally.',
      prerequisites: 'Modern browser with ES6 modules, Canvas 2D, and Web Crypto support.',
      docSteps: [
        { stepTitle: '1. Validate Input', detail: 'Run validateUploadedFiles() to verify non-empty bytes and magic headers.' },
        { stepTitle: '2. Execute Transform', detail: 'Invoke pure engine module cleanly without blocking UI thread.' },
        { stepTitle: '3. Verify & Export', detail: 'Verify output bytes cleanly and release temporary Blob URLs.' }
      ],
      notes: 'Zero data transmitted outside user browser.',
      signatoryName: 'Architecture Team'
    },
    previewMeta: [{ label: 'Module', field: 'moduleName' }, { label: 'Version', field: 'documentNumber' }, { label: 'Updated', field: 'issueDate' }],
    buildSections: (s) => [
      { heading: 'Overview', body: s.overview },
      { heading: 'Prerequisites', body: s.prerequisites },
      { heading: 'Architecture & Workflow', items: (s.docSteps || []).map((x) => `${x.stepTitle}: ${x.detail}`) }
    ],
    sections: [
      {
        title: 'Document Header',
        fields: [
          { name: 'businessName', label: 'Organization / Team', type: 'text', required: true },
          { name: 'documentNumber', label: 'Doc Version', type: 'text', required: true },
          { name: 'moduleName', label: 'System / Feature Title', type: 'text', required: true, fullWidth: true },
          { name: 'overview', label: 'Architecture Overview', type: 'textarea', required: true, fullWidth: true },
          { name: 'prerequisites', label: 'Prerequisites', type: 'textarea', fullWidth: true }
        ]
      },
      {
        type: 'repeater',
        name: 'docSteps',
        title: 'Specification Sections',
        rowLabel: 'Section',
        addLabel: 'Add Section',
        minRows: 1,
        columns: [
          { name: 'stepTitle', label: 'Section Heading', type: 'text', required: true },
          { name: 'detail', label: 'Technical Details', type: 'textarea', fullWidth: true }
        ],
        createEmptyRow: () => ({ stepTitle: '', detail: '' })
      }
    ]
  },

  'sop-generator': {
    kind: 'structured-doc',
    documentTitle: 'Standard Operating Procedure',
    numberPrefix: 'SOP',
    defaultTemplate: 'classic',
    defaultPageSize: 'a4',
    defaults: {
      businessName: 'Operations Excellence',
      documentNumber: 'SOP-OPS-04',
      issueDate: '2026-12-04',
      procedureTitle: 'Weekly Release & Static Edge Verification',
      ownerRole: 'Release Lead',
      scope: 'Applies to all public web releases deployed to Cloudflare Pages.',
      sopSteps: [
        { stepName: 'Run Regression Tests', instruction: 'Execute npm test cleanly and verify zero failures across unit & integration specs.' },
        { stepName: 'Rebuild Static Manifests', instruction: 'Run generate-tool-pages.mjs and build-manifests.mjs to sync routes & sitemap.' }
      ],
      signatoryName: 'Head of Operations'
    },
    previewMeta: [{ label: 'SOP ID', field: 'documentNumber' }, { label: 'Effective', field: 'issueDate' }, { label: 'Owner', field: 'ownerRole' }],
    buildSections: (s) => [
      { heading: 'Procedure Title & Scope', body: `${s.procedureTitle} — ${s.scope}` },
      { heading: 'Procedure Steps', items: (s.sopSteps || []).map((st, i) => `${i + 1}. ${st.stepName}: ${st.instruction}`) }
    ],
    sections: [
      {
        title: 'SOP Metadata',
        fields: [
          { name: 'businessName', label: 'Department / Company', type: 'text', required: true },
          { name: 'documentNumber', label: 'SOP Code', type: 'text', required: true },
          { name: 'issueDate', label: 'Effective Date', type: 'date', required: true },
          { name: 'ownerRole', label: 'Process Owner', type: 'text', required: true },
          { name: 'procedureTitle', label: 'Procedure Title', type: 'text', required: true, fullWidth: true },
          { name: 'scope', label: 'Purpose & Scope', type: 'textarea', fullWidth: true }
        ]
      },
      {
        type: 'repeater',
        name: 'sopSteps',
        title: 'Step-by-Step Instructions',
        rowLabel: 'Step',
        addLabel: 'Add Step',
        minRows: 1,
        columns: [
          { name: 'stepName', label: 'Step Title', type: 'text', required: true },
          { name: 'instruction', label: 'Detailed Action', type: 'textarea', required: true, fullWidth: true }
        ],
        createEmptyRow: () => ({ stepName: '', instruction: '' })
      }
    ]
  },

  'policy-generator': {
    kind: 'structured-doc',
    documentTitle: 'Company Policy',
    numberPrefix: 'POL',
    defaultTemplate: 'classic',
    defaultPageSize: 'a4',
    defaults: {
      businessName: 'Meridian Workspace Pvt Ltd',
      documentNumber: 'POL-SEC-2026',
      issueDate: '2026-12-04',
      policyTitle: 'Local-First Data Handling & Privacy Policy',
      purpose: 'Define mandatory standards keeping user files, credentials, and personal records strictly local in browser sessions.',
      clauses: [
        { clauseTitle: 'Zero Server Upload', clauseBody: 'Sensitive documents and images must never be uploaded to third-party endpoints without explicit consent.' },
        { clauseTitle: 'Access Control', clauseBody: 'Administrative routes are restricted via Cloudflare Access Zero Trust authentication.' }
      ],
      signatoryName: 'Compliance Officer'
    },
    previewMeta: [{ label: 'Policy ID', field: 'documentNumber' }, { label: 'Effective', field: 'issueDate' }],
    buildSections: (s) => [
      { heading: s.policyTitle, body: s.purpose },
      { heading: 'Policy Clauses', items: (s.clauses || []).map((c) => `${c.clauseTitle}: ${c.clauseBody}`) }
    ],
    sections: [
      {
        title: 'Policy Header',
        fields: [
          { name: 'businessName', label: 'Organization Name', type: 'text', required: true },
          { name: 'documentNumber', label: 'Policy ID', type: 'text', required: true },
          { name: 'issueDate', label: 'Effective Date', type: 'date', required: true },
          { name: 'policyTitle', label: 'Policy Title', type: 'text', required: true, fullWidth: true },
          { name: 'purpose', label: 'Policy Purpose & Applicability', type: 'textarea', required: true, fullWidth: true }
        ]
      },
      {
        type: 'repeater',
        name: 'clauses',
        title: 'Policy Sections',
        rowLabel: 'Clause',
        addLabel: 'Add Clause',
        minRows: 1,
        columns: [
          { name: 'clauseTitle', label: 'Clause Heading', type: 'text', required: true },
          { name: 'clauseBody', label: 'Policy Statement', type: 'textarea', required: true, fullWidth: true }
        ],
        createEmptyRow: () => ({ clauseTitle: '', clauseBody: '' })
      }
    ]
  },

  'meeting-minutes-creator': {
    kind: 'structured-doc',
    documentTitle: 'Meeting Minutes (MoM)',
    numberPrefix: 'MOM',
    defaultTemplate: 'modern',
    defaultPageSize: 'a4',
    defaults: {
      businessName: 'Product & Engineering Sync',
      documentNumber: 'MOM-42',
      issueDate: '2026-12-04',
      attendees: 'Ananya, Vikram, Priya, Siddharth',
      agendaSummary: 'Reviewed Q4 roadmap, PDF client engine launch readiness & mobile search ergonomics.',
      actionItems: [
        { owner: 'Ananya', task: 'Verify PDF worker MIME handling across Edge & Safari', dueDate: '2026-12-08' },
        { owner: 'Vikram', task: 'Complete mobile responsive QA across 320px–768px', dueDate: '2026-12-09' }
      ],
      signatoryName: 'Meeting Facilitator'
    },
    previewMeta: [{ label: 'Meeting Date', field: 'issueDate' }, { label: 'Attendees', field: 'attendees' }],
    buildSections: (s) => [
      { heading: 'Agenda & Key Decisions', body: s.agendaSummary },
      { heading: 'Action Items', items: (s.actionItems || []).map((a) => `[${a.owner}] ${a.task} (Due: ${a.dueDate})`) }
    ],
    sections: [
      {
        title: 'Meeting Details',
        fields: [
          { name: 'businessName', label: 'Meeting Title / Team', type: 'text', required: true },
          { name: 'documentNumber', label: 'Minutes #', type: 'text', required: true },
          { name: 'issueDate', label: 'Meeting Date', type: 'date', required: true },
          { name: 'attendees', label: 'Attendees', type: 'text', required: true, fullWidth: true },
          { name: 'agendaSummary', label: 'Discussion & Decisions Summary', type: 'textarea', required: true, fullWidth: true }
        ]
      },
      {
        type: 'repeater',
        name: 'actionItems',
        title: 'Action Items',
        rowLabel: 'Action',
        addLabel: 'Add Action Item',
        minRows: 1,
        columns: [
          { name: 'owner', label: 'Owner', type: 'text', required: true },
          { name: 'task', label: 'Action Task', type: 'text', required: true },
          { name: 'dueDate', label: 'Due Date', type: 'date' }
        ],
        createEmptyRow: () => ({ owner: '', task: '', dueDate: '' })
      }
    ]
  },

  'report-generator': {
    kind: 'structured-doc',
    documentTitle: 'Executive Summary Report',
    numberPrefix: 'RPT',
    defaultTemplate: 'modern',
    defaultPageSize: 'a4',
    defaults: {
      businessName: 'Northstar Analytics',
      documentNumber: 'RPT-Q4',
      issueDate: '2026-12-04',
      reportTitle: 'Q4 Operational Performance & Delivery Report',
      executiveOverview: 'Static edge delivery kept bandwidth costs at $0 while expanding platform coverage to 446 active client-side utilities.',
      findings: [
        { metric: 'Test Suite Pass Rate', result: '100% across unit & integration suites' },
        { metric: 'Edge Static Cache Hit', result: '99.4% served from Cloudflare Pages' }
      ],
      recommendation: 'Proceed with gradual rollout of remaining roadmap sector utilities.',
      signatoryName: 'Operations Director'
    },
    previewMeta: [{ label: 'Report ID', field: 'documentNumber' }, { label: 'Date', field: 'issueDate' }],
    buildSections: (s) => [
      { heading: s.reportTitle, body: s.executiveOverview },
      { heading: 'Key Findings & Metrics', items: (s.findings || []).map((f) => `${f.metric}: ${f.result}`) },
      { heading: 'Next Recommendations', body: s.recommendation }
    ],
    sections: [
      {
        title: 'Report Details',
        fields: [
          { name: 'businessName', label: 'Organization', type: 'text', required: true },
          { name: 'documentNumber', label: 'Report Reference', type: 'text', required: true },
          { name: 'issueDate', label: 'Report Date', type: 'date', required: true },
          { name: 'reportTitle', label: 'Report Headline', type: 'text', required: true, fullWidth: true },
          { name: 'executiveOverview', label: 'Executive Summary', type: 'textarea', required: true, fullWidth: true },
          { name: 'recommendation', label: 'Recommendations', type: 'textarea', fullWidth: true }
        ]
      },
      {
        type: 'repeater',
        name: 'findings',
        title: 'Metrics & Findings',
        rowLabel: 'Metric',
        addLabel: 'Add Metric Row',
        minRows: 1,
        columns: [
          { name: 'metric', label: 'Metric / KPI Name', type: 'text', required: true },
          { name: 'result', label: 'Observed Outcome', type: 'text', required: true }
        ],
        createEmptyRow: () => ({ metric: '', result: '' })
      }
    ]
  },

  'certificate-generator': {
    kind: 'structured-doc',
    documentTitle: 'Certificate of Completion',
    numberPrefix: 'CERT',
    defaultTemplate: 'classic',
    defaultPageSize: 'a4',
    defaults: {
      businessName: 'Horizon Academy',
      documentNumber: 'CERT-2026-109',
      issueDate: '2026-12-04',
      recipientName: 'Meera Patel',
      achievementTitle: 'Full-Stack Web Engineering & Privacy Architecture',
      citationText: 'Awarded for successfully designing and shipping production web workflows with zero accessibility regressions.',
      signatoryName: 'Program Director'
    },
    previewMeta: [{ label: 'Certificate ID', field: 'documentNumber' }, { label: 'Awarded On', field: 'issueDate' }],
    buildSections: (s) => [
      { heading: 'Presented To', body: `${s.recipientName} — in recognition of completing ${s.achievementTitle}.` },
      { heading: 'Citation', body: s.citationText }
    ],
    sections: [
      {
        title: 'Certificate Details',
        fields: [
          { name: 'businessName', label: 'Issuing Organization', type: 'text', required: true },
          { name: 'documentNumber', label: 'Certificate ID', type: 'text', required: true },
          { name: 'issueDate', label: 'Award Date', type: 'date', required: true },
          { name: 'recipientName', label: 'Recipient Name', type: 'text', required: true },
          { name: 'achievementTitle', label: 'Course / Award Title', type: 'text', required: true, fullWidth: true },
          { name: 'citationText', label: 'Citation Description', type: 'textarea', fullWidth: true },
          { name: 'signatoryName', label: 'Authorized Signatory', type: 'text', required: true }
        ]
      }
    ]
  },

  'letter-generator': {
    kind: 'letter',
    documentTitle: 'Formal Business Letter',
    numberPrefix: 'LTR',
    defaultTemplate: 'classic',
    defaultPageSize: 'a4',
    defaults: {
      businessName: 'Evergreen Enterprises',
      businessAddress: '45 Marine Drive, Mumbai 400001',
      businessEmail: 'office@evergreen.example',
      documentNumber: 'LTR-2026-08',
      issueDate: '2026-12-04',
      recipientName: 'Mr. Vikram Nair',
      recipientOrg: 'National Logistics Corp',
      subject: 'Authorization for Scheduled Dispatch Collection',
      paragraphOne: 'Please accept this letter as formal authorization for our logistics representative to collect parcel batch #8821 on our behalf.',
      paragraphTwo: 'Kindly verify government ID at the gate counter and issue a stamped delivery challan copy upon handover.',
      signatoryName: 'Authorized Signatory'
    },
    previewMeta: [{ label: 'Date', field: 'issueDate' }, { label: 'Reference', field: 'documentNumber' }],
    parties: [{ title: 'Recipient', fields: [{ field: 'recipientName', strong: true }, { field: 'recipientOrg' }] }],
    buildLetterParagraphs: (s) => [
      `Subject: ${s.subject || 'Official Communication'}`,
      `Dear ${s.recipientName || 'Sir/Madam'},`,
      s.paragraphOne,
      s.paragraphTwo,
      'Yours sincerely,'
    ].filter(Boolean),
    sections: [
      {
        title: 'Letterhead & Recipient',
        fields: [
          { name: 'businessName', label: 'Sender Organization', type: 'text', required: true },
          { name: 'documentNumber', label: 'Reference #', type: 'text', required: true },
          { name: 'issueDate', label: 'Date', type: 'date', required: true },
          { name: 'recipientName', label: 'Recipient Name', type: 'text', required: true },
          { name: 'recipientOrg', label: 'Recipient Organization', type: 'text' },
          { name: 'subject', label: 'Letter Subject', type: 'text', required: true, fullWidth: true }
        ]
      },
      {
        title: 'Letter Content',
        fields: [
          { name: 'paragraphOne', label: 'Opening Paragraph', type: 'textarea', required: true, fullWidth: true },
          { name: 'paragraphTwo', label: 'Supporting Paragraph', type: 'textarea', fullWidth: true },
          { name: 'signatoryName', label: 'Signatory', type: 'text', required: true }
        ]
      }
    ]
  },

  'proposal-template-builder': {
    kind: 'structured-doc',
    documentTitle: 'Project Proposal Outline',
    numberPrefix: 'PTP',
    defaultTemplate: 'modern',
    defaultPageSize: 'a4',
    defaults: {
      businessName: 'Studio Delta',
      documentNumber: 'PTP-104',
      issueDate: '2026-12-04',
      clientName: 'Bluewave Retail',
      goalSummary: 'Launch a lightweight customer portal with rapid mobile performance and offline-safe document workflows.',
      milestones: [
        { phase: 'Milestone 1 (Week 1–2)', deliverable: 'Discovery, UI System Tokens & Architecture Sign-off' },
        { phase: 'Milestone 2 (Week 3–5)', deliverable: 'Core Implementation, Testing & Cloudflare Pages Launch' }
      ],
      signatoryName: 'Engagement Lead'
    },
    previewMeta: [{ label: 'Client', field: 'clientName' }, { label: 'Proposal #', field: 'documentNumber' }, { label: 'Date', field: 'issueDate' }],
    buildSections: (s) => [
      { heading: 'Objective & Scope', body: s.goalSummary },
      { heading: 'Delivery Milestones', items: (s.milestones || []).map((m) => `${m.phase}: ${m.deliverable}`) }
    ],
    sections: [
      {
        title: 'Proposal Metadata',
        fields: [
          { name: 'businessName', label: 'Your Company', type: 'text', required: true },
          { name: 'clientName', label: 'Client Name', type: 'text', required: true },
          { name: 'documentNumber', label: 'Proposal #', type: 'text', required: true },
          { name: 'issueDate', label: 'Date', type: 'date', required: true },
          { name: 'goalSummary', label: 'Goal & Scope Overview', type: 'textarea', required: true, fullWidth: true }
        ]
      },
      {
        type: 'repeater',
        name: 'milestones',
        title: 'Milestones',
        rowLabel: 'Milestone',
        addLabel: 'Add Milestone',
        minRows: 1,
        columns: [
          { name: 'phase', label: 'Phase / Timeline', type: 'text', required: true },
          { name: 'deliverable', label: 'Deliverables', type: 'text', required: true }
        ],
        createEmptyRow: () => ({ phase: '', deliverable: '' })
      }
    ]
  }
};

export function validateStructuredSchemas() {
  return Object.entries(STRUCTURED_DOC_SCHEMAS).map(([id, schema]) => ({
    id,
    ...validateDocumentState(schema, schema.defaults)
  }));
}
