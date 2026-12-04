import { INDIAN_STATES } from '../../shared/document-engine/calculation-engine.js';
import {
  businessInfoSection,
  customerInfoSection,
  lineItemsRepeater,
  summaryAndNotesSections
} from './commercial-base.js';

export const QUOTATION_SCHEMA = {
  documentTitle: 'Quotation',
  numberPrefix: 'QT',
  showHsn: true,
  showTax: true,
  showDiscount: true,
  defaultTemplate: 'modern',
  defaultPageSize: 'a4',
  defaults: {
    businessName: 'Vertex Systems & Design',
    businessLogo: '',
    businessAddress: '210 Cyber Towers, Hyderabad',
    businessPhone: '+91 90000 12345',
    businessEmail: 'sales@vertex.example',
    businessGstin: '36ABCDE9988K1Z1',
    businessState: '36-Telangana',
    currency: 'INR',
    documentNumber: '',
    quotationDate: '',
    validUntil: '',
    placeOfSupply: '36-Telangana',
    customerName: 'Horizon Logistics',
    customerGstin: '',
    billingAddress: '77 Jubilee Hills, Hyderabad',
    customerPhone: '+91 98855 44332',
    customerEmail: 'procurement@horizon.example',
    items: [
      { description: 'Custom Warehouse Dashboard Module', hsn: '998314', qty: 1, unit: 'set', unitPrice: 65000, discountPct: 10, taxPct: 18 },
      { description: 'Annual Maintenance & Support', hsn: '998313', qty: 12, unit: 'pcs', unitPrice: 3000, discountPct: 0, taxPct: 18 }
    ],
    overallDiscountType: 'percent',
    overallDiscountValue: 0,
    additionalCharges: 0,
    taxMode: 'exclusive',
    enableRoundOff: true,
    notes: 'Prices valid for 30 days from quotation date.',
    terms: '50% advance upon PO confirmation, 50% on delivery.',
    signatoryName: 'Sales Manager'
  },
  previewMeta: [
    { label: 'Quote Date', field: 'quotationDate' },
    { label: 'Valid Until', field: 'validUntil' },
    { label: 'Place of Supply', field: 'placeOfSupply' }
  ],
  parties: [
    {
      title: 'Quoted For',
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
      title: 'Quotation Details',
      fields: [
        { name: 'documentNumber', label: 'Quotation Number', type: 'text', required: true, mono: true },
        { name: 'quotationDate', label: 'Quotation Date', type: 'date', required: true },
        { name: 'validUntil', label: 'Valid Until', type: 'date' },
        { name: 'placeOfSupply', label: 'Place of Supply', type: 'select', options: [{ value: '', label: 'Select state...' }, ...INDIAN_STATES.map((s) => ({ value: s, label: s }))] }
      ]
    },
    customerInfoSection({ sectionTitle: 'Client Information', includeGstin: true, includeShipping: false }),
    lineItemsRepeater({ includeHsn: true, includeDiscount: true, includeTax: true }),
    ...summaryAndNotesSections({ includeTaxMode: true })
  ]
};
