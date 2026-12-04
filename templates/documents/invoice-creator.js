import { INDIAN_STATES } from '../../shared/document-engine/calculation-engine.js';
import {
  businessInfoSection,
  customerInfoSection,
  lineItemsRepeater,
  summaryAndNotesSections
} from './commercial-base.js';

export const INVOICE_SCHEMA = {
  documentTitle: 'Tax Invoice',
  numberPrefix: 'INV',
  showHsn: true,
  showTax: true,
  showDiscount: true,
  defaultTemplate: 'modern',
  defaultPageSize: 'a4',
  exampleText: 'Set Business State = 29-Karnataka and Place of Supply = 29-Karnataka for CGST+SGST, or change Place of Supply to 27-Maharashtra to switch automatically to IGST.',
  defaults: {
    businessName: 'Apex Digital Studio',
    businessLogo: '',
    businessAddress: '42 Indiranagar, Bengaluru, KA 560038',
    businessPhone: '+91 98450 11223',
    businessEmail: 'billing@apexstudio.example',
    businessGstin: '29ABCDE1234F1Z5',
    businessState: '29-Karnataka',
    currency: 'INR',
    documentNumber: '',
    invoiceDate: '',
    dueDate: '',
    placeOfSupply: '29-Karnataka',
    paymentTerms: 'Net 15 Days',
    customerName: 'Bluewave Retail Pvt Ltd',
    customerGstin: '29XYZAB5678G1Z9',
    billingAddress: '88 Residency Road, Bengaluru, KA 560025',
    shippingAddress: '88 Residency Road, Bengaluru, KA 560025',
    customerPhone: '+91 99001 22334',
    customerEmail: 'ap@bluewave.example',
    items: [
      { description: 'Web Portal UI Architecture & Development', hsn: '998314', qty: 1, unit: 'service', unitPrice: 45000, discountPct: 5, taxPct: 18 },
      { description: 'Cloudflare Pages & Edge Deployment Setup', hsn: '998313', qty: 2, unit: 'hrs', unitPrice: 2500, discountPct: 0, taxPct: 18 }
    ],
    overallDiscountType: 'percent',
    overallDiscountValue: 0,
    additionalCharges: 0,
    taxMode: 'exclusive',
    enableRoundOff: true,
    notes: 'Thank you for your business!',
    terms: 'Payment due within 15 days. Quote invoice number on bank transfer.',
    signatoryName: 'Authorized Signatory'
  },
  previewMeta: [
    { label: 'Invoice Date', field: 'invoiceDate' },
    { label: 'Due Date', field: 'dueDate' },
    { label: 'Place of Supply', field: 'placeOfSupply' },
    { label: 'Payment Terms', field: 'paymentTerms' }
  ],
  parties: [
    {
      title: 'Bill To',
      fields: [
        { field: 'customerName', strong: true },
        { field: 'billingAddress' },
        { field: 'customerGstin', prefix: 'GSTIN: ', mono: true },
        { field: 'customerPhone', prefix: 'Ph: ' },
        { field: 'customerEmail' }
      ]
    },
    {
      title: 'Ship To',
      fields: [
        { field: 'shippingAddress' },
        { field: 'placeOfSupply', prefix: 'Supply: ' }
      ]
    }
  ],
  sections: [
    businessInfoSection({ includeLogo: true }),
    {
      title: 'Invoice Details',
      fields: [
        { name: 'documentNumber', label: 'Invoice Number', type: 'text', required: true, mono: true },
        { name: 'invoiceDate', label: 'Invoice Date', type: 'date', required: true },
        { name: 'dueDate', label: 'Due Date', type: 'date' },
        { name: 'placeOfSupply', label: 'Place of Supply', type: 'select', options: [{ value: '', label: 'Select state...' }, ...INDIAN_STATES.map((s) => ({ value: s, label: s }))] },
        { name: 'paymentTerms', label: 'Payment Terms', type: 'select', options: ['Due on Receipt', 'Net 7 Days', 'Net 15 Days', 'Net 30 Days', 'Net 45 Days'] }
      ]
    },
    customerInfoSection({ includeGstin: true, includeShipping: true }),
    lineItemsRepeater({ includeHsn: true, includeDiscount: true, includeTax: true }),
    ...summaryAndNotesSections({ includeTaxMode: true })
  ]
};
