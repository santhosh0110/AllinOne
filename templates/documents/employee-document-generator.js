const LETTER_TITLES = {
  offer: 'Employment Offer Letter',
  experience: 'Experience Certificate',
  relieving: 'Relieving Letter',
  increment: 'Compensation Revision & Increment Letter'
};

export const EMPLOYEE_DOCUMENT_SCHEMA = {
  kind: 'letter',
  numberPrefix: 'HR',
  defaultTemplate: 'classic',
  defaultPageSize: 'a4',
  exampleText: 'Switch the Document Type dropdown to dynamically show or hide fields tailored for Offer, Experience, Relieving, or Increment letters.',
  resolveTitle: (state) => LETTER_TITLES[state.documentType] || 'Employee Document',
  buildLetterParagraphs: (state) => {
    const emp = state.employeeName || '[Employee Name]';
    const role = state.designation || '[Designation]';
    const dept = state.department ? ` in the ${state.department} department` : '';
    const company = state.businessName || '[Company Name]';
    const loc = state.workLocation ? ` at our ${state.workLocation} office` : '';

    if (state.documentType === 'experience') {
      return [
        'TO WHOMSOEVER IT MAY CONCERN',
        `This is to certify that ${emp} (Employee ID: ${state.employeeId || 'N/A'}) was employed with ${company} as ${role}${dept} from ${state.joiningDate || '[Joining Date]'} to ${state.lastWorkingDate || '[Last Working Date]'}.`,
        `During their tenure with us, ${emp} demonstrated strong technical competence, reliability, and professionalism in carrying out assigned responsibilities${loc}.`,
        state.customParagraph || `We appreciate their contributions to ${company} and wish them continued success in all future endeavors.`
      ];
    }

    if (state.documentType === 'relieving') {
      return [
        `Subject: Relieving Letter — ${emp} (${state.employeeId || 'N/A'})`,
        `Dear ${emp},`,
        `Further to your resignation dated ${state.resignationDate || '[Resignation Date]'}, this confirms that you have been relieved from your duties as ${role}${dept} at ${company} effective close of business on ${state.lastWorkingDate || '[Last Working Date]'}.`,
        `We confirm that all handover formalities, company asset returns, and full-and-final settlement clearances have been completed as per organizational policy.`,
        state.customParagraph || `Thank you for your service with ${company}. We wish you every success ahead.`
      ];
    }

    if (state.documentType === 'increment') {
      return [
        `Subject: Compensation Revision Effective ${state.effectiveDate || '[Effective Date]'}`,
        `Dear ${emp},`,
        `In recognition of your performance and continued contributions as ${role}${dept} at ${company}, we are pleased to inform you that your annual compensation has been revised from ${state.previousCtc || '[Previous CTC]'} to ${state.revisedCtc || '[Revised CTC]'}, effective ${state.effectiveDate || '[Effective Date]'}.`,
        `All other terms and conditions of your employment agreement remain unchanged.`,
        state.customParagraph || `Thank you for your commitment and hard work. We look forward to your ongoing growth with ${company}.`
      ];
    }

    // Default: offer
    return [
      `Subject: Offer of Employment — ${role}`,
      `Dear ${emp},`,
      `We are delighted to extend to you an offer of employment with ${company} for the position of ${role}${dept}${loc}.`,
      `Your proposed Annual Cost to Company (CTC) will be ${state.offeredCtc || '[Annual CTC]'}, with an expected start date of ${state.joiningDate || '[Start Date]'}.`,
      state.probationPeriod ? `This appointment includes a standard probation period of ${state.probationPeriod}.` : '',
      state.customParagraph || `Please sign and return a copy of this letter to confirm your acceptance. We look forward to welcoming you to ${company}!`
    ].filter(Boolean);
  },
  defaults: {
    businessName: 'Evergreen Software Labs Pvt Ltd',
    businessLogo: '',
    businessAddress: '6th Floor, Prestige Tech Park, Bengaluru 560103',
    businessPhone: '+91 80 4900 1200',
    businessEmail: 'hr@evergreenlabs.example',
    documentNumber: '',
    issueDate: '',
    documentType: 'offer',
    employeeName: 'Siddharth Menon',
    employeeId: 'ESL-2026-088',
    employeeAddress: 'HSR Layout Sector 2, Bengaluru 560102',
    designation: 'Product Designer',
    department: 'Design & Research',
    workLocation: 'Bengaluru (Hybrid)',
    joiningDate: '2026-05-04',
    offeredCtc: 'INR 14,50,000 per annum',
    probationPeriod: '3 months',
    lastWorkingDate: '2026-04-30',
    resignationDate: '2026-03-31',
    previousCtc: 'INR 12,00,000 per annum',
    revisedCtc: 'INR 14,40,000 per annum',
    effectiveDate: '2026-04-01',
    customParagraph: '',
    notes: 'Confidential — Intended solely for the named recipient.',
    signatoryName: 'Priya Nair, VP People Operations'
  },
  previewMeta: [
    { label: 'Issue Date', field: 'issueDate' },
    { label: 'Document Type', field: 'documentType' },
    { label: 'Employee ID', field: 'employeeId' },
    { label: 'Work Location', field: 'workLocation' }
  ],
  parties: [
    {
      title: 'To / Employee',
      fields: [
        { field: 'employeeName', strong: true },
        { field: 'designation' },
        { field: 'department', prefix: 'Dept: ' },
        { field: 'employeeAddress' }
      ]
    }
  ],
  sections: [
    {
      title: 'Company Header & Signatory',
      fields: [
        { name: 'businessName', label: 'Company Name', type: 'text', required: true },
        { name: 'businessLogo', label: 'Company Logo', type: 'logo', fullWidth: true },
        { name: 'businessAddress', label: 'Company Address', type: 'textarea' },
        { name: 'businessPhone', label: 'HR Phone', type: 'tel' },
        { name: 'businessEmail', label: 'HR Email', type: 'email' },
        { name: 'signatoryName', label: 'Authorized Signatory Name & Title', type: 'text', required: true }
      ]
    },
    {
      title: 'Letter Type & Employee Details',
      fields: [
        { name: 'documentType', label: 'Document Type', type: 'select', required: true, options: [
          { value: 'offer', label: 'Offer Letter' },
          { value: 'experience', label: 'Experience Certificate' },
          { value: 'relieving', label: 'Relieving Letter' },
          { value: 'increment', label: 'Increment / Appraisal Letter' }
        ] },
        { name: 'documentNumber', label: 'Letter Reference #', type: 'text', required: true, mono: true },
        { name: 'issueDate', label: 'Issue Date', type: 'date', required: true },
        { name: 'employeeName', label: 'Employee Full Name', type: 'text', required: true },
        { name: 'employeeId', label: 'Employee ID', type: 'text', mono: true },
        { name: 'designation', label: 'Role / Designation', type: 'text', required: true },
        { name: 'department', label: 'Department', type: 'text' },
        { name: 'workLocation', label: 'Work Location', type: 'text' },
        { name: 'employeeAddress', label: 'Employee Address', type: 'textarea', fullWidth: true }
      ]
    },
    {
      title: 'Offer Details',
      visibleWhen: (s) => s.documentType === 'offer',
      fields: [
        { name: 'joiningDate', label: 'Proposed Start / Joining Date', type: 'date', required: true },
        { name: 'offeredCtc', label: 'Offered Annual Compensation (CTC)', type: 'text', required: true, placeholder: 'INR 14,50,000 per annum' },
        { name: 'probationPeriod', label: 'Probation Period', type: 'text', placeholder: '3 months' }
      ]
    },
    {
      title: 'Tenure Details (Experience Certificate)',
      visibleWhen: (s) => s.documentType === 'experience',
      fields: [
        { name: 'joiningDate', label: 'Joining Date', type: 'date', required: true },
        { name: 'lastWorkingDate', label: 'Last Working Date', type: 'date', required: true }
      ]
    },
    {
      title: 'Separation Details (Relieving Letter)',
      visibleWhen: (s) => s.documentType === 'relieving',
      fields: [
        { name: 'resignationDate', label: 'Resignation Date', type: 'date', required: true },
        { name: 'lastWorkingDate', label: 'Relieving / Last Working Date', type: 'date', required: true }
      ]
    },
    {
      title: 'Compensation Revision (Increment Letter)',
      visibleWhen: (s) => s.documentType === 'increment',
      fields: [
        { name: 'effectiveDate', label: 'Revision Effective Date', type: 'date', required: true },
        { name: 'previousCtc', label: 'Previous CTC', type: 'text', required: true },
        { name: 'revisedCtc', label: 'Revised CTC', type: 'text', required: true }
      ]
    },
    {
      title: 'Additional Closing Note',
      fields: [
        { name: 'customParagraph', label: 'Optional Closing Paragraph (overrides default closing)', type: 'textarea', fullWidth: true },
        { name: 'notes', label: 'Footer Confidentiality Note', type: 'text', fullWidth: true }
      ]
    }
  ]
};
