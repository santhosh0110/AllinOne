export const SALARY_SLIP_SCHEMA = {
  kind: 'salary-slip',
  documentTitle: 'Employee Salary Slip',
  numberPrefix: 'PAY',
  defaultTemplate: 'modern',
  defaultPageSize: 'a4',
  exampleText: 'Calculates Gross Earnings, Total Deductions, Net Payable, and Net Pay in Words automatically from dynamic earning & deduction rows.',
  defaults: {
    employerName: 'CloudScale Technologies Pvt Ltd',
    businessLogo: '',
    businessAddress: 'Tower B, Outer Ring Road, Bengaluru 560103',
    businessPhone: '+91 80 4123 9000',
    businessEmail: 'payroll@cloudscale.example',
    currency: 'INR',
    documentNumber: '',
    payPeriod: 'March 2026',
    payDate: '',
    employeeName: 'Ananya Krishnan',
    employeeId: 'EMP-1042',
    designation: 'Senior Frontend Engineer',
    department: 'Product Engineering',
    bankAccountMasked: 'XXXX-XXXX-4829',
    panOrTaxId: 'ABCDE1234F',
    paidDays: 31,
    lopDays: 0,
    earnings: [
      { label: 'Basic Salary', amount: 60000 },
      { label: 'House Rent Allowance (HRA)', amount: 24000 },
      { label: 'Special & Conveyance Allowance', amount: 16000 }
    ],
    deductions: [
      { label: 'Employee Provident Fund (EPF)', amount: 3600 },
      { label: 'Professional Tax (PT)', amount: 200 },
      { label: 'Income Tax (TDS)', amount: 6200 }
    ],
    notes: 'This is a computer-generated payslip and reflects credited payroll figures for the stated period.',
    signatoryName: 'HR & Payroll Manager'
  },
  previewMeta: [
    { label: 'Pay Period', field: 'payPeriod' },
    { label: 'Pay Date', field: 'payDate' },
    { label: 'Paid Days', field: 'paidDays' },
    { label: 'LOP Days', field: 'lopDays' },
    { label: 'Bank Account', field: 'bankAccountMasked' },
    { label: 'PAN / Tax ID', field: 'panOrTaxId' }
  ],
  parties: [
    {
      title: 'Employee Details',
      fields: [
        { field: 'employeeName', strong: true },
        { field: 'employeeId', prefix: 'Employee ID: ', mono: true },
        { field: 'designation', prefix: 'Designation: ' },
        { field: 'department', prefix: 'Department: ' }
      ]
    }
  ],
  sections: [
    {
      title: 'Employer Information',
      fields: [
        { name: 'employerName', label: 'Employer / Company Name', type: 'text', required: true },
        { name: 'currency', label: 'Currency', type: 'select', options: [
          { value: 'INR', label: 'INR (₹)' },
          { value: 'USD', label: 'USD ($)' },
          { value: 'EUR', label: 'EUR (€)' },
          { value: 'GBP', label: 'GBP (£)' }
        ] },
        { name: 'businessLogo', label: 'Company Logo', type: 'logo', fullWidth: true },
        { name: 'businessAddress', label: 'Company Address', type: 'textarea' },
        { name: 'businessPhone', label: 'HR Phone', type: 'tel' },
        { name: 'businessEmail', label: 'Payroll Email', type: 'email' }
      ]
    },
    {
      title: 'Employee & Pay Period',
      fields: [
        { name: 'documentNumber', label: 'Payslip Reference #', type: 'text', required: true, mono: true },
        { name: 'payPeriod', label: 'Pay Month & Year', type: 'text', required: true, placeholder: 'March 2026' },
        { name: 'payDate', label: 'Pay Date', type: 'date' },
        { name: 'employeeName', label: 'Employee Name', type: 'text', required: true },
        { name: 'employeeId', label: 'Employee ID', type: 'text', required: true, mono: true },
        { name: 'designation', label: 'Designation', type: 'text', required: true },
        { name: 'department', label: 'Department', type: 'text' },
        { name: 'paidDays', label: 'Paid Days', type: 'number', min: 0, max: 31 },
        { name: 'lopDays', label: 'Loss of Pay (LOP) Days', type: 'number', min: 0, max: 31 },
        { name: 'bankAccountMasked', label: 'Masked Bank A/C', type: 'text', mono: true },
        { name: 'panOrTaxId', label: 'PAN / Tax ID', type: 'text', mono: true }
      ]
    },
    {
      type: 'repeater',
      name: 'earnings',
      title: 'Earnings Components',
      rowLabel: 'Earning',
      addLabel: 'Add Earning',
      minRows: 1,
      columns: [
        { name: 'label', label: 'Earning Component', type: 'text', required: true, placeholder: 'e.g. Basic Salary, HRA, Bonus' },
        { name: 'amount', label: 'Amount', type: 'number', required: true, min: 0 }
      ],
      createEmptyRow: () => ({ label: '', amount: 0 })
    },
    {
      type: 'repeater',
      name: 'deductions',
      title: 'Deductions',
      rowLabel: 'Deduction',
      addLabel: 'Add Deduction',
      minRows: 0,
      columns: [
        { name: 'label', label: 'Deduction Component', type: 'text', required: true, placeholder: 'e.g. EPF, TDS, Insurance' },
        { name: 'amount', label: 'Amount', type: 'number', required: true, min: 0 }
      ],
      createEmptyRow: () => ({ label: '', amount: 0 })
    },
    {
      title: 'Notes & Signatory',
      fields: [
        { name: 'notes', label: 'Payslip Note', type: 'textarea', fullWidth: true },
        { name: 'signatoryName', label: 'Authorized HR Signatory', type: 'text' }
      ]
    }
  ]
};
