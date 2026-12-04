import {
  businessInfoSection,
  lineItemsRepeater
} from './commercial-base.js';

export const EXPENSE_VOUCHER_SCHEMA = {
  documentTitle: 'Expense Voucher',
  numberPrefix: 'VCH',
  showHsn: false,
  showTax: false,
  showDiscount: false,
  defaultTemplate: 'minimal',
  defaultPageSize: 'a4',
  exampleText: 'Tracks itemized employee/petty-cash expense claims, payment mode, cost center, and approval sign-off.',
  defaults: {
    businessName: 'Meridian Logistics Ltd',
    businessLogo: '',
    businessAddress: '310 Trade Center, Mumbai 400051',
    businessPhone: '+91 22 4098 1122',
    businessEmail: 'finance@meridian.example',
    businessGstin: '',
    businessState: '27-Maharashtra',
    currency: 'INR',
    documentNumber: '',
    voucherDate: '',
    claimantName: 'Vikram Nair',
    department: 'Field Operations',
    paymentMode: 'Bank Reimbursement',
    approvedBy: 'Meera Patel (Finance Head)',
    items: [
      { description: 'Client Site Visit Cab & Toll Charges', qty: 1, unit: 'service', unitPrice: 1450, discountPct: 0, taxPct: 0 },
      { description: 'Courier & Document Binding', qty: 3, unit: 'pcs', unitPrice: 220, discountPct: 0, taxPct: 0 }
    ],
    overallDiscountType: 'fixed',
    overallDiscountValue: 0,
    additionalCharges: 0,
    enableRoundOff: false,
    notes: 'Original supporting bills/receipts attached with accounts copy.',
    terms: 'Disbursement subject to finance policy verification.',
    signatoryName: 'Accounts Approver'
  },
  previewMeta: [
    { label: 'Voucher Date', field: 'voucherDate' },
    { label: 'Department', field: 'department' },
    { label: 'Settlement Mode', field: 'paymentMode' },
    { label: 'Approved By', field: 'approvedBy' }
  ],
  parties: [
    {
      title: 'Paid To / Claimant',
      fields: [
        { field: 'claimantName', strong: true },
        { field: 'department', prefix: 'Dept: ' },
        { field: 'approvedBy', prefix: 'Approver: ' }
      ]
    }
  ],
  sections: [
    businessInfoSection({ includeLogo: true }),
    {
      title: 'Voucher & Claimant Details',
      fields: [
        { name: 'documentNumber', label: 'Voucher Number', type: 'text', required: true, mono: true },
        { name: 'voucherDate', label: 'Voucher Date', type: 'date', required: true },
        { name: 'claimantName', label: 'Paid To / Claimant Name', type: 'text', required: true },
        { name: 'department', label: 'Department / Cost Center', type: 'text' },
        { name: 'paymentMode', label: 'Payment / Settlement Mode', type: 'select', options: ['Petty Cash', 'Bank Reimbursement', 'Corporate Card', 'UPI'] },
        { name: 'approvedBy', label: 'Approved By', type: 'text' }
      ]
    },
    lineItemsRepeater({ includeHsn: false, includeDiscount: false, includeTax: false }),
    {
      title: 'Notes & Signatory',
      fields: [
        { name: 'notes', label: 'Supporting Remarks', type: 'textarea', fullWidth: true },
        { name: 'terms', label: 'Policy / Verification Terms', type: 'textarea', fullWidth: true },
        { name: 'signatoryName', label: 'Authorized Approver', type: 'text' }
      ]
    }
  ]
};
