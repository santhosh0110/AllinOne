/**
 * EverydayKit 2.0 — 12 Dynamic Business & Document Generator Tools.
 */

const CREATED = '2026-12-04';
const UPDATED = '2026-12-04';

const RAW_DOC_TOOLS = [
  ['invoice-creator', 'Invoice Creator', 'Create itemized invoices with business logo upload, GST CGST/SGST vs. IGST split, discounts, round-off, amount in words, and A4 PDF print.', ['invoice', 'billing', 'gst', 'pdf', 'business'], 'FileSpreadsheet', true],
  ['bill-generator', 'Bill Generator', 'Generate itemized customer bills for retail or services with 80mm thermal receipt and A4 layouts.', ['bill', 'pos', 'retail', 'receipt', 'thermal'], 'Receipt', true],
  ['gst-invoice-generator', 'GST Invoice Generator', 'Generate tax-compliant Indian GST invoices with GSTIN validation, HSN/SAC summary, CGST/SGST vs. IGST, and reverse charge.', ['gst invoice', 'gstin', 'hsn', 'cgst', 'igst'], 'FileText', true],
  ['quotation-generator', 'Quotation Generator', 'Build itemized client price quotations with validity dates, taxes, discounts, and acceptance terms.', ['quotation', 'quote', 'proposal', 'sales'], 'FileCheck', false],
  ['estimate-generator', 'Estimate Generator', 'Prepare project or service cost estimates with materials, labor lines, additional charges, and print/PDF export.', ['estimate', 'project cost', 'quote', 'budget'], 'Calculator', false],
  ['purchase-order-generator', 'Purchase Order Generator', 'Create vendor Purchase Orders with PO numbers, ship-to address, delivery date, SKU items, and tax totals.', ['purchase order', 'po', 'vendor', 'procurement'], 'ClipboardList', false],
  ['receipt-generator', 'Receipt Generator', 'Issue official payment receipts with payer details, payment method, transaction reference, and amount in words.', ['receipt', 'payment', 'acknowledgement', 'voucher'], 'Receipt', true],
  ['delivery-challan-generator', 'Delivery Challan Generator', 'Generate goods dispatch and delivery challans with transport mode, vehicle number, LR number, and item quantities.', ['delivery challan', 'dispatch', 'logistics', 'transport'], 'Truck', false],
  ['salary-slip-generator', 'Salary Slip Generator', 'Generate itemized monthly employee payslips with dynamic earnings, deductions, net pay, and amount in words.', ['salary slip', 'payslip', 'payroll', 'hr'], 'Wallet', true],
  ['expense-voucher-generator', 'Expense Voucher Generator', 'Create itemized employee reimbursement and petty-cash expense vouchers with receipt references and approval signatures.', ['expense voucher', 'reimbursement', 'petty cash', 'accounting'], 'Coins', false],
  ['business-proposal-generator', 'Business Proposal Generator', 'Draft structured client business proposals with executive summary, deliverables, milestone pricing, and sign-off.', ['business proposal', 'client', 'deliverables', 'scope'], 'Briefcase', false],
  ['employee-document-generator', 'Employee Document Generator', 'Generate dynamic HR letters (Offer Letter, Experience Certificate, Relieving Letter, Increment Letter) using conditional fields.', ['offer letter', 'experience certificate', 'hr', 'employee'], 'UserCheck', true]
];

export const DOCUMENT_TOOLS = Object.freeze(
  RAW_DOC_TOOLS.map(([id, name, description, tags, icon, popular]) => ({
    id,
    slug: id,
    name,
    category: 'small-business-retail',
    categoryLabel: 'Small Business & Retail',
    sectorId: 'small-business-retail',
    subcategoryId: 'document-generators',
    description,
    keywords: tags,
    tags,
    path: `tools/document-generators/${id}.html`,
    modulePath: `./tools/document-generators/${id}.js`,
    icon,
    popular,
    trending: popular,
    status: 'Tested',
    createdAt: CREATED,
    updatedAt: UPDATED,
    related: RAW_DOC_TOOLS.filter(([otherId]) => otherId !== id).slice(0, 3).map(([otherId]) => otherId)
  }))
);
