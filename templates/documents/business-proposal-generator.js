import {
  businessInfoSection,
  customerInfoSection,
  lineItemsRepeater,
  summaryAndNotesSections
} from './commercial-base.js';

export const BUSINESS_PROPOSAL_SCHEMA = {
  kind: 'proposal',
  documentTitle: 'Business Proposal',
  numberPrefix: 'PROP',
  showHsn: false,
  showTax: true,
  showDiscount: true,
  defaultTemplate: 'modern',
  defaultPageSize: 'a4',
  exampleText: 'Combines narrative Executive Summary & Scope sections with an interactive deliverables pricing table.',
  defaults: {
    businessName: 'Northstar Advisory & Tech',
    businessLogo: '',
    businessAddress: 'Level 8, Cyberhub, Gurugram 122002',
    businessPhone: '+91 124 456 7890',
    businessEmail: 'proposals@northstar.example',
    businessGstin: '06ABCDE2233N1Z2',
    businessState: '06-Haryana',
    currency: 'INR',
    documentNumber: '',
    proposalDate: '',
    validUntil: '',
    projectTitle: 'Omnichannel Customer Portal & Analytics Rollout',
    customerName: 'Vanguard Healthcare Group',
    customerGstin: '',
    billingAddress: 'DLF Phase III, Gurugram 122010',
    customerPhone: '+91 98100 77889',
    customerEmail: 'strategy@vanguardhealth.example',
    executiveSummary: 'This proposal outlines an end-to-end 8-week engagement to modernize Vanguard Healthcare Group’s patient & partner self-service portal, reducing manual support tickets by 40% while maintaining strict client-side data privacy.',
    scopeDetails: 'Phase 1 (Weeks 1-2): UX Audit, Information Architecture & Design System.\nPhase 2 (Weeks 3-6): Frontend Engineering, Performance Optimization & Accessibility QA.\nPhase 3 (Weeks 7-8): UAT, Edge Deployment & Team Handover.',
    items: [
      { description: 'Phase 1: UX Research, Wireframes & Design System', qty: 1, unit: 'service', unitPrice: 55000, discountPct: 0, taxPct: 18 },
      { description: 'Phase 2: Frontend Architecture & Core Workflows', qty: 1, unit: 'service', unitPrice: 120000, discountPct: 5, taxPct: 18 },
      { description: 'Phase 3: QA Testing, WCAG Audit & Production Rollout', qty: 1, unit: 'service', unitPrice: 35000, discountPct: 0, taxPct: 18 }
    ],
    overallDiscountType: 'percent',
    overallDiscountValue: 0,
    additionalCharges: 0,
    taxMode: 'exclusive',
    enableRoundOff: true,
    notes: 'Timeline begins upon written approval and advance milestone remittance.',
    terms: 'Milestone billing: 40% kickoff, 40% staging delivery, 20% production sign-off.',
    signatoryName: 'Managing Partner'
  },
  previewMeta: [
    { label: 'Proposal Date', field: 'proposalDate' },
    { label: 'Valid Until', field: 'validUntil' },
    { label: 'Project Title', field: 'projectTitle' }
  ],
  parties: [
    {
      title: 'Prepared For',
      fields: [
        { field: 'customerName', strong: true },
        { field: 'billingAddress' },
        { field: 'customerPhone', prefix: 'Ph: ' },
        { field: 'customerEmail' }
      ]
    }
  ],
  sections: [
    businessInfoSection({ includeLogo: true }),
    {
      title: 'Proposal Metadata & Narrative',
      fields: [
        { name: 'documentNumber', label: 'Proposal Number', type: 'text', required: true, mono: true },
        { name: 'proposalDate', label: 'Proposal Date', type: 'date', required: true },
        { name: 'validUntil', label: 'Valid Until', type: 'date' },
        { name: 'projectTitle', label: 'Project / Engagement Title', type: 'text', required: true, fullWidth: true },
        { name: 'executiveSummary', label: 'Executive Summary', type: 'textarea', required: true, fullWidth: true },
        { name: 'scopeDetails', label: 'Scope, Timeline & Deliverables', type: 'textarea', fullWidth: true }
      ]
    },
    customerInfoSection({ sectionTitle: 'Client Organization', nameLabel: 'Client Name', includeGstin: false, includeShipping: false }),
    lineItemsRepeater({ includeHsn: false, includeDiscount: true, includeTax: true }),
    ...summaryAndNotesSections({ includeTaxMode: true })
  ]
};
