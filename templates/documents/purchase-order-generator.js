import {
  businessInfoSection,
  customerInfoSection,
  lineItemsRepeater,
  summaryAndNotesSections
} from './commercial-base.js';

export const PO_SCHEMA = {
  documentTitle: 'Purchase Order',
  numberPrefix: 'PO',
  showHsn: true,
  showTax: true,
  showDiscount: true,
  defaultTemplate: 'classic',
  defaultPageSize: 'a4',
  defaults: {
    businessName: 'Metro Manufacturing Co.',
    businessLogo: '',
    businessAddress: 'Plot 18 Industrial Estate, Ahmedabad',
    businessPhone: '+91 98250 98765',
    businessEmail: 'po@metromfg.example',
    businessGstin: '24ABCDE4321H1Z8',
    businessState: '24-Gujarat',
    currency: 'INR',
    documentNumber: '',
    poDate: '',
    expectedDeliveryDate: '',
    shippingMethod: 'Road Freight',
    customerName: 'National Steel Suppliers',
    customerGstin: '24PQRST1234M1Z3',
    billingAddress: 'GIDC Phase II, Surat, GJ',
    shippingAddress: 'Plot 18 Industrial Estate, Ahmedabad, GJ',
    customerPhone: '+91 98790 54321',
    customerEmail: 'orders@nationalsteel.example',
    items: [
      { description: '304 Stainless Steel Sheet (2mm)', hsn: '7219', qty: 25, unit: 'pcs', unitPrice: 3200, discountPct: 2, taxPct: 18 },
      { description: 'Industrial Fastener Box (M10)', hsn: '7318', qty: 10, unit: 'box', unitPrice: 850, discountPct: 0, taxPct: 18 }
    ],
    overallDiscountType: 'percent',
    overallDiscountValue: 0,
    additionalCharges: 1200,
    taxMode: 'exclusive',
    enableRoundOff: true,
    notes: 'Include PO number on all packing slips and invoices.',
    terms: 'Delivery within 7 business days. Inspection upon arrival.',
    signatoryName: 'Procurement Head'
  },
  previewMeta: [
    { label: 'PO Date', field: 'poDate' },
    { label: 'Expected Delivery', field: 'expectedDeliveryDate' },
    { label: 'Shipping Method', field: 'shippingMethod' }
  ],
  parties: [
    {
      title: 'Vendor / Supplier',
      fields: [
        { field: 'customerName', strong: true },
        { field: 'billingAddress' },
        { field: 'customerGstin', prefix: 'GSTIN: ', mono: true },
        { field: 'customerPhone', prefix: 'Ph: ' }
      ]
    },
    {
      title: 'Ship To',
      fields: [{ field: 'shippingAddress' }]
    }
  ],
  sections: [
    businessInfoSection({ includeLogo: true }),
    {
      title: 'Purchase Order Details',
      fields: [
        { name: 'documentNumber', label: 'PO Number', type: 'text', required: true, mono: true },
        { name: 'poDate', label: 'PO Date', type: 'date', required: true },
        { name: 'expectedDeliveryDate', label: 'Expected Delivery Date', type: 'date' },
        { name: 'shippingMethod', label: 'Shipping Method', type: 'select', options: ['Road Freight', 'Courier / Express', 'Air Cargo', 'Self Pickup'] }
      ]
    },
    customerInfoSection({ sectionTitle: 'Vendor Information', nameLabel: 'Vendor Name', includeGstin: true, includeShipping: true }),
    lineItemsRepeater({ includeHsn: true, includeDiscount: true, includeTax: true }),
    ...summaryAndNotesSections({ includeTaxMode: true })
  ]
};
