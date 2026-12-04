import { INDIAN_STATES } from '../../shared/document-engine/calculation-engine.js';

export function businessInfoSection({ requireGstin = false, includeLogo = true } = {}) {
  return {
    title: 'Business Information',
    fields: [
      { name: 'businessName', label: 'Business Name', type: 'text', required: true, placeholder: 'Acme Solutions Pvt Ltd' },
      { name: 'currency', label: 'Currency', type: 'select', defaultValue: 'INR', options: [
        { value: 'INR', label: 'INR (₹)' },
        { value: 'USD', label: 'USD ($)' },
        { value: 'EUR', label: 'EUR (€)' },
        { value: 'GBP', label: 'GBP (£)' }
      ] },
      ...(includeLogo ? [{ name: 'businessLogo', label: 'Business Logo', type: 'logo', fullWidth: true }] : []),
      { name: 'businessAddress', label: 'Business Address', type: 'textarea', placeholder: '123 MG Road, Bengaluru' },
      { name: 'businessPhone', label: 'Phone', type: 'tel', placeholder: '+91 98765 43210' },
      { name: 'businessEmail', label: 'Email', type: 'email', placeholder: 'billing@acme.example' },
      { name: 'businessGstin', label: 'Business GSTIN', type: 'text', required: requireGstin, validate: 'gstin', mono: true, placeholder: '29ABCDE1234F1Z5' },
      { name: 'businessState', label: 'Business State', type: 'select', options: [{ value: '', label: 'Select state...' }, ...INDIAN_STATES.map((s) => ({ value: s, label: s }))] }
    ]
  };
}

export function customerInfoSection({
  sectionTitle = 'Customer Information',
  nameLabel = 'Customer Name',
  includeGstin = true,
  includeShipping = true
} = {}) {
  const fields = [
    { name: 'customerName', label: nameLabel, type: 'text', required: true, placeholder: 'Global Tech India' },
    ...(includeGstin ? [{ name: 'customerGstin', label: 'Customer GSTIN', type: 'text', validate: 'gstin', mono: true, placeholder: '27XYZAB5678G1Z2' }] : []),
    { name: 'billingAddress', label: 'Billing Address', type: 'textarea', placeholder: '45 Marine Drive, Mumbai' },
    ...(includeShipping ? [{ name: 'shippingAddress', label: 'Shipping Address', type: 'textarea', placeholder: 'Same as billing or enter delivery address' }] : []),
    { name: 'customerPhone', label: 'Phone', type: 'tel', placeholder: '+91 99887 76655' },
    { name: 'customerEmail', label: 'Email', type: 'email', placeholder: 'accounts@client.example' }
  ];
  return { title: sectionTitle, fields };
}

export function lineItemsRepeater({ includeHsn = true, includeDiscount = true, includeTax = true } = {}) {
  const columns = [
    { name: 'description', label: 'Description', type: 'text', required: true, fullWidth: true, placeholder: 'Item or service description' },
    ...(includeHsn ? [{ name: 'hsn', label: 'HSN / SAC', type: 'text', placeholder: '998314' }] : []),
    { name: 'qty', label: 'Quantity', type: 'number', required: true, min: 0.01 },
    { name: 'unit', label: 'Unit', type: 'select', options: ['pcs', 'hrs', 'days', 'kg', 'box', 'set', 'service'] },
    { name: 'unitPrice', label: 'Unit Price', type: 'number', required: true, min: 0 },
    ...(includeDiscount ? [{ name: 'discountPct', label: 'Discount (%)', type: 'number', min: 0, max: 100 }] : []),
    ...(includeTax ? [{ name: 'taxPct', label: 'Tax (%)', type: 'number', min: 0, max: 100 }] : [])
  ];

  return {
    type: 'repeater',
    name: 'items',
    title: 'Line Items',
    rowLabel: 'Item',
    addLabel: 'Add Line Item',
    minRows: 1,
    columns,
    createEmptyRow: () => ({ description: '', hsn: '', qty: 1, unit: 'pcs', unitPrice: 0, discountPct: 0, taxPct: 18 })
  };
}

export function summaryAndNotesSections({ includeTaxMode = true } = {}) {
  return [
    {
      title: 'Discounts, Charges & Tax Options',
      fields: [
        { name: 'overallDiscountType', label: 'Overall Discount Type', type: 'radio', options: [{ value: 'percent', label: 'Percentage (%)' }, { value: 'fixed', label: 'Fixed Amount' }] },
        { name: 'overallDiscountValue', label: 'Overall Discount Value', type: 'number', min: 0 },
        { name: 'additionalCharges', label: 'Additional Charges (Shipping / Handling)', type: 'number', min: 0 },
        ...(includeTaxMode ? [{ name: 'taxMode', label: 'Tax Pricing Mode', type: 'select', options: [{ value: 'exclusive', label: 'Tax Exclusive (Add GST on top)' }, { value: 'inclusive', label: 'Tax Inclusive (Extract GST from price)' }] }] : []),
        { name: 'enableRoundOff', label: 'Round off final total to nearest whole unit', type: 'checkbox' }
      ]
    },
    {
      title: 'Notes, Terms & Signatory',
      fields: [
        { name: 'notes', label: 'Notes', type: 'textarea', fullWidth: true },
        { name: 'terms', label: 'Terms & Conditions', type: 'textarea', fullWidth: true },
        { name: 'signatoryName', label: 'Authorized Signatory Name', type: 'text' }
      ]
    }
  ];
}
