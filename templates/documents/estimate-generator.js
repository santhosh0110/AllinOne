import {
  businessInfoSection,
  customerInfoSection,
  lineItemsRepeater,
  summaryAndNotesSections
} from './commercial-base.js';

export const ESTIMATE_SCHEMA = {
  documentTitle: 'Cost Estimate',
  numberPrefix: 'EST',
  showHsn: false,
  showTax: true,
  showDiscount: true,
  defaultTemplate: 'classic',
  defaultPageSize: 'a4',
  defaults: {
    businessName: 'BuildRight Renovations',
    businessLogo: '',
    businessAddress: '90 Oak Avenue, Pune',
    businessPhone: '+91 97654 32100',
    businessEmail: 'estimates@buildright.example',
    businessGstin: '',
    businessState: '27-Maharashtra',
    currency: 'INR',
    documentNumber: '',
    estimateDate: '',
    validUntil: '',
    projectTitle: 'Office Interior & Electrical Upgrade',
    customerName: 'Neha Verma',
    billingAddress: 'Flat 402, Baner Road, Pune',
    customerPhone: '+91 98220 11122',
    customerEmail: 'neha@example.com',
    items: [
      { description: 'Interior Painting (2 coats low-VOC)', qty: 1200, unit: 'pcs', unitPrice: 28, discountPct: 0, taxPct: 18 },
      { description: 'LED Panel Lighting & Wiring Labor', qty: 16, unit: 'hrs', unitPrice: 750, discountPct: 5, taxPct: 18 }
    ],
    overallDiscountType: 'percent',
    overallDiscountValue: 0,
    additionalCharges: 1500,
    taxMode: 'exclusive',
    enableRoundOff: true,
    notes: 'Estimate subject to final on-site measurement.',
    terms: 'Material prices valid for 15 days.',
    signatoryName: 'Project Estimator'
  },
  previewMeta: [
    { label: 'Estimate Date', field: 'estimateDate' },
    { label: 'Valid Until', field: 'validUntil' },
    { label: 'Project', field: 'projectTitle' }
  ],
  parties: [
    {
      title: 'Prepared For',
      fields: [
        { field: 'customerName', strong: true },
        { field: 'billingAddress' },
        { field: 'customerPhone', prefix: 'Ph: ' }
      ]
    }
  ],
  sections: [
    businessInfoSection({ includeLogo: true }),
    {
      title: 'Estimate Details',
      fields: [
        { name: 'documentNumber', label: 'Estimate Number', type: 'text', required: true, mono: true },
        { name: 'estimateDate', label: 'Estimate Date', type: 'date', required: true },
        { name: 'validUntil', label: 'Valid Until', type: 'date' },
        { name: 'projectTitle', label: 'Project / Job Title', type: 'text', fullWidth: true }
      ]
    },
    customerInfoSection({ sectionTitle: 'Client Details', includeGstin: false, includeShipping: false }),
    lineItemsRepeater({ includeHsn: false, includeDiscount: true, includeTax: true }),
    ...summaryAndNotesSections({ includeTaxMode: true })
  ]
};
