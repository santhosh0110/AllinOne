import { validateDocumentState } from '../../shared/document-engine/validation-engine.js';
import {
  businessInfoSection,
  customerInfoSection,
  lineItemsRepeater,
  summaryAndNotesSections
} from './commercial-base.js';

export const ENHANCED_DOC_SCHEMAS = {
  'credit-note-generator': {
    kind: 'commercial',
    documentTitle: 'GST Credit / Debit Note',
    resolveTitle: (s) => (s.noteType === 'Debit Note' ? 'GST Debit Note' : 'GST Credit Note'),
    numberPrefix: 'CDN',
    defaultTemplate: 'crimson',
    defaultPageSize: 'a4',
    exampleText: 'Issue GST Credit Notes for sales returns/price reductions or Debit Notes for upward billing adjustments referencing the original invoice.',
    defaults: {
      noteType: 'Credit Note',
      businessName: 'Apex Digital Studio Pvt Ltd',
      businessLogo: '',
      businessAddress: '204 Residency Road, Bengaluru 560025',
      businessPhone: '+91 80 4123 9876',
      businessEmail: 'billing@apexdigital.example',
      businessGstin: '29ABCDE1234F1Z5',
      businessState: '29-Karnataka',
      currency: 'INR',
      documentNumber: '',
      issueDate: '',
      originalInvoiceNo: 'INV-202612-001',
      originalInvoiceDate: '2026-12-01',
      adjustmentReason: 'Quantity return & revised unit pricing adjustment',
      placeOfSupply: '29-Karnataka',
      customerName: 'Global Retail Solutions Ltd',
      customerGstin: '29XYZAB5678G1Z2',
      billingAddress: '88 Church Street, Bengaluru 560001',
      customerPhone: '+91 98450 22334',
      customerEmail: 'ap@globalretail.example',
      taxMode: 'exclusive',
      overallDiscountType: 'percent',
      overallDiscountValue: 0,
      additionalCharges: 0,
      enableRoundOff: true,
      items: [
        { description: 'Returned Wireless Scanner Unit (Serial #882)', hsn: '8471', qty: 2, unit: 'pcs', unitPrice: 4500, discountPct: 0, taxPct: 18 }
      ],
      notes: 'Adjusted against original invoice per mutual consent.',
      terms: 'Credit balance will be adjusted against upcoming invoices or refunded within 7 business days.',
      signatoryName: 'Authorized Finance Signatory'
    },
    previewMeta: [
      { label: 'Note Type', field: 'noteType' },
      { label: 'Issue Date', field: 'issueDate' },
      { label: 'Ref Invoice #', field: 'originalInvoiceNo' },
      { label: 'Ref Inv Date', field: 'originalInvoiceDate' },
      { label: 'Reason', field: 'adjustmentReason' },
      { label: 'Place of Supply', field: 'placeOfSupply' }
    ],
    parties: [
      {
        title: 'Recipient Details',
        fields: [
          { field: 'customerName', strong: true },
          { field: 'billingAddress' },
          { field: 'customerGstin', prefix: 'GSTIN: ' },
          { field: 'customerEmail' }
        ]
      }
    ],
    sections: [
      businessInfoSection({ requireGstin: true, includeLogo: true }),
      {
        title: 'Credit / Debit Note Reference',
        fields: [
          { name: 'noteType', label: 'Note Type', type: 'select', required: true, options: ['Credit Note', 'Debit Note'] },
          { name: 'documentNumber', label: 'Note Number', type: 'text', required: true, mono: true },
          { name: 'issueDate', label: 'Note Date', type: 'date', required: true },
          { name: 'originalInvoiceNo', label: 'Original Invoice #', type: 'text', required: true, mono: true },
          { name: 'originalInvoiceDate', label: 'Original Invoice Date', type: 'date', required: true },
          { name: 'placeOfSupply', label: 'Place of Supply', type: 'text' },
          { name: 'adjustmentReason', label: 'Adjustment Reason', type: 'text', required: true, fullWidth: true }
        ]
      },
      customerInfoSection({ includeGstin: true, includeShipping: false }),
      lineItemsRepeater({ includeHsn: true, includeDiscount: true, includeTax: true }),
      ...summaryAndNotesSections({ includeTaxMode: true })
    ]
  },

  'rent-receipt-generator': {
    kind: 'receipt-simple',
    documentTitle: 'HRA Rent Receipt',
    numberPrefix: 'RENT',
    defaultTemplate: 'emerald',
    defaultPageSize: 'a4',
    exampleText: 'Generate employer-compliant HRA Rent Receipts with landlord PAN, rented property address, occupancy period, and e-signature.',
    defaults: {
      businessName: 'Raghavendra Rao (Landlord)',
      businessLogo: '',
      businessAddress: 'Flat 402, Greenview Residency, Indiranagar, Bengaluru 560038',
      businessPhone: '+91 98451 99001',
      businessEmail: 'landlord@example.com',
      businessGstin: 'PAN: ABCPR1234K',
      currency: 'INR',
      documentNumber: 'RENT-202612-01',
      receiptDate: '2026-12-01',
      receivedFrom: 'Priya Nair (Tenant)',
      payerContact: 'EMP-4092 · Priya Nair',
      payerAddress: 'Flat 402, Greenview Residency, 100 Feet Road, Indiranagar, Bengaluru 560038',
      amountReceived: 28000,
      paymentMethod: 'Bank Transfer (NEFT/IMPS/UPI)',
      transactionRef: 'UTR-6620194481',
      paymentPurpose: 'Monthly Residential Rent for Period: 01 Dec 2026 to 31 Dec 2026',
      notes: 'Received sum towards monthly residential rent in full.',
      terms: 'Valid for income tax HRA exemption claims alongside rental agreement.',
      signatoryName: 'Raghavendra Rao (Landlord)'
    },
    previewMeta: [
      { label: 'Receipt Date', field: 'receiptDate' },
      { label: 'Payment Mode', field: 'paymentMethod' },
      { label: 'Bank Ref / UTR', field: 'transactionRef' },
      { label: 'Rental Period', field: 'paymentPurpose' }
    ],
    parties: [
      {
        title: 'Tenant & Rented Property',
        fields: [
          { field: 'receivedFrom', strong: true },
          { field: 'payerAddress' },
          { field: 'payerContact', prefix: 'Ref: ' }
        ]
      }
    ],
    sections: [
      {
        title: 'Landlord Details',
        fields: [
          { name: 'businessName', label: 'Landlord Name', type: 'text', required: true },
          { name: 'currency', label: 'Currency', type: 'select', options: [
            { value: 'INR', label: 'INR (₹)' },
            { value: 'USD', label: 'USD ($)' },
            { value: 'EUR', label: 'EUR (€)' },
            { value: 'GBP', label: 'GBP (£)' }
          ] },
          { name: 'businessGstin', label: 'Landlord PAN (Optional)', type: 'text', mono: true },
          { name: 'businessPhone', label: 'Landlord Phone', type: 'tel' },
          { name: 'businessAddress', label: 'Landlord Address', type: 'textarea', fullWidth: true }
        ]
      },
      {
        title: 'Tenant, Rent & Period',
        fields: [
          { name: 'documentNumber', label: 'Receipt #', type: 'text', required: true, mono: true },
          { name: 'receiptDate', label: 'Receipt Date', type: 'date', required: true },
          { name: 'receivedFrom', label: 'Tenant Full Name', type: 'text', required: true },
          { name: 'amountReceived', label: 'Rent Amount', type: 'number', required: true, min: 1 },
          { name: 'paymentMethod', label: 'Payment Mode', type: 'select', options: ['Bank Transfer (NEFT/IMPS/UPI)', 'UPI / Instant Transfer', 'Cheque', 'Cash'] },
          { name: 'transactionRef', label: 'Transaction / Cheque Ref', type: 'text', mono: true },
          { name: 'payerAddress', label: 'Rented Property Address', type: 'textarea', required: true, fullWidth: true },
          { name: 'paymentPurpose', label: 'Rental Period Description', type: 'text', required: true, fullWidth: true }
        ]
      },
      {
        title: 'Declaration & Signatory',
        fields: [
          { name: 'notes', label: 'Declaration Note', type: 'textarea', fullWidth: true },
          { name: 'signatoryName', label: 'Landlord Signature Name', type: 'text', required: true }
        ]
      }
    ]
  },

  'nda-agreement-generator': {
    kind: 'structured-doc',
    documentTitle: 'Mutual Non-Disclosure Agreement',
    numberPrefix: 'NDA',
    defaultTemplate: 'classic',
    defaultPageSize: 'a4',
    defaults: {
      businessName: 'Nimbus Software Labs Pvt Ltd',
      businessAddress: 'Bengaluru, Karnataka, India',
      businessEmail: 'legal@nimbuslabs.example',
      documentNumber: 'NDA-2026-01',
      issueDate: '2026-12-11',
      counterpartyName: 'Orion Ventures Advisory LLP',
      counterpartyAddress: 'BKC, Mumbai, Maharashtra, India',
      purpose: 'Evaluation of joint product integration, technical architecture, and commercial partnership.',
      termYears: '3 Years',
      governingLaw: 'Laws of India · Courts at Bengaluru, Karnataka',
      clauses: [
        { heading: 'Definition of Confidential Information', detail: 'Includes non-public source code, roadmaps, pricing sheets, customer lists, API credentials, and financial forecasts shared orally or in writing.' },
        { heading: 'Standard Exclusions', detail: 'Excludes information already public through no breach, independently developed without reference, or legally compelled to be disclosed.' },
        { heading: 'Return or Destruction', detail: 'Upon written request or termination, the Receiving Party will return or certify destruction of all confidential materials within 15 business days.' }
      ],
      notes: 'Draft template for general informational convenience; consult qualified legal counsel for binding execution.',
      signatoryName: 'Authorized Signatory — Nimbus Labs'
    },
    previewMeta: [
      { label: 'Effective Date', field: 'issueDate' },
      { label: 'Counterparty', field: 'counterpartyName' },
      { label: 'Survival Term', field: 'termYears' },
      { label: 'Jurisdiction', field: 'governingLaw' }
    ],
    buildSections: (s) => [
      { heading: 'Parties', body: `This Mutual Non-Disclosure Agreement is entered into between ${s.businessName} (${s.businessAddress}) and ${s.counterpartyName} (${s.counterpartyAddress}) effective ${s.issueDate}.` },
      { heading: 'Business Purpose', body: s.purpose },
      { heading: 'Operative Clauses', items: (s.clauses || []).map((c) => `${c.heading}: ${c.detail}`) },
      { heading: 'Term & Governing Law', body: `Confidentiality obligations survive for ${s.termYears}. Governed by: ${s.governingLaw}.` }
    ],
    sections: [
      {
        title: 'Parties & Jurisdiction',
        fields: [
          { name: 'businessName', label: 'Party A (Your Organization)', type: 'text', required: true },
          { name: 'businessEmail', label: 'Party A Contact Email', type: 'email' },
          { name: 'businessAddress', label: 'Party A Address', type: 'text', required: true, fullWidth: true },
          { name: 'counterpartyName', label: 'Party B (Counterparty)', type: 'text', required: true },
          { name: 'counterpartyAddress', label: 'Party B Address', type: 'text', required: true },
          { name: 'termYears', label: 'Confidentiality Term', type: 'text', required: true },
          { name: 'governingLaw', label: 'Governing Law / Jurisdiction', type: 'text', required: true },
          { name: 'purpose', label: 'Purpose of Disclosure', type: 'textarea', required: true, fullWidth: true }
        ]
      },
      {
        type: 'repeater',
        name: 'clauses',
        title: 'NDA Clauses',
        rowLabel: 'Clause',
        addLabel: 'Add Clause',
        minRows: 1,
        columns: [
          { name: 'heading', label: 'Clause Title', type: 'text', required: true },
          { name: 'detail', label: 'Clause Provision', type: 'textarea', required: true, fullWidth: true }
        ],
        createEmptyRow: () => ({ heading: '', detail: '' })
      },
      {
        title: 'Execution',
        fields: [
          { name: 'documentNumber', label: 'Agreement Ref #', type: 'text', required: true, mono: true },
          { name: 'issueDate', label: 'Effective Date', type: 'date', required: true },
          { name: 'signatoryName', label: 'Signatory Name', type: 'text', required: true },
          { name: 'notes', label: 'Legal Disclaimer / Note', type: 'textarea', fullWidth: true }
        ]
      }
    ],
    validate: (s) => validateDocumentState({ sections: [{ fields: [{ name: 'businessName', label: 'Party A', required: true }, { name: 'counterpartyName', label: 'Counterparty', required: true }] }] }, s)
  },

  'service-agreement-generator': {
    kind: 'structured-doc',
    documentTitle: 'Freelance Service Agreement & SoW',
    numberPrefix: 'MSA',
    defaultTemplate: 'modern',
    defaultPageSize: 'a4',
    defaults: {
      businessName: 'Arjun Menon Digital Consulting',
      businessAddress: 'Kochi, Kerala, India',
      businessEmail: 'arjun@menonconsulting.example',
      documentNumber: 'MSA-2026-08',
      issueDate: '2026-12-11',
      clientName: 'Brightleaf Commerce Inc.',
      clientContact: 'vp-product@brightleaf.example',
      projectTitle: 'Checkout Speed Optimization & Design System Audit',
      paymentTerms: '40% upfront deposit; 60% within 10 business days of final acceptance.',
      ipRights: 'Full intellectual property transfers to Client upon clearance of 100% of invoiced fees.',
      milestones: [
        { name: 'Phase 1 — Lighthouse & Core Web Vitals Audit', timeline: 'Week 1', fee: 'INR 45,000' },
        { name: 'Phase 2 — Production Refactor & Verified Handoff', timeline: 'Week 2–3', fee: 'INR 75,000' }
      ],
      notes: 'Out-of-scope change requests will be quoted via separate addendum before execution.',
      signatoryName: 'Arjun Menon'
    },
    previewMeta: [
      { label: 'Client', field: 'clientName' },
      { label: 'Engagement', field: 'projectTitle' },
      { label: 'Effective Date', field: 'issueDate' }
    ],
    buildSections: (s) => [
      { heading: 'Engagement Overview', body: `${s.businessName} agrees to deliver "${s.projectTitle}" for ${s.clientName} (${s.clientContact}).` },
      { heading: 'Scope & Milestone Fees', items: (s.milestones || []).map((m) => `${m.name} · ${m.timeline} — ${m.fee}`) },
      { heading: 'Payment Schedule', body: s.paymentTerms },
      { heading: 'Intellectual Property Rights', body: s.ipRights }
    ],
    sections: [
      {
        title: 'Provider & Client Details',
        fields: [
          { name: 'businessName', label: 'Consultant / Agency Name', type: 'text', required: true },
          { name: 'businessEmail', label: 'Provider Email', type: 'email' },
          { name: 'businessAddress', label: 'Provider Location', type: 'text', fullWidth: true },
          { name: 'clientName', label: 'Client Name', type: 'text', required: true },
          { name: 'clientContact', label: 'Client Contact Email', type: 'text' },
          { name: 'projectTitle', label: 'Project / SoW Title', type: 'text', required: true, fullWidth: true }
        ]
      },
      {
        type: 'repeater',
        name: 'milestones',
        title: 'Deliverable Milestones',
        rowLabel: 'Milestone',
        addLabel: 'Add Milestone',
        minRows: 1,
        columns: [
          { name: 'name', label: 'Deliverable', type: 'text', required: true },
          { name: 'timeline', label: 'Timeline', type: 'text', required: true },
          { name: 'fee', label: 'Fee Amount', type: 'text', required: true }
        ],
        createEmptyRow: () => ({ name: '', timeline: '', fee: '' })
      },
      {
        title: 'Commercial & Legal Terms',
        fields: [
          { name: 'documentNumber', label: 'Contract #', type: 'text', required: true, mono: true },
          { name: 'issueDate', label: 'Date', type: 'date', required: true },
          { name: 'paymentTerms', label: 'Payment Terms', type: 'textarea', required: true, fullWidth: true },
          { name: 'ipRights', label: 'Intellectual Property Clause', type: 'textarea', fullWidth: true },
          { name: 'signatoryName', label: 'Service Provider Signatory', type: 'text' }
        ]
      }
    ],
    validate: (s) => validateDocumentState({ sections: [{ fields: [{ name: 'businessName', label: 'Consultant', required: true }, { name: 'clientName', label: 'Client Name', required: true }] }] }, s)
  },

  'project-status-report-generator': {
    kind: 'structured-doc',
    documentTitle: 'Weekly Project Status Report',
    numberPrefix: 'PSR',
    defaultTemplate: 'emerald',
    defaultPageSize: 'a4',
    defaults: {
      businessName: 'Platform Engineering PMO',
      businessEmail: 'pmo@everydaykit.example',
      documentNumber: 'PSR-W50',
      issueDate: '2026-12-11',
      projectName: 'EverydayKit 2.0 Global Launch',
      healthStatus: 'GREEN — On Schedule',
      projectLead: 'Meera Sundaram',
      executiveSummary: 'All 40 sectors deployed to Cloudflare edge; offline PWA cache upgraded cleanly and zero P1 regressions open.',
      workstreams: [
        { area: 'Document Engine v2', owner: 'Core Team', status: 'Completed — Stamps, QR, E-Sign & ZIP Packs live' },
        { area: 'PDF & Image Studios', owner: 'Media Team', status: 'In QA — Thumbnail preview & flattening verified' }
      ],
      risksBlockers: 'Monitor Cloudflare Workers Builds custom domain DNS propagation after cutover.',
      nextPeriodPlan: 'Complete multi-region localization QA and onboard first sponsor showcase entries.',
      signatoryName: 'Meera Sundaram'
    },
    previewMeta: [
      { label: 'Project', field: 'projectName' },
      { label: 'Health Status', field: 'healthStatus' },
      { label: 'Project Lead', field: 'projectLead' },
      { label: 'Report Date', field: 'issueDate' }
    ],
    buildSections: (s) => [
      { heading: 'Executive Summary', body: s.executiveSummary },
      { heading: 'Workstream Updates', items: (s.workstreams || []).map((w) => `${w.area} (${w.owner}) — ${w.status}`) },
      { heading: 'Risks & Blockers', body: s.risksBlockers },
      { heading: 'Next Period Priorities', body: s.nextPeriodPlan }
    ],
    sections: [
      {
        title: 'Project Header & RAG Health',
        fields: [
          { name: 'businessName', label: 'Team / PMO Name', type: 'text', required: true },
          { name: 'projectName', label: 'Project Name', type: 'text', required: true },
          { name: 'healthStatus', label: 'Overall Health (RAG)', type: 'select', options: ['GREEN — On Schedule', 'AMBER — Minor Risks', 'RED — At Risk / Escalated'] },
          { name: 'projectLead', label: 'Project Lead', type: 'text', required: true },
          { name: 'documentNumber', label: 'Report Period / #', type: 'text', required: true, mono: true },
          { name: 'issueDate', label: 'Report Date', type: 'date', required: true },
          { name: 'executiveSummary', label: 'Executive Summary', type: 'textarea', required: true, fullWidth: true }
        ]
      },
      {
        type: 'repeater',
        name: 'workstreams',
        title: 'Workstream Progress',
        rowLabel: 'Workstream',
        addLabel: 'Add Workstream',
        minRows: 1,
        columns: [
          { name: 'area', label: 'Track / Feature', type: 'text', required: true },
          { name: 'owner', label: 'Owner', type: 'text', required: true },
          { name: 'status', label: 'Progress & Notes', type: 'text', required: true, fullWidth: true }
        ],
        createEmptyRow: () => ({ area: '', owner: '', status: '' })
      },
      {
        title: 'Risks & Next Steps',
        fields: [
          { name: 'risksBlockers', label: 'Risks & Mitigations', type: 'textarea', fullWidth: true },
          { name: 'nextPeriodPlan', label: 'Next Period Plan', type: 'textarea', fullWidth: true },
          { name: 'signatoryName', label: 'Prepared By', type: 'text' }
        ]
      }
    ],
    validate: (s) => validateDocumentState({ sections: [{ fields: [{ name: 'projectName', label: 'Project Name', required: true }] }] }, s)
  },

  'internship-certificate-generator': {
    kind: 'structured-doc',
    documentTitle: 'Certificate of Internship Completion',
    numberPrefix: 'INT',
    defaultTemplate: 'classic',
    defaultPageSize: 'a4',
    defaults: {
      businessName: 'Horizon Innovations Pvt Ltd',
      businessAddress: 'Hyderabad, Telangana, India',
      businessEmail: 'hr@horizoninnovations.example',
      documentNumber: 'INT-2026-104',
      issueDate: '2026-12-11',
      internName: 'Kavya Sharma',
      roleTrack: 'Full-Stack Web Engineering Intern',
      tenurePeriod: '01 June 2026 to 30 November 2026 (6 Months)',
      performanceHighlights: [
        { title: 'Delivered client-side document export modules with 100% unit test coverage.' },
        { title: 'Collaborated cleanly across accessibility audits and responsive CSS tokens.' }
      ],
      closingStatement: 'We commend Kavya Sharma for technical excellence, ownership, and professionalism throughout the internship tenure.',
      signatoryName: 'Vikramaditya Rao — Engineering Director'
    },
    previewMeta: [
      { label: 'Awarded To', field: 'internName' },
      { label: 'Internship Role', field: 'roleTrack' },
      { label: 'Duration', field: 'tenurePeriod' },
      { label: 'Issue Date', field: 'issueDate' }
    ],
    buildSections: (s) => [
      { heading: 'Certificate Citation', body: `This is to certify that ${s.internName} successfully completed an internship at ${s.businessName} as ${s.roleTrack} from ${s.tenurePeriod}.` },
      { heading: 'Key Contributions', items: (s.performanceHighlights || []).map((h) => h.title) },
      { heading: 'Commendation', body: s.closingStatement }
    ],
    sections: [
      {
        title: 'Issuer & Recipient',
        fields: [
          { name: 'businessName', label: 'Organization Name', type: 'text', required: true },
          { name: 'businessAddress', label: 'Organization City', type: 'text' },
          { name: 'internName', label: 'Intern / Recipient Name', type: 'text', required: true },
          { name: 'roleTrack', label: 'Internship Title / Track', type: 'text', required: true },
          { name: 'tenurePeriod', label: 'Tenure Period', type: 'text', required: true, fullWidth: true }
        ]
      },
      {
        type: 'repeater',
        name: 'performanceHighlights',
        title: 'Key Achievements',
        rowLabel: 'Achievement',
        addLabel: 'Add Achievement',
        minRows: 1,
        columns: [
          { name: 'title', label: 'Contribution Summary', type: 'text', required: true, fullWidth: true }
        ],
        createEmptyRow: () => ({ title: '' })
      },
      {
        title: 'Verification & Sign-Off',
        fields: [
          { name: 'documentNumber', label: 'Certificate ID', type: 'text', required: true, mono: true },
          { name: 'issueDate', label: 'Date of Issue', type: 'date', required: true },
          { name: 'closingStatement', label: 'Closing Commendation', type: 'textarea', fullWidth: true },
          { name: 'signatoryName', label: 'Authorizing Authority Name & Title', type: 'text', required: true }
        ]
      }
    ],
    validate: (s) => validateDocumentState({ sections: [{ fields: [{ name: 'businessName', label: 'Organization', required: true }, { name: 'internName', label: 'Intern Name', required: true }] }] }, s)
  }
};
