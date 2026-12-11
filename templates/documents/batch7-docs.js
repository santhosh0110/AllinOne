import { validateDocumentState } from '../../shared/document-engine/validation-engine.js';
import {
  businessInfoSection,
  customerInfoSection,
  lineItemsRepeater,
  summaryAndNotesSections
} from './commercial-base.js';

export const BATCH7_DOC_SCHEMAS = {
  'offer-letter-generator': {
    kind: 'structured-doc',
    documentTitle: 'Employment Offer Letter',
    numberPrefix: 'OFF',
    defaultTemplate: 'modern',
    defaultPageSize: 'a4',
    exampleText: 'Issue formal employment offer letters with role title, reporting manager, joining date, compensation breakdown & acceptance sign-off.',
    defaults: {
      businessName: 'Nimbus Software Systems Pvt Ltd',
      businessAddress: 'Outer Ring Road, Bellandur, Bengaluru 560103',
      businessEmail: 'talent@nimbus.example',
      documentNumber: 'OFF-2026-412',
      issueDate: '2026-12-11',
      candidateName: 'Rohan Deshmukh',
      candidateEmail: 'rohan.d@example.com',
      roleTitle: 'Senior Full-Stack Engineer',
      department: 'Platform & Edge Systems',
      joiningDate: '2027-01-05',
      workLocation: 'Bengaluru (Hybrid — 3 days/week)',
      compensationRows: [
        { component: 'Annual Base Compensation', amount: 'INR 18,00,000' },
        { component: 'Performance Bonus Target (10%)', amount: 'INR 1,80,000' },
        { component: 'Employer Provident Fund & Medical Insurance', amount: 'INR 1,20,000' }
      ],
      probationClause: 'Initial probation period is 3 months from joining date, followed by a 60-day mutual notice period.',
      offerValidity: 'Please confirm acceptance on or before 2026-12-18.',
      signatoryName: 'Priya Nair — VP, People Operations'
    },
    previewMeta: [
      { label: 'Candidate', field: 'candidateName' },
      { label: 'Position', field: 'roleTitle' },
      { label: 'Joining Date', field: 'joiningDate' },
      { label: 'Work Mode', field: 'workLocation' }
    ],
    buildSections: (s) => [
      { heading: 'Offer of Employment', body: `Dear ${s.candidateName}, ${s.businessName} is pleased to extend an offer for the position of ${s.roleTitle} in the ${s.department} team, starting ${s.joiningDate} at ${s.workLocation}.` },
      { heading: 'Compensation & Benefits Summary', items: (s.compensationRows || []).map((c) => `${c.component}: ${c.amount}`) },
      { heading: 'Employment Terms', body: `${s.probationClause}\n\n${s.offerValidity}` }
    ],
    sections: [
      {
        title: 'Employer & Candidate',
        fields: [
          { name: 'businessName', label: 'Company Name', type: 'text', required: true },
          { name: 'businessEmail', label: 'HR Email', type: 'email' },
          { name: 'businessAddress', label: 'Company Address', type: 'text', fullWidth: true },
          { name: 'candidateName', label: 'Candidate Name', type: 'text', required: true },
          { name: 'candidateEmail', label: 'Candidate Email', type: 'email' },
          { name: 'roleTitle', label: 'Offered Role / Title', type: 'text', required: true },
          { name: 'department', label: 'Department', type: 'text' },
          { name: 'joiningDate', label: 'Expected Joining Date', type: 'date', required: true },
          { name: 'workLocation', label: 'Location / Work Mode', type: 'text', required: true }
        ]
      },
      {
        type: 'repeater',
        name: 'compensationRows',
        title: 'Compensation Components',
        rowLabel: 'Component',
        addLabel: 'Add Component',
        minRows: 1,
        columns: [
          { name: 'component', label: 'Component Name', type: 'text', required: true },
          { name: 'amount', label: 'Annual / Monthly Value', type: 'text', required: true }
        ],
        createEmptyRow: () => ({ component: '', amount: '' })
      },
      {
        title: 'Terms & Execution',
        fields: [
          { name: 'documentNumber', label: 'Offer Ref #', type: 'text', required: true, mono: true },
          { name: 'issueDate', label: 'Offer Date', type: 'date', required: true },
          { name: 'probationClause', label: 'Probation & Notice Terms', type: 'textarea', fullWidth: true },
          { name: 'offerValidity', label: 'Acceptance Deadline', type: 'text', fullWidth: true },
          { name: 'signatoryName', label: 'Authorized HR Signatory', type: 'text', required: true }
        ]
      }
    ],
    validate: (s) => validateDocumentState({ sections: [{ fields: [{ name: 'businessName', label: 'Company', required: true }, { name: 'candidateName', label: 'Candidate', required: true }] }] }, s)
  },

  'experience-letter-generator': {
    kind: 'structured-doc',
    documentTitle: 'Experience & Relieving Letter',
    numberPrefix: 'EXP',
    defaultTemplate: 'classic',
    defaultPageSize: 'a4',
    defaults: {
      businessName: 'Crescent Cloud Labs Pvt Ltd',
      businessAddress: 'Hitech City, Madhapur, Hyderabad 500081',
      businessEmail: 'hr@crescentlabs.example',
      documentNumber: 'EXP-2026-089',
      issueDate: '2026-12-11',
      employeeName: 'Neha Kulkarni',
      employeeId: 'EMP-1084',
      designation: 'Product Designer',
      startDate: '2023-04-10',
      endDate: '2026-11-30',
      highlights: [
        { point: 'Led core design-system accessibility initiatives across web and mobile surfaces.' },
        { point: 'Completed full handover of project assets and documentation prior to relieving date.' }
      ],
      relievingNote: 'She has been relieved of all duties effective close of business on her last working day with no pending dues.',
      signatoryName: 'Karthik Rao — Head of Human Resources'
    },
    previewMeta: [
      { label: 'Employee', field: 'employeeName' },
      { label: 'Employee ID', field: 'employeeId' },
      { label: 'Designation', field: 'designation' },
      { label: 'Relieving Date', field: 'endDate' }
    ],
    buildSections: (s) => [
      { heading: 'To Whom It May Concern', body: `This certifies that ${s.employeeName} (Employee ID: ${s.employeeId}) was employed with ${s.businessName} from ${s.startDate} to ${s.endDate} as ${s.designation}.` },
      { heading: 'Conduct & Contributions', items: (s.highlights || []).map((h) => h.point) },
      { heading: 'Relieving Confirmation', body: s.relievingNote }
    ],
    sections: [
      {
        title: 'Employer & Employee Record',
        fields: [
          { name: 'businessName', label: 'Employer Name', type: 'text', required: true },
          { name: 'businessEmail', label: 'HR Email', type: 'email' },
          { name: 'businessAddress', label: 'Registered Office', type: 'text', fullWidth: true },
          { name: 'employeeName', label: 'Employee Full Name', type: 'text', required: true },
          { name: 'employeeId', label: 'Employee ID', type: 'text', mono: true },
          { name: 'designation', label: 'Last Held Designation', type: 'text', required: true },
          { name: 'startDate', label: 'Joining Date', type: 'date', required: true },
          { name: 'endDate', label: 'Last Working Date', type: 'date', required: true }
        ]
      },
      {
        type: 'repeater',
        name: 'highlights',
        title: 'Key Conduct & Role Notes',
        rowLabel: 'Note',
        addLabel: 'Add Point',
        minRows: 1,
        columns: [{ name: 'point', label: 'Highlight', type: 'text', required: true, fullWidth: true }],
        createEmptyRow: () => ({ point: '' })
      },
      {
        title: 'Sign-Off',
        fields: [
          { name: 'documentNumber', label: 'Certificate Ref #', type: 'text', required: true, mono: true },
          { name: 'issueDate', label: 'Issue Date', type: 'date', required: true },
          { name: 'relievingNote', label: 'Relieving Statement', type: 'textarea', fullWidth: true },
          { name: 'signatoryName', label: 'HR Signatory', type: 'text', required: true }
        ]
      }
    ],
    validate: (s) => validateDocumentState({ sections: [{ fields: [{ name: 'businessName', label: 'Employer', required: true }, { name: 'employeeName', label: 'Employee', required: true }] }] }, s)
  },

  'appointment-letter-generator': {
    kind: 'structured-doc',
    documentTitle: 'Formal Appointment Letter',
    numberPrefix: 'APT',
    defaultTemplate: 'modern',
    defaultPageSize: 'a4',
    defaults: {
      businessName: 'Vanguard Analytics Pvt Ltd',
      businessAddress: 'MG Road, Pune 411001',
      businessEmail: 'people@vanguardanalytics.example',
      documentNumber: 'APT-2026-221',
      issueDate: '2026-12-11',
      appointeeName: 'Siddharth Verma',
      designation: 'Data Operations Analyst',
      joiningDate: '2027-01-02',
      reportingTo: 'Lead Analytics Manager',
      workingHours: 'Monday to Friday, 09:30 AM – 06:30 PM IST',
      clauses: [
        { title: 'Duties & Responsibilities', detail: 'Perform all duties assigned with diligence and adhere to information security guidelines.' },
        { title: 'Leave & Holidays', detail: 'Eligible for 24 annual paid leaves plus statutory public holidays per company policy.' },
        { title: 'Confidentiality', detail: 'All proprietary algorithms, datasets, and client files remain strictly confidential during and after service.' }
      ],
      signatoryName: 'Director of People Operations'
    },
    previewMeta: [
      { label: 'Appointee', field: 'appointeeName' },
      { label: 'Designation', field: 'designation' },
      { label: 'Effective Date', field: 'joiningDate' },
      { label: 'Reporting To', field: 'reportingTo' }
    ],
    buildSections: (s) => [
      { heading: 'Appointment Confirmation', body: `Further to your offer acceptance, ${s.businessName} formally appoints ${s.appointeeName} as ${s.designation}, effective ${s.joiningDate}, reporting to ${s.reportingTo}. Standard work hours: ${s.workingHours}.` },
      ...(s.clauses || []).map((c) => ({ heading: c.title, body: c.detail }))
    ],
    sections: [
      {
        title: 'Appointee & Assignment Details',
        fields: [
          { name: 'businessName', label: 'Company Name', type: 'text', required: true },
          { name: 'businessAddress', label: 'Office Address', type: 'text', fullWidth: true },
          { name: 'appointeeName', label: 'Appointee Name', type: 'text', required: true },
          { name: 'designation', label: 'Designation', type: 'text', required: true },
          { name: 'joiningDate', label: 'Date of Joining', type: 'date', required: true },
          { name: 'reportingTo', label: 'Reporting Authority', type: 'text' },
          { name: 'workingHours', label: 'Working Hours', type: 'text', fullWidth: true }
        ]
      },
      {
        type: 'repeater',
        name: 'clauses',
        title: 'Appointment Clauses',
        rowLabel: 'Clause',
        addLabel: 'Add Clause',
        minRows: 1,
        columns: [
          { name: 'title', label: 'Clause Title', type: 'text', required: true },
          { name: 'detail', label: 'Terms Text', type: 'textarea', required: true, fullWidth: true }
        ],
        createEmptyRow: () => ({ title: '', detail: '' })
      },
      {
        title: 'Execution',
        fields: [
          { name: 'documentNumber', label: 'Appointment #', type: 'text', required: true, mono: true },
          { name: 'issueDate', label: 'Letter Date', type: 'date', required: true },
          { name: 'signatoryName', label: 'Authorized Signatory', type: 'text', required: true }
        ]
      }
    ],
    validate: (s) => validateDocumentState({ sections: [{ fields: [{ name: 'businessName', label: 'Company', required: true }, { name: 'appointeeName', label: 'Appointee', required: true }] }] }, s)
  },

  'resignation-letter-generator': {
    kind: 'structured-doc',
    documentTitle: 'Formal Resignation Letter',
    numberPrefix: 'RES',
    defaultTemplate: 'minimal',
    defaultPageSize: 'a4',
    defaults: {
      businessName: 'Ananya Iyer (Senior Software Engineer)',
      businessAddress: 'Indiranagar, Bengaluru 560038',
      businessEmail: 'ananya.iyer@example.com',
      documentNumber: 'RES-2026-01',
      issueDate: '2026-12-11',
      managerName: 'Rajeshwari Menon (Engineering Manager)',
      companyName: 'Skyline Technologies Ltd',
      lastWorkingDay: '2027-02-09',
      resignationReason: 'pursuing a new leadership opportunity aligned with my long-term career goals',
      handoverPlan: 'During my notice period, I will complete active sprint deliverables, document core workflows, and train designated teammates for a smooth transition.',
      signatoryName: 'Ananya Iyer'
    },
    previewMeta: [
      { label: 'Addressed To', field: 'managerName' },
      { label: 'Organization', field: 'companyName' },
      { label: 'Last Working Day', field: 'lastWorkingDay' }
    ],
    buildSections: (s) => [
      { heading: 'Notice of Resignation', body: `Dear ${s.managerName},\n\nPlease accept this letter as formal notification that I am resigning from my position at ${s.companyName}, as I am ${s.resignationReason}. Per company notice terms, my final day of employment will be ${s.lastWorkingDay}.` },
      { heading: 'Transition & Handover Commitment', body: s.handoverPlan },
      { heading: 'Appreciation', body: 'Thank you for the support, mentorship, and growth opportunities during my tenure. I wish the entire team continued success.' }
    ],
    sections: [
      {
        title: 'Sender & Recipient',
        fields: [
          { name: 'businessName', label: 'Your Name & Role', type: 'text', required: true },
          { name: 'businessEmail', label: 'Your Email', type: 'email' },
          { name: 'managerName', label: 'Manager Name & Title', type: 'text', required: true },
          { name: 'companyName', label: 'Company Name', type: 'text', required: true },
          { name: 'issueDate', label: 'Resignation Date', type: 'date', required: true },
          { name: 'lastWorkingDay', label: 'Requested Last Working Day', type: 'date', required: true }
        ]
      },
      {
        title: 'Letter Content',
        fields: [
          { name: 'resignationReason', label: 'Reason Phrase (concise)', type: 'text', fullWidth: true },
          { name: 'handoverPlan', label: 'Knowledge Transfer & Handover Plan', type: 'textarea', fullWidth: true },
          { name: 'documentNumber', label: 'Reference #', type: 'text', mono: true },
          { name: 'signatoryName', label: 'Signature Name', type: 'text', required: true }
        ]
      }
    ],
    validate: (s) => validateDocumentState({ sections: [{ fields: [{ name: 'businessName', label: 'Your Name', required: true }, { name: 'companyName', label: 'Company Name', required: true }] }] }, s)
  },

  'payment-reminder-letter-generator': {
    kind: 'structured-doc',
    documentTitle: 'Overdue Payment Reminder Notice',
    numberPrefix: 'REM',
    defaultTemplate: 'crimson',
    defaultPageSize: 'a4',
    defaults: {
      businessName: 'Apex Creative Studio LLP',
      businessAddress: '204 Residency Road, Bengaluru 560025',
      businessEmail: 'accounts@apexstudio.example',
      documentNumber: 'REM-2026-019',
      issueDate: '2026-12-11',
      clientName: 'Summit Retailers Pvt Ltd',
      noticeStage: 'Second Reminder — 15 Days Past Due',
      overdueInvoices: [
        { invoiceNo: 'INV-202611-048', dueDate: '2026-11-26', amountDue: 'INR 42,500.00' }
      ],
      paymentInstructions: 'NEFT / IMPS: Apex Creative Studio LLP · Acct: 9100234881 · IFSC: HDFC0000142 · UPI: apexstudio@hdfcbank',
      signatoryName: 'Accounts Receivable Team'
    },
    previewMeta: [
      { label: 'Client Name', field: 'clientName' },
      { label: 'Reminder Stage', field: 'noticeStage' },
      { label: 'Notice Date', field: 'issueDate' }
    ],
    buildSections: (s) => [
      { heading: 'Account Statement Reminder', body: `Dear ${s.clientName},\n\nThis is a polite reminder (${s.noticeStage}) regarding the outstanding invoice balance listed below. If payment has already been remitted, please share the UTR/reference number so we can reconcile our ledger.` },
      { heading: 'Overdue Invoice Schedule', items: (s.overdueInvoices || []).map((inv) => `${inv.invoiceNo} (Due: ${inv.dueDate}) — Balance Due: ${inv.amountDue}`) },
      { heading: 'Remittance Instructions', body: s.paymentInstructions }
    ],
    sections: [
      {
        title: 'Creditor & Client',
        fields: [
          { name: 'businessName', label: 'Your Business Name', type: 'text', required: true },
          { name: 'businessEmail', label: 'Billing Email', type: 'email' },
          { name: 'clientName', label: 'Client / Debtor Name', type: 'text', required: true },
          { name: 'noticeStage', label: 'Reminder Stage', type: 'select', options: ['Friendly Upcoming Reminder', 'First Overdue Notice — 7 Days Past Due', 'Second Reminder — 15 Days Past Due', 'Final Notice — 30+ Days Overdue'] }
        ]
      },
      {
        type: 'repeater',
        name: 'overdueInvoices',
        title: 'Overdue Invoices',
        rowLabel: 'Invoice',
        addLabel: 'Add Overdue Invoice',
        minRows: 1,
        columns: [
          { name: 'invoiceNo', label: 'Invoice #', type: 'text', required: true },
          { name: 'dueDate', label: 'Original Due Date', type: 'date', required: true },
          { name: 'amountDue', label: 'Amount Due', type: 'text', required: true }
        ],
        createEmptyRow: () => ({ invoiceNo: '', dueDate: '', amountDue: '' })
      },
      {
        title: 'Payment Details & Sign-Off',
        fields: [
          { name: 'documentNumber', label: 'Reminder Ref #', type: 'text', required: true, mono: true },
          { name: 'issueDate', label: 'Notice Date', type: 'date', required: true },
          { name: 'paymentInstructions', label: 'Bank / UPI Payment Instructions', type: 'textarea', required: true, fullWidth: true },
          { name: 'signatoryName', label: 'Signatory', type: 'text' }
        ]
      }
    ],
    validate: (s) => validateDocumentState({ sections: [{ fields: [{ name: 'businessName', label: 'Business Name', required: true }, { name: 'clientName', label: 'Client Name', required: true }] }] }, s)
  },

  'proforma-invoice-generator': {
    kind: 'commercial',
    documentTitle: 'Proforma Invoice',
    numberPrefix: 'PI',
    defaultTemplate: 'modern',
    defaultPageSize: 'a4',
    defaults: {
      businessName: 'Evergreen Industrial Supplies Co.',
      businessLogo: '',
      businessAddress: 'Plot 19, Peenya Industrial Area, Bengaluru 560058',
      businessPhone: '+91 80 2839 4410',
      businessEmail: 'exports@evergreen.example',
      businessGstin: '29AABCE9911H1Z7',
      businessState: '29-Karnataka',
      currency: 'USD',
      documentNumber: '',
      issueDate: '',
      validUntil: '2027-01-15',
      incoterms: 'FOB Chennai Port',
      placeOfSupply: '29-Karnataka',
      customerName: 'Northstar Logistics GmbH',
      customerGstin: 'DE-812904112',
      billingAddress: 'Hafenstrasse 44, 20459 Hamburg, Germany',
      customerPhone: '+49 40 5550 1820',
      customerEmail: 'procurement@northstar.example',
      taxMode: 'exclusive',
      overallDiscountType: 'percent',
      overallDiscountValue: 0,
      additionalCharges: 250,
      enableRoundOff: false,
      items: [
        { description: 'Precision CNC Aluminum Housing (Batch #40)', hsn: '7616', qty: 25, unit: 'pcs', unitPrice: 84, discountPct: 5, taxPct: 0 },
        { description: 'Export Palletization & Crating', hsn: '4415', qty: 2, unit: 'sets', unitPrice: 120, discountPct: 0, taxPct: 0 }
      ],
      notes: 'Proforma Invoice for customs clearance & advance wire transfer.',
      terms: '50% advance wire on Proforma approval; 50% prior to Bill of Lading dispatch.',
      signatoryName: 'Export Desk Signatory'
    },
    previewMeta: [
      { label: 'Issue Date', field: 'issueDate' },
      { label: 'Valid Until', field: 'validUntil' },
      { label: 'Incoterms', field: 'incoterms' },
      { label: 'Place of Supply', field: 'placeOfSupply' }
    ],
    parties: [
      {
        title: 'Consignee / Buyer',
        fields: [
          { field: 'customerName', strong: true },
          { field: 'billingAddress' },
          { field: 'customerGstin', prefix: 'Tax/VAT ID: ' },
          { field: 'customerEmail' }
        ]
      }
    ],
    sections: [
      businessInfoSection({ includeLogo: true }),
      {
        title: 'Proforma Metadata',
        fields: [
          { name: 'documentNumber', label: 'Proforma Inv #', type: 'text', required: true, mono: true },
          { name: 'issueDate', label: 'Issue Date', type: 'date', required: true },
          { name: 'validUntil', label: 'Validity Date', type: 'date' },
          { name: 'incoterms', label: 'Incoterms / Delivery Terms', type: 'text' },
          { name: 'placeOfSupply', label: 'Origin / Supply State', type: 'text' }
        ]
      },
      customerInfoSection({ requireGstin: false }),
      lineItemsRepeater(),
      ...summaryAndNotesSections()
    ],
    validate: (s) => validateDocumentState({ sections: [{ fields: [{ name: 'businessName', label: 'Exporter/Seller', required: true }, { name: 'customerName', label: 'Buyer Name', required: true }] }] }, s)
  },

  'packing-slip-generator': {
    kind: 'structured-doc',
    documentTitle: 'Shipping Packing Slip & Box Manifest',
    numberPrefix: 'PKG',
    defaultTemplate: 'classic',
    defaultPageSize: 'a4',
    defaults: {
      businessName: 'SwiftBox Fulfillment Warehouse',
      businessAddress: 'Bhiwandi Logistics Park, Mumbai 421302',
      businessEmail: 'dispatch@swiftbox.example',
      documentNumber: 'PKG-2026-8841',
      issueDate: '2026-12-11',
      orderNumber: 'ORD-99420',
      carrierName: 'BlueDart Express Air',
      recipientName: 'Nisha Kapoor — Metro Electronics',
      deliveryAddress: '14 Connaught Place, New Delhi 110001 · +91 98110 77889',
      packedItems: [
        { sku: 'SKU-USB4-HUB', description: 'USB-C 8-in-1 Aluminum Dock', qty: '12 pcs', carton: 'Box 1 of 2 (4.2 kg)' },
        { sku: 'SKU-NVME-1TB', description: '1TB NVMe Enclosure Kit', qty: '8 pcs', carton: 'Box 2 of 2 (2.8 kg)' }
      ],
      notes: 'Inspect parcel seals upon delivery. Report transit discrepancies within 24 hours.',
      signatoryName: 'Warehouse Dispatch Supervisor'
    },
    previewMeta: [
      { label: 'Order #', field: 'orderNumber' },
      { label: 'Carrier', field: 'carrierName' },
      { label: 'Recipient', field: 'recipientName' },
      { label: 'Ship Date', field: 'issueDate' }
    ],
    buildSections: (s) => [
      { heading: 'Delivery Destination', body: `${s.recipientName}\n${s.deliveryAddress}` },
      { heading: 'Packed Contents', items: (s.packedItems || []).map((p) => `[${p.sku}] ${p.description} — Qty: ${p.qty} (${p.carton})`) },
      { heading: 'Handling Instructions', body: s.notes }
    ],
    sections: [
      {
        title: 'Warehouse & Order Details',
        fields: [
          { name: 'businessName', label: 'Shipper / Warehouse', type: 'text', required: true },
          { name: 'businessAddress', label: 'Ship-From Address', type: 'text', fullWidth: true },
          { name: 'documentNumber', label: 'Packing Slip #', type: 'text', required: true, mono: true },
          { name: 'issueDate', label: 'Dispatch Date', type: 'date', required: true },
          { name: 'orderNumber', label: 'Sales Order #', type: 'text', required: true, mono: true },
          { name: 'carrierName', label: 'Carrier / Courier', type: 'text' },
          { name: 'recipientName', label: 'Recipient Name', type: 'text', required: true },
          { name: 'deliveryAddress', label: 'Ship-To Address & Phone', type: 'textarea', required: true, fullWidth: true }
        ]
      },
      {
        type: 'repeater',
        name: 'packedItems',
        title: 'Packed Cartons & SKUs',
        rowLabel: 'Item',
        addLabel: 'Add SKU Row',
        minRows: 1,
        columns: [
          { name: 'sku', label: 'SKU', type: 'text', required: true, mono: true },
          { name: 'description', label: 'Item Description', type: 'text', required: true },
          { name: 'qty', label: 'Qty Packed', type: 'text', required: true },
          { name: 'carton', label: 'Carton / Weight', type: 'text', required: true }
        ],
        createEmptyRow: () => ({ sku: '', description: '', qty: '1 pc', carton: 'Box 1' })
      },
      {
        title: 'Verification',
        fields: [
          { name: 'notes', label: 'Dispatch Notes', type: 'textarea', fullWidth: true },
          { name: 'signatoryName', label: 'Checked & Packed By', type: 'text' }
        ]
      }
    ],
    validate: (s) => validateDocumentState({ sections: [{ fields: [{ name: 'businessName', label: 'Shipper', required: true }, { name: 'recipientName', label: 'Recipient', required: true }] }] }, s)
  },

  'warranty-card-generator': {
    kind: 'structured-doc',
    documentTitle: 'Limited Product Warranty Certificate',
    numberPrefix: 'WRN',
    defaultTemplate: 'emerald',
    defaultPageSize: 'a4',
    defaults: {
      businessName: 'VoltEdge Appliances India Pvt Ltd',
      businessAddress: 'Guindy Industrial Estate, Chennai 600032',
      businessEmail: 'care@voltedge.example',
      documentNumber: 'WRN-2026-7730',
      issueDate: '2026-12-11',
      customerName: 'Deepak Natarajan',
      productModel: 'VoltEdge Pro Air Purifier HEPA-X9',
      serialNumber: 'VE-X9-90481722',
      warrantyTerm: '24 Months Comprehensive Warranty from Purchase Date',
      coverageScope: 'Covers internal motor, PCB controller, and sensor failures under normal household usage.',
      exclusions: 'Excludes physical impact, consumable HEPA filter cartridges, water damage, and unauthorized repairs.',
      signatoryName: 'Authorized Warranty Desk'
    },
    previewMeta: [
      { label: 'Customer', field: 'customerName' },
      { label: 'Product Model', field: 'productModel' },
      { label: 'Serial #', field: 'serialNumber' },
      { label: 'Coverage Period', field: 'warrantyTerm' }
    ],
    buildSections: (s) => [
      { heading: 'Warranty Registration', body: `Product "${s.productModel}" (Serial: ${s.serialNumber}) registered to ${s.customerName} carries ${s.warrantyTerm} effective ${s.issueDate}.` },
      { heading: 'What Is Covered', body: s.coverageScope },
      { heading: 'Exclusions & Claim Terms', body: s.exclusions }
    ],
    sections: [
      {
        title: 'Product & Owner Registration',
        fields: [
          { name: 'businessName', label: 'Manufacturer / Brand', type: 'text', required: true },
          { name: 'businessEmail', label: 'Support Email', type: 'email' },
          { name: 'customerName', label: 'Customer Name', type: 'text', required: true },
          { name: 'productModel', label: 'Product Model Name', type: 'text', required: true },
          { name: 'serialNumber', label: 'Serial / IMEI Number', type: 'text', required: true, mono: true },
          { name: 'warrantyTerm', label: 'Warranty Duration', type: 'text', required: true },
          { name: 'documentNumber', label: 'Warranty Card #', type: 'text', required: true, mono: true },
          { name: 'issueDate', label: 'Purchase Date', type: 'date', required: true }
        ]
      },
      {
        title: 'Coverage & Exclusions',
        fields: [
          { name: 'coverageScope', label: 'Covered Components & Service', type: 'textarea', fullWidth: true },
          { name: 'exclusions', label: 'Warranty Exclusions', type: 'textarea', fullWidth: true },
          { name: 'signatoryName', label: 'Authorized Stamp / Signatory', type: 'text' }
        ]
      }
    ],
    validate: (s) => validateDocumentState({ sections: [{ fields: [{ name: 'businessName', label: 'Brand', required: true }, { name: 'serialNumber', label: 'Serial Number', required: true }] }] }, s)
  },

  'donation-receipt-generator': {
    kind: 'receipt-simple',
    documentTitle: 'Official Charitable Donation Receipt',
    numberPrefix: 'DON',
    defaultTemplate: 'emerald',
    defaultPageSize: 'a4',
    defaults: {
      businessName: 'Sunrise Education & Relief Trust',
      businessAddress: '12 Gandhi Nagar, Jaipur 302015',
      businessEmail: 'donations@sunriserelief.example',
      businessGstin: 'REG-TRUST-80G-2024',
      currency: 'INR',
      documentNumber: 'DON-2026-5109',
      issueDate: '2026-12-11',
      donorName: 'Aarav & Meera Mehta',
      donorAddress: '74B Civil Lines, Jaipur 302006',
      donorPan: 'ABCPM1234K',
      amountReceived: 15000,
      paymentMode: 'UPI / Online Transfer',
      transactionRef: 'UTR-6349012288',
      donationPurpose: 'Rural Primary School Scholarship & STEM Books Fund',
      notes: 'No goods or services were provided in exchange for this voluntary charitable contribution.',
      signatoryName: 'Trust Treasurer'
    },
    previewMeta: [
      { label: 'Receipt Date', field: 'issueDate' },
      { label: 'Donor Name', field: 'donorName' },
      { label: 'Donor PAN / Tax ID', field: 'donorPan' },
      { label: 'Payment Mode', field: 'paymentMode' },
      { label: 'Reference #', field: 'transactionRef' },
      { label: 'Designated Fund', field: 'donationPurpose' }
    ],
    parties: [
      {
        title: 'Donor Details',
        fields: [
          { field: 'donorName', strong: true },
          { field: 'donorAddress' },
          { field: 'donorPan', prefix: 'Tax ID / PAN: ' }
        ]
      }
    ],
    sections: [
      businessInfoSection({ requireGstin: false, includeLogo: true }),
      {
        title: 'Contribution Details',
        fields: [
          { name: 'documentNumber', label: 'Receipt Number', type: 'text', required: true, mono: true },
          { name: 'issueDate', label: 'Donation Date', type: 'date', required: true },
          { name: 'currency', label: 'Currency', type: 'select', options: ['INR', 'USD', 'EUR', 'GBP'] },
          { name: 'amountReceived', label: 'Contribution Amount', type: 'number', required: true },
          { name: 'paymentMode', label: 'Payment Method', type: 'select', options: ['UPI / Online Transfer', 'Credit / Debit Card', 'Bank Wire / NEFT', 'Cheque', 'Cash'] },
          { name: 'transactionRef', label: 'Transaction Reference', type: 'text', mono: true },
          { name: 'donorName', label: 'Donor Full Name', type: 'text', required: true },
          { name: 'donorPan', label: 'Donor PAN / Tax ID', type: 'text', mono: true },
          { name: 'donorAddress', label: 'Donor Address', type: 'text', fullWidth: true },
          { name: 'donationPurpose', label: 'Fund / Program Purpose', type: 'text', fullWidth: true },
          { name: 'notes', label: 'Tax Exemption / 80G Disclaimer', type: 'textarea', fullWidth: true },
          { name: 'signatoryName', label: 'Authorized Charity Signatory', type: 'text' }
        ]
      }
    ],
    validate: (s) => validateDocumentState({ sections: [{ fields: [{ name: 'businessName', label: 'Charity Name', required: true }, { name: 'donorName', label: 'Donor Name', required: true }] }] }, s)
  },

  'rental-agreement-generator': {
    kind: 'structured-doc',
    documentTitle: 'Residential Lease & Rental Agreement',
    numberPrefix: 'LSE',
    defaultTemplate: 'classic',
    defaultPageSize: 'a4',
    defaults: {
      businessName: 'Suresh Subramanian (Landlord)',
      businessAddress: '45 Besant Nagar, Chennai 600090',
      businessEmail: 'suresh.owner@example.com',
      documentNumber: 'LSE-2026-014',
      issueDate: '2026-12-11',
      tenantName: 'Divya Krishnan (Tenant)',
      propertyAddress: 'Flat 3B, Palm Grove Apartments, Adyar, Chennai 600020',
      leaseStart: '2027-01-01',
      leaseTermMonths: '11 Months',
      monthlyRent: 'INR 28,000 (due on or before the 5th of each month)',
      securityDeposit: 'INR 1,20,000 (refundable without interest at vacation)',
      covenants: [
        { clause: 'Permitted Use: Property shall be used strictly for residential dwelling by Tenant.' },
        { clause: 'Utilities & Maintenance: Electricity, internet, and minor consumables are borne by Tenant; structural repairs by Landlord.' },
        { clause: 'Notice Period: Either party may terminate by serving 60 days prior written notice.' }
      ],
      signatoryName: 'Suresh Subramanian (Landlord)'
    },
    previewMeta: [
      { label: 'Landlord', field: 'businessName' },
      { label: 'Tenant', field: 'tenantName' },
      { label: 'Commencement', field: 'leaseStart' },
      { label: 'Duration', field: 'leaseTermMonths' }
    ],
    buildSections: (s) => [
      { heading: 'Premises & Parties', body: `This Residential Rental Agreement is made on ${s.issueDate} between ${s.businessName} (Landlord) and ${s.tenantName} (Tenant) for the residential premises at ${s.propertyAddress}.` },
      { heading: 'Term, Rent & Security Deposit', items: [`Lease Duration: ${s.leaseTermMonths} starting ${s.leaseStart}`, `Monthly Rent: ${s.monthlyRent}`, `Security Deposit: ${s.securityDeposit}`] },
      { heading: 'Covenants & Conditions', items: (s.covenants || []).map((c) => c.clause) }
    ],
    sections: [
      {
        title: 'Landlord, Tenant & Property',
        fields: [
          { name: 'businessName', label: 'Landlord Name', type: 'text', required: true },
          { name: 'businessAddress', label: 'Landlord Address', type: 'text' },
          { name: 'tenantName', label: 'Tenant Full Name', type: 'text', required: true },
          { name: 'propertyAddress', label: 'Rented Property Address', type: 'textarea', required: true, fullWidth: true },
          { name: 'leaseStart', label: 'Lease Start Date', type: 'date', required: true },
          { name: 'leaseTermMonths', label: 'Term Duration', type: 'text', required: true },
          { name: 'monthlyRent', label: 'Monthly Rent & Due Rule', type: 'text', required: true, fullWidth: true },
          { name: 'securityDeposit', label: 'Security Deposit Terms', type: 'text', fullWidth: true }
        ]
      },
      {
        type: 'repeater',
        name: 'covenants',
        title: 'Lease Clauses',
        rowLabel: 'Clause',
        addLabel: 'Add Clause',
        minRows: 1,
        columns: [{ name: 'clause', label: 'Clause Detail', type: 'text', required: true, fullWidth: true }],
        createEmptyRow: () => ({ clause: '' })
      },
      {
        title: 'Execution',
        fields: [
          { name: 'documentNumber', label: 'Agreement #', type: 'text', required: true, mono: true },
          { name: 'issueDate', label: 'Execution Date', type: 'date', required: true },
          { name: 'signatoryName', label: 'Executing Signatory', type: 'text', required: true }
        ]
      }
    ],
    validate: (s) => validateDocumentState({ sections: [{ fields: [{ name: 'businessName', label: 'Landlord', required: true }, { name: 'tenantName', label: 'Tenant', required: true }] }] }, s)
  }
};
