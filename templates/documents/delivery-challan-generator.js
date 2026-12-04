import {
  businessInfoSection,
  customerInfoSection,
  lineItemsRepeater
} from './commercial-base.js';

export const DELIVERY_CHALLAN_SCHEMA = {
  documentTitle: 'Delivery Challan',
  numberPrefix: 'DC',
  showHsn: true,
  showTax: false,
  showDiscount: false,
  showPricing: false,
  defaultTemplate: 'classic',
  defaultPageSize: 'a4',
  exampleText: 'Non-financial dispatch note listing item quantities, HSN codes, transport mode, and vehicle details without pricing columns.',
  defaults: {
    businessName: 'Kaveri Packaging Industries',
    businessLogo: '',
    businessAddress: 'Plot 74 Bommasandra Industrial Area, Bengaluru 560099',
    businessPhone: '+91 98451 66778',
    businessEmail: 'dispatch@kaveripack.example',
    businessGstin: '29ABCDE7766L1Z4',
    businessState: '29-Karnataka',
    currency: 'INR',
    documentNumber: '',
    challanDate: '',
    challanType: 'Supply of Goods (Job Work / Branch Transfer)',
    transportMode: 'Road Transport',
    vehicleNumber: 'KA-01-MN-4821',
    lrNumber: 'LR-882104',
    customerName: 'Deccan Beverages Pvt Ltd',
    customerGstin: '29LMNOP3344Q1Z7',
    billingAddress: 'Electronic City Phase I, Bengaluru 560100',
    shippingAddress: 'Warehouse B2, Electronic City Phase I, Bengaluru 560100',
    customerPhone: '+91 99450 33221',
    customerEmail: 'receiving@deccanbev.example',
    items: [
      { description: 'Corrugated 5-Ply Shipping Cartons (18x12x10 in)', hsn: '4819', qty: 500, unit: 'pcs', unitPrice: 0, discountPct: 0, taxPct: 0 },
      { description: 'BOPP Printed Packing Tape Rolls (72mm)', hsn: '3919', qty: 40, unit: 'box', unitPrice: 0, discountPct: 0, taxPct: 0 }
    ],
    notes: 'Goods dispatched in good condition. Not for sale — for job work / internal movement.',
    terms: 'Receiver must verify physical count upon unloading and sign delivery acknowledgment.',
    signatoryName: 'Dispatch Manager'
  },
  previewMeta: [
    { label: 'Challan Date', field: 'challanDate' },
    { label: 'Challan Type', field: 'challanType' },
    { label: 'Transport Mode', field: 'transportMode' },
    { label: 'Vehicle No.', field: 'vehicleNumber' },
    { label: 'LR / Docket No.', field: 'lrNumber' }
  ],
  parties: [
    {
      title: 'Consignee (Bill To)',
      fields: [
        { field: 'customerName', strong: true },
        { field: 'billingAddress' },
        { field: 'customerGstin', prefix: 'GSTIN: ', mono: true },
        { field: 'customerPhone', prefix: 'Ph: ' }
      ]
    },
    {
      title: 'Delivery Address',
      fields: [
        { field: 'shippingAddress' },
        { field: 'vehicleNumber', prefix: 'Vehicle: ', mono: true }
      ]
    }
  ],
  sections: [
    businessInfoSection({ includeLogo: true }),
    {
      title: 'Challan & Transport Details',
      fields: [
        { name: 'documentNumber', label: 'Challan Number', type: 'text', required: true, mono: true },
        { name: 'challanDate', label: 'Challan Date', type: 'date', required: true },
        { name: 'challanType', label: 'Challan Purpose', type: 'select', options: ['Supply of Goods (Job Work / Branch Transfer)', 'Sale on Approval Basis', 'Exhibition / Demo Movement', 'Returnable Material Dispatch'] },
        { name: 'transportMode', label: 'Mode of Transport', type: 'select', options: ['Road Transport', 'Courier / Parcel', 'Rail', 'Air Cargo', 'By Hand'] },
        { name: 'vehicleNumber', label: 'Vehicle Number', type: 'text', mono: true, placeholder: 'KA-01-AB-1234' },
        { name: 'lrNumber', label: 'LR / Consignment Note No.', type: 'text', mono: true }
      ]
    },
    customerInfoSection({ sectionTitle: 'Consignee Details', nameLabel: 'Consignee Name', includeGstin: true, includeShipping: true }),
    lineItemsRepeater({ includeHsn: true, includeDiscount: false, includeTax: false }),
    {
      title: 'Dispatch Notes & Signatory',
      fields: [
        { name: 'notes', label: 'Dispatch Notes', type: 'textarea', fullWidth: true },
        { name: 'terms', label: 'Acknowledgment Terms', type: 'textarea', fullWidth: true },
        { name: 'signatoryName', label: 'Authorized Dispatch Signatory', type: 'text' }
      ]
    }
  ]
};
