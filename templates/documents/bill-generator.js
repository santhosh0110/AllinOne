import {
  businessInfoSection,
  customerInfoSection,
  lineItemsRepeater,
  summaryAndNotesSections
} from './commercial-base.js';

export const BILL_SCHEMA = {
  documentTitle: 'Retail & Service Bill',
  numberPrefix: 'BILL',
  showHsn: false,
  showTax: true,
  showDiscount: true,
  defaultTemplate: 'thermal',
  defaultPageSize: 'receipt',
  exampleText: 'Switch between 80mm Receipt and A4 Standard at the top toolbar for instant POS or desk printing.',
  defaults: {
    businessName: 'Sunrise Fresh Mart',
    businessLogo: '',
    businessAddress: '14 Market Street, Chennai',
    businessPhone: '+91 98400 55443',
    businessEmail: '',
    businessGstin: '',
    businessState: '33-Tamil Nadu',
    currency: 'INR',
    documentNumber: '',
    invoiceDate: '',
    paymentMode: 'UPI',
    customerName: 'Walk-in Customer',
    customerPhone: '',
    items: [
      { description: 'Organic Basmati Rice (5kg)', qty: 1, unit: 'pcs', unitPrice: 540, discountPct: 0, taxPct: 5 },
      { description: 'Cold-Pressed Groundnut Oil (1L)', qty: 2, unit: 'pcs', unitPrice: 320, discountPct: 5, taxPct: 5 }
    ],
    overallDiscountType: 'fixed',
    overallDiscountValue: 0,
    additionalCharges: 0,
    taxMode: 'inclusive',
    enableRoundOff: true,
    notes: 'Goods once sold will be exchanged within 7 days with bill.',
    terms: '',
    signatoryName: 'Cashier'
  },
  previewMeta: [
    { label: 'Bill Date', field: 'invoiceDate' },
    { label: 'Payment Mode', field: 'paymentMode' }
  ],
  parties: [
    {
      title: 'Customer',
      fields: [
        { field: 'customerName', strong: true },
        { field: 'customerPhone', prefix: 'Ph: ' }
      ]
    }
  ],
  sections: [
    businessInfoSection({ includeLogo: true }),
    {
      title: 'Bill Info',
      fields: [
        { name: 'documentNumber', label: 'Bill Number', type: 'text', required: true, mono: true },
        { name: 'invoiceDate', label: 'Bill Date', type: 'date', required: true },
        { name: 'paymentMode', label: 'Payment Mode', type: 'select', options: ['Cash', 'UPI', 'Card', 'Bank Transfer'] }
      ]
    },
    customerInfoSection({ sectionTitle: 'Customer Info', includeGstin: false, includeShipping: false }),
    lineItemsRepeater({ includeHsn: false, includeDiscount: true, includeTax: true }),
    ...summaryAndNotesSections({ includeTaxMode: true })
  ]
};
