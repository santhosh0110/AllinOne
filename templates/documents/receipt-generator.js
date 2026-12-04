import { businessInfoSection } from './commercial-base.js';

export const RECEIPT_SCHEMA = {
  kind: 'receipt-simple',
  documentTitle: 'Payment Receipt',
  numberPrefix: 'RCPT',
  defaultTemplate: 'minimal',
  defaultPageSize: 'a4',
  exampleText: 'Generates an official payment acknowledgment receipt with automatic amount-in-words conversion and payment reference tracking.',
  defaults: {
    businessName: 'Horizon Academy & Consulting',
    businessLogo: '',
    businessAddress: '15 Park View Road, Pune 411004',
    businessPhone: '+91 98230 11224',
    businessEmail: 'accounts@horizonacademy.example',
    businessGstin: '',
    businessState: '27-Maharashtra',
    currency: 'INR',
    documentNumber: '',
    receiptDate: '',
    receivedFrom: 'Rohan Sharma',
    payerContact: '+91 98111 22334',
    payerAddress: 'Kothrud, Pune 411038',
    amountReceived: 12500,
    paymentMethod: 'UPI / Instant Transfer',
    transactionRef: 'UPI-4189201189',
    paymentPurpose: 'Full-Stack Web Cohort Tuition Fee (Batch Q2)',
    notes: 'Payment received with thanks. Subject to realization for cheque/draft payments.',
    terms: 'Keep this receipt for your financial records.',
    signatoryName: 'Authorized Cashier'
  },
  previewMeta: [
    { label: 'Receipt Date', field: 'receiptDate' },
    { label: 'Payment Method', field: 'paymentMethod' },
    { label: 'Reference No.', field: 'transactionRef' },
    { label: 'Purpose', field: 'paymentPurpose' }
  ],
  parties: [
    {
      title: 'Received From',
      fields: [
        { field: 'receivedFrom', strong: true },
        { field: 'payerAddress' },
        { field: 'payerContact', prefix: 'Contact: ' }
      ]
    }
  ],
  sections: [
    businessInfoSection({ includeLogo: true }),
    {
      title: 'Receipt & Payment Details',
      fields: [
        { name: 'documentNumber', label: 'Receipt Number', type: 'text', required: true, mono: true },
        { name: 'receiptDate', label: 'Receipt Date', type: 'date', required: true },
        { name: 'receivedFrom', label: 'Received From (Payer Name)', type: 'text', required: true },
        { name: 'payerContact', label: 'Payer Phone / Email', type: 'text' },
        { name: 'payerAddress', label: 'Payer Address', type: 'textarea' },
        { name: 'amountReceived', label: 'Amount Received', type: 'number', required: true, min: 0.01 },
        { name: 'paymentMethod', label: 'Payment Method', type: 'select', required: true, options: ['Cash', 'UPI / Instant Transfer', 'Bank Transfer (NEFT/RTGS/IMPS)', 'Card', 'Cheque / DD'] },
        { name: 'transactionRef', label: 'Transaction / Cheque Reference', type: 'text', mono: true },
        { name: 'paymentPurpose', label: 'Payment Purpose / Against Invoice #', type: 'text', required: true, fullWidth: true }
      ]
    },
    {
      title: 'Notes & Signatory',
      fields: [
        { name: 'notes', label: 'Notes', type: 'textarea', fullWidth: true },
        { name: 'terms', label: 'Terms & Conditions', type: 'textarea', fullWidth: true },
        { name: 'signatoryName', label: 'Authorized Signatory / Collector', type: 'text' }
      ]
    }
  ]
};
