import { INVOICE_SCHEMA } from './invoice-creator.js';

export const GST_INVOICE_SCHEMA = {
  ...INVOICE_SCHEMA,
  documentTitle: 'GST Tax Invoice',
  numberPrefix: 'GST',
  exampleText: 'Validates 15-character Indian GSTINs, splits CGST+SGST for intra-state or IGST for inter-state, and renders an HSN/SAC tax summary table.',
  defaults: {
    ...INVOICE_SCHEMA.defaults,
    reverseCharge: false,
    documentNumber: ''
  },
  sections: [
    {
      ...INVOICE_SCHEMA.sections[0],
      fields: INVOICE_SCHEMA.sections[0].fields.map((f) =>
        f.name === 'businessGstin' ? { ...f, required: true } : f
      )
    },
    {
      ...INVOICE_SCHEMA.sections[1],
      title: 'GST Invoice Details',
      fields: [
        ...INVOICE_SCHEMA.sections[1].fields,
        { name: 'reverseCharge', label: 'Supply subject to Reverse Charge (RCM)', type: 'checkbox' }
      ]
    },
    ...INVOICE_SCHEMA.sections.slice(2)
  ]
};
