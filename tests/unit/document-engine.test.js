import test from 'node:test';
import assert from 'node:assert/strict';

import {
  resolveGstSupplyType,
  amountToWords,
  calculateDocumentTotals,
  calculateSalarySlip
} from '../../shared/document-engine/calculation-engine.js';
import {
  isValidGstin,
  extractStateCodeFromGstin,
  validateDocumentState
} from '../../shared/document-engine/validation-engine.js';
import {
  generateDocumentNumber,
  incrementDocumentCounter
} from '../../shared/document-engine/document-number.js';
import { getPaperClassNames } from '../../shared/document-engine/template-engine.js';

import { INVOICE_SCHEMA } from '../../templates/documents/invoice-creator.js';
import { GST_INVOICE_SCHEMA } from '../../templates/documents/gst-invoice-generator.js';
import { BILL_SCHEMA } from '../../templates/documents/bill-generator.js';
import { QUOTATION_SCHEMA } from '../../templates/documents/quotation-generator.js';
import { ESTIMATE_SCHEMA } from '../../templates/documents/estimate-generator.js';
import { PO_SCHEMA } from '../../templates/documents/purchase-order-generator.js';
import { RECEIPT_SCHEMA } from '../../templates/documents/receipt-generator.js';
import { DELIVERY_CHALLAN_SCHEMA } from '../../templates/documents/delivery-challan-generator.js';
import { SALARY_SLIP_SCHEMA } from '../../templates/documents/salary-slip-generator.js';
import { EXPENSE_VOUCHER_SCHEMA } from '../../templates/documents/expense-voucher-generator.js';
import { BUSINESS_PROPOSAL_SCHEMA } from '../../templates/documents/business-proposal-generator.js';
import { EMPLOYEE_DOCUMENT_SCHEMA } from '../../templates/documents/employee-document-generator.js';

function hydrateDefaults(schema) {
  const state = JSON.parse(JSON.stringify(schema.defaults || {}));
  state.documentNumber = state.documentNumber || `${schema.numberPrefix || 'DOC'}-202612-001`;
  const today = '2026-12-04';
  for (const key of ['invoiceDate', 'issueDate', 'quotationDate', 'estimateDate', 'poDate', 'receiptDate', 'challanDate', 'voucherDate', 'proposalDate']) {
    if (key in state && !state[key]) state[key] = today;
  }
  return state;
}

test('Calculation Engine: intra-state CGST+SGST, item discount, overall %, additional charges & round-off', () => {
  const res = calculateDocumentTotals({
    items: [
      { description: 'Consulting', hsn: '998314', qty: 2, unitPrice: 1000, discountPct: 10, taxPct: 18 },
      { description: 'Support', hsn: '998314', qty: 1, unitPrice: 500, discountPct: 0, taxPct: 18 }
    ],
    overallDiscountType: 'percent',
    overallDiscountValue: 10,
    additionalCharges: 50.4,
    enableRoundOff: true,
    businessState: '29-Karnataka',
    placeOfSupply: '29-Karnataka',
    currency: 'INR',
    taxMode: 'exclusive'
  });

  // Item 1: 2000 - 10% = 1800; Item 2: 500 => preOverall = 2300
  // Overall 10% = 230 => taxable = 2070; GST 18% = 372.60 (CGST 186.30 + SGST 186.30)
  // Unrounded = 2070 + 372.60 + 50.40 = 2493.00
  assert.equal(res.lineSubtotal, 2500);
  assert.equal(res.itemDiscountTotal, 200);
  assert.equal(res.overallDiscount, 230);
  assert.equal(res.taxableAmount, 2070);
  assert.equal(res.supply.isInterState, false);
  assert.equal(res.cgstTotal, 186.3);
  assert.equal(res.sgstTotal, 186.3);
  assert.equal(res.igstTotal, 0);
  assert.equal(res.finalTotal, 2493);
  assert.equal(res.hsnSummary.length, 1);
  assert.equal(res.hsnSummary[0].hsn, '998314');
});

test('Calculation Engine: inter-state IGST & fixed overall discount + round-off', () => {
  const res = calculateDocumentTotals({
    items: [{ description: 'Hardware', hsn: '8471', qty: 1, unitPrice: 1000.3, discountPct: 0, taxPct: 18 }],
    overallDiscountType: 'fixed',
    overallDiscountValue: 100,
    enableRoundOff: true,
    businessState: '29-Karnataka',
    placeOfSupply: '27-Maharashtra',
    taxMode: 'exclusive'
  });

  assert.equal(res.supply.isInterState, true);
  assert.equal(res.overallDiscount, 100);
  assert.equal(res.taxableAmount, 900.3);
  assert.equal(res.igstTotal, 162.05);
  assert.equal(res.cgstTotal, 0);
  assert.equal(res.sgstTotal, 0);
  assert.equal(res.unroundedTotal, 1062.35);
  assert.equal(res.finalTotal, 1062);
  assert.equal(res.roundOff, -0.35);
});

test('Calculation Engine: tax-inclusive pricing mode', () => {
  const res = calculateDocumentTotals({
    items: [{ description: 'Retail Item', qty: 1, unitPrice: 118, discountPct: 0, taxPct: 18 }],
    taxMode: 'inclusive',
    enableRoundOff: false,
    businessState: '33-Tamil Nadu',
    placeOfSupply: '33-Tamil Nadu'
  });

  assert.equal(res.taxableAmount, 100);
  assert.equal(res.totalTax, 18);
  assert.equal(res.finalTotal, 118);
});

test('Calculation Engine: amountToWords (Indian Lakh/Crore & International USD)', () => {
  assert.equal(amountToWords(125430.5, 'INR'), 'One Lakh Twenty Five Thousand Four Hundred Thirty Rupees and Fifty Paise Only');
  assert.equal(amountToWords(10000000, 'INR'), 'One Crore Rupees Only');
  assert.equal(amountToWords(1250.75, 'USD'), 'One Thousand Two Hundred Fifty Dollars and Seventy Five Cents Only');
});

test('Calculation Engine: GSTIN fallback supply type & calculateSalarySlip', () => {
  const supply = resolveGstSupplyType({
    businessGstin: '29ABCDE1234F1Z5',
    customerGstin: '27XYZAB5678G1Z9'
  });
  assert.equal(supply.isInterState, true);

  const slip = calculateSalarySlip({
    earnings: [{ label: 'Basic', amount: 50000 }, { label: 'HRA', amount: 20000 }],
    deductions: [{ label: 'PF', amount: 3000 }, { label: 'TDS', amount: 2000 }],
    currency: 'INR'
  });
  assert.equal(slip.grossEarnings, 70000);
  assert.equal(slip.totalDeductions, 5000);
  assert.equal(slip.netPay, 65000);
  assert.match(slip.netPayInWords, /Sixty Five Thousand Rupees Only/);
});

test('Validation Engine: GSTIN, required fields, repeater bounds & dueDate ordering', () => {
  assert.equal(isValidGstin('29ABCDE1234F1Z5'), true);
  assert.equal(isValidGstin('INVALID123'), false);
  assert.equal(extractStateCodeFromGstin('29ABCDE1234F1Z5'), '29');

  const badState = {
    ...hydrateDefaults(GST_INVOICE_SCHEMA),
    businessGstin: 'BAD-GSTIN',
    invoiceDate: '2026-12-10',
    dueDate: '2026-12-01',
    items: []
  };
  const res = validateDocumentState(GST_INVOICE_SCHEMA, badState);
  assert.equal(res.valid, false);
  assert.ok(res.errors.some((e) => e.field === 'businessGstin'));
  assert.ok(res.errors.some((e) => e.field === 'dueDate'));
  assert.ok(res.errors.some((e) => e.field === 'items'));
});

test('Document numbering & template paper class resolution', () => {
  const map = new Map();
  const mockStorage = {
    getJSON: (k, d) => (map.has(k) ? JSON.parse(map.get(k)) : d),
    setJSON: (k, v) => map.set(k, JSON.stringify(v))
  };
  const date = new Date(2026, 11, 4); // Dec 2026
  assert.equal(generateDocumentNumber('INV', mockStorage, date), 'INV-202612-001');
  assert.equal(incrementDocumentCounter('INV', mockStorage), 1);
  assert.equal(generateDocumentNumber('INV', mockStorage, date), 'INV-202612-002');

  assert.equal(
    getPaperClassNames({ template: 'classic', pageSize: 'receipt', orientation: 'landscape' }),
    'doc-paper doc-tpl-classic doc-size-receipt doc-orient-landscape'
  );
  assert.equal(
    getPaperClassNames({ template: 'unknown', pageSize: 'unknown', orientation: 'unknown' }),
    'doc-paper doc-tpl-modern doc-size-a4 doc-orient-portrait'
  );
});

test('All 12 Document Schemas validate cleanly with hydrated defaults & conditional HR types', () => {
  const schemas = [
    INVOICE_SCHEMA,
    GST_INVOICE_SCHEMA,
    BILL_SCHEMA,
    QUOTATION_SCHEMA,
    ESTIMATE_SCHEMA,
    PO_SCHEMA,
    RECEIPT_SCHEMA,
    DELIVERY_CHALLAN_SCHEMA,
    SALARY_SLIP_SCHEMA,
    EXPENSE_VOUCHER_SCHEMA,
    BUSINESS_PROPOSAL_SCHEMA,
    EMPLOYEE_DOCUMENT_SCHEMA
  ];

  for (const schema of schemas) {
    const state = hydrateDefaults(schema);
    const res = validateDocumentState(schema, state);
    assert.equal(res.valid, true, `${schema.documentTitle || schema.numberPrefix} failed: ${JSON.stringify(res.errors)}`);
  }

  for (const docType of ['offer', 'experience', 'relieving', 'increment']) {
    const state = { ...hydrateDefaults(EMPLOYEE_DOCUMENT_SCHEMA), documentType: docType };
    const res = validateDocumentState(EMPLOYEE_DOCUMENT_SCHEMA, state);
    assert.equal(res.valid, true, `Employee docType=${docType} failed: ${JSON.stringify(res.errors)}`);
    assert.ok(EMPLOYEE_DOCUMENT_SCHEMA.resolveTitle(state).length > 3);
    assert.ok(EMPLOYEE_DOCUMENT_SCHEMA.buildLetterParagraphs(state).length >= 3);
  }
});
