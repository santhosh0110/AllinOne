import { el, clearEl } from '../../js/utils/dom.js';
import { getPaperClassNames } from './template-engine.js';

const CURRENCY_SYMBOLS = {
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£'
};

export function formatMoney(amount, currency = 'INR') {
  const sym = CURRENCY_SYMBOLS[currency] || `${currency} `;
  const val = Number(amount || 0);
  return `${sym}${val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/**
 * Renders safe DOM preview for standard commercial documents, salary slips,
 * proposals, and conditional HR employee documents.
 */
export function renderDocumentPreview(host, { schema, state, computed, layout }) {
  if (!host) return;
  clearEl(host);

  const cur = state.currency || 'INR';
  const paper = el('article', {
    id: 'doc-print-sheet',
    class: getPaperClassNames(layout)
  });

  if (layout && layout.stamp && layout.stamp !== 'none') {
    paper.appendChild(
      el('div', {
        class: `doc-stamp-watermark doc-stamp-tone-${layout.stamp}`,
        'aria-hidden': 'true',
        textContent: String(layout.stamp).toUpperCase()
      })
    );
  }

  // 1. Header Banner (Business Name, Logo, Address, Contact, GSTIN & Document Badge)
  const logoImg = state.businessLogo
    ? el('img', { src: state.businessLogo, alt: `${state.businessName || 'Business'} logo`, class: 'doc-preview-logo' })
    : null;

  const docTitle = typeof schema.resolveTitle === 'function'
    ? schema.resolveTitle(state)
    : (schema.documentTitle || 'DOCUMENT');

  const header = el('header', { class: 'doc-paper-header' }, [
    el('div', { class: 'doc-brand-block' }, [
      logoImg,
      el('div', {}, [
        el('h2', { class: 'doc-biz-name', textContent: state.businessName || state.employerName || 'Your Business Name' }),
        state.businessAddress ? el('p', { class: 'doc-meta-line', textContent: state.businessAddress }) : null,
        (state.businessPhone || state.businessEmail)
          ? el('p', { class: 'doc-meta-line', textContent: [state.businessPhone, state.businessEmail].filter(Boolean).join(' · ') })
          : null,
        state.businessGstin ? el('p', { class: 'doc-meta-line doc-mono', textContent: `GSTIN: ${state.businessGstin}` }) : null,
        state.businessState ? el('p', { class: 'doc-meta-line', textContent: `State: ${state.businessState}` }) : null
      ])
    ]),
    el('div', { class: 'doc-title-block' }, [
      el('div', { class: 'doc-type-badge', textContent: docTitle.toUpperCase() }),
      (layout && layout.stamp && layout.stamp !== 'none')
        ? el('div', { class: `doc-stamp-badge doc-stamp-tone-${layout.stamp}`, textContent: String(layout.stamp).toUpperCase() })
        : null,
      state.documentNumber ? el('div', { class: 'doc-num-text doc-mono', textContent: `# ${state.documentNumber}` }) : null,
      state.reverseCharge ? el('div', { class: 'doc-rcm-tag', textContent: 'Reverse Charge Applicable' }) : null
    ])
  ]);
  paper.appendChild(header);

  // 2. Metadata & Party Blocks
  const metaPairs = (schema.previewMeta || [])
    .map((m) => {
      const val = state[m.field];
      return val ? { label: m.label, value: String(val) } : null;
    })
    .filter(Boolean);

  if (metaPairs.length > 0 || (schema.parties && schema.parties.length > 0)) {
    const infoGrid = el('section', { class: 'doc-info-grid' });

    for (const party of schema.parties || []) {
      const partyBox = el('div', { class: 'doc-party-box' }, [
        el('div', { class: 'doc-block-label', textContent: party.title }),
        ...party.fields
          .map((f) => {
            const val = state[f.field];
            if (!val) return null;
            return el('p', {
              class: f.strong ? 'doc-party-name' : (f.mono ? 'doc-meta-line doc-mono' : 'doc-meta-line'),
              textContent: f.prefix ? `${f.prefix}${val}` : String(val)
            });
          })
          .filter(Boolean)
      ]);
      infoGrid.appendChild(partyBox);
    }

    if (metaPairs.length > 0) {
      const metaBox = el('div', { class: 'doc-meta-box' },
        metaPairs.map((p) =>
          el('div', { class: 'doc-meta-kv' }, [
            el('span', { class: 'doc-meta-k', textContent: p.label }),
            el('span', { class: 'doc-meta-v', textContent: p.value })
          ])
        )
      );
      infoGrid.appendChild(metaBox);
    }

    paper.appendChild(infoGrid);
  }

  // 3. Body Renderer by Document Kind
  if (schema.kind === 'salary-slip') {
    const slip = computed;
    const colsWrap = el('section', { class: 'doc-salary-grid' }, [
      el('div', { class: 'doc-table-box' }, [
        el('table', { class: 'doc-table' }, [
          el('thead', {}, el('tr', {}, [el('th', { textContent: 'Earnings' }), el('th', { class: 'doc-num-col', textContent: 'Amount' })])),
          el('tbody', {}, slip.earnings.map((e) => el('tr', {}, [el('td', { textContent: e.label }), el('td', { class: 'doc-num-col', textContent: formatMoney(e.amount, cur) })]))),
          el('tfoot', {}, el('tr', {}, [el('th', { textContent: 'Gross Earnings' }), el('th', { class: 'doc-num-col', textContent: formatMoney(slip.grossEarnings, cur) })]))
        ])
      ]),
      el('div', { class: 'doc-table-box' }, [
        el('table', { class: 'doc-table' }, [
          el('thead', {}, el('tr', {}, [el('th', { textContent: 'Deductions' }), el('th', { class: 'doc-num-col', textContent: 'Amount' })])),
          el('tbody', {}, slip.deductions.map((d) => el('tr', {}, [el('td', { textContent: d.label }), el('td', { class: 'doc-num-col', textContent: formatMoney(d.amount, cur) })]))),
          el('tfoot', {}, el('tr', {}, [el('th', { textContent: 'Total Deductions' }), el('th', { class: 'doc-num-col', textContent: formatMoney(slip.totalDeductions, cur) })]))
        ])
      ])
    ]);
    paper.appendChild(colsWrap);
    paper.appendChild(
      el('section', { class: 'doc-summary-row' }, [
        el('div', { class: 'doc-words-box' }, [
          el('div', { class: 'doc-block-label', textContent: 'Net Pay in Words' }),
          el('p', { class: 'doc-words-text', textContent: slip.netPayInWords })
        ]),
        el('div', { class: 'doc-totals-box' }, [
          el('div', { class: 'doc-total-grand' }, [
            el('span', { textContent: 'Net Payable' }),
            el('span', { textContent: formatMoney(slip.netPay, cur) })
          ])
        ])
      ])
    );
  } else if (schema.kind === 'letter') {
    const bodyParagraphs = typeof schema.buildLetterParagraphs === 'function'
      ? schema.buildLetterParagraphs(state)
      : [];
    paper.appendChild(
      el('section', { class: 'doc-letter-body' },
        bodyParagraphs.map((p) => el('p', { class: 'doc-letter-p', textContent: p }))
      )
    );
  } else if (schema.kind === 'structured-doc') {
    const blocks = typeof schema.buildSections === 'function' ? schema.buildSections(state) : [];
    for (const blk of blocks) {
      if (!blk) continue;
      const kids = [el('div', { class: 'doc-block-label', textContent: blk.heading })];
      if (blk.body) kids.push(el('p', { class: 'doc-letter-p', textContent: blk.body }));
      if (Array.isArray(blk.items) && blk.items.length > 0) {
        kids.push(el('ul', { class: 'prose-list' }, blk.items.map((it) => el('li', { textContent: String(it) }))));
      }
      paper.appendChild(el('section', { class: 'doc-text-block' }, kids));
    }
  } else if (schema.kind === 'proposal') {
    if (state.executiveSummary) {
      paper.appendChild(el('section', { class: 'doc-text-block' }, [
        el('div', { class: 'doc-block-label', textContent: 'Executive Summary' }),
        el('p', { class: 'doc-letter-p', textContent: state.executiveSummary })
      ]));
    }
    if (state.scopeDetails) {
      paper.appendChild(el('section', { class: 'doc-text-block' }, [
        el('div', { class: 'doc-block-label', textContent: 'Scope & Approach' }),
        el('p', { class: 'doc-letter-p', textContent: state.scopeDetails })
      ]));
    }
  }

  // Commercial / Itemized Line Table (Invoices, Quotations, Bills, POs, Challans, Vouchers, Proposals)
  if (computed && Array.isArray(computed.lines) && computed.lines.length > 0) {
    const showHsn = Boolean(schema.showHsn);
    const showTax = schema.showTax !== false;
    const showDiscount = schema.showDiscount !== false;
    const showPricing = schema.showPricing !== false;

    const headCols = ['#', 'Description'];
    if (showHsn) headCols.push('HSN/SAC');
    headCols.push('Qty', 'Unit');
    if (showPricing) headCols.push('Rate');
    if (showPricing && showDiscount) headCols.push('Disc %');
    if (showPricing && showTax) headCols.push('Tax %');
    if (showPricing) headCols.push('Amount');

    const tbody = el('tbody', {},
      computed.lines.map((line) => {
        const cells = [
          el('td', { textContent: String(line.index) }),
          el('td', { class: 'doc-desc-cell', textContent: line.description || '—' })
        ];
        if (showHsn) cells.push(el('td', { class: 'doc-mono', textContent: line.hsn || '—' }));
        cells.push(el('td', { class: 'doc-num-col', textContent: String(line.qty) }));
        cells.push(el('td', { textContent: line.unit }));
        if (showPricing) cells.push(el('td', { class: 'doc-num-col', textContent: formatMoney(line.unitPrice, cur) }));
        if (showPricing && showDiscount) cells.push(el('td', { class: 'doc-num-col', textContent: `${line.discountPct}%` }));
        if (showPricing && showTax) cells.push(el('td', { class: 'doc-num-col', textContent: `${line.taxPct}%` }));
        if (showPricing) cells.push(el('td', { class: 'doc-num-col', textContent: formatMoney(line.lineTotal, cur) }));
        return el('tr', {}, cells);
      })
    );

    paper.appendChild(
      el('section', { class: 'doc-table-box' }, [
        el('table', { class: 'doc-table' }, [
          el('thead', {}, el('tr', {}, headCols.map((h, i) => el('th', { class: i >= 3 ? 'doc-num-col' : '', textContent: h })))),
          tbody
        ])
      ])
    );

    if (showPricing) {
      const totalsRows = [
        { label: 'Line Subtotal', val: formatMoney(computed.lineSubtotal, cur) }
      ];
      if (computed.itemDiscountTotal > 0) {
        totalsRows.push({ label: 'Item Discounts', val: `-${formatMoney(computed.itemDiscountTotal, cur)}` });
      }
      if (computed.overallDiscount > 0) {
        totalsRows.push({ label: 'Overall Discount', val: `-${formatMoney(computed.overallDiscount, cur)}` });
      }
      totalsRows.push({ label: 'Taxable Amount', val: formatMoney(computed.taxableAmount, cur) });

      if (showTax && computed.totalTax > 0) {
        if (computed.supply && computed.supply.isInterState) {
          totalsRows.push({ label: 'IGST', val: formatMoney(computed.igstTotal, cur) });
        } else {
          totalsRows.push({ label: 'CGST', val: formatMoney(computed.cgstTotal, cur) });
          totalsRows.push({ label: 'SGST', val: formatMoney(computed.sgstTotal, cur) });
        }
      }
      if (computed.additionalCharges > 0) {
        totalsRows.push({ label: 'Additional Charges', val: formatMoney(computed.additionalCharges, cur) });
      }
      if (computed.roundOff !== 0) {
        totalsRows.push({ label: 'Round Off', val: `${computed.roundOff > 0 ? '+' : ''}${formatMoney(computed.roundOff, cur)}` });
      }

      paper.appendChild(
        el('section', { class: 'doc-summary-row' }, [
          el('div', { class: 'doc-words-box' }, [
            el('div', { class: 'doc-block-label', textContent: 'Amount in Words' }),
            el('p', { class: 'doc-words-text', textContent: computed.amountInWords }),
            showTax && computed.supply ? el('p', { class: 'doc-meta-line mt-2', textContent: `Tax Regime: ${computed.supply.label}` }) : null
          ]),
          el('div', { class: 'doc-totals-box' }, [
            ...totalsRows.map((r) =>
              el('div', { class: 'doc-total-line' }, [
                el('span', { textContent: r.label }),
                el('span', { textContent: r.val })
              ])
            ),
            el('div', { class: 'doc-total-grand' }, [
              el('span', { textContent: 'Final Total' }),
              el('span', { textContent: formatMoney(computed.finalTotal, cur) })
            ])
          ])
        ])
      );

      // HSN/SAC Summary Table for GST invoices
      if (schema.showHsn && computed.hsnSummary && computed.hsnSummary.some((h) => h.hsn !== 'N/A')) {
        paper.appendChild(
          el('section', { class: 'doc-table-box' }, [
            el('div', { class: 'doc-block-label', textContent: 'HSN / SAC Tax Summary' }),
            el('table', { class: 'doc-table doc-table-compact' }, [
              el('thead', {}, el('tr', {}, [
                el('th', { textContent: 'HSN/SAC' }),
                el('th', { class: 'doc-num-col', textContent: 'Taxable' }),
                ...(computed.supply.isInterState
                  ? [el('th', { class: 'doc-num-col', textContent: 'IGST' })]
                  : [el('th', { class: 'doc-num-col', textContent: 'CGST' }), el('th', { class: 'doc-num-col', textContent: 'SGST' })]),
                el('th', { class: 'doc-num-col', textContent: 'Total Tax' })
              ])),
              el('tbody', {}, computed.hsnSummary.map((h) =>
                el('tr', {}, [
                  el('td', { class: 'doc-mono', textContent: h.hsn }),
                  el('td', { class: 'doc-num-col', textContent: formatMoney(h.taxable, cur) }),
                  ...(computed.supply.isInterState
                    ? [el('td', { class: 'doc-num-col', textContent: formatMoney(h.igst, cur) })]
                    : [el('td', { class: 'doc-num-col', textContent: formatMoney(h.cgst, cur) }), el('td', { class: 'doc-num-col', textContent: formatMoney(h.sgst, cur) })]),
                  el('td', { class: 'doc-num-col', textContent: formatMoney(h.totalTax, cur) })
                ])
              ))
            ])
          ])
        );
      }
    }
  } else if (schema.kind === 'receipt-simple') {
    const amt = Number(state.amountReceived || 0);
    const words = computed ? computed.amountInWords : '';
    paper.appendChild(
      el('section', { class: 'doc-summary-row' }, [
        el('div', { class: 'doc-words-box' }, [
          el('div', { class: 'doc-block-label', textContent: 'Received Amount in Words' }),
          el('p', { class: 'doc-words-text', textContent: words }),
          state.paymentPurpose ? el('p', { class: 'doc-meta-line mt-2', textContent: `For: ${state.paymentPurpose}` }) : null
        ]),
        el('div', { class: 'doc-totals-box' }, [
          el('div', { class: 'doc-total-grand' }, [
            el('span', { textContent: 'Amount Received' }),
            el('span', { textContent: formatMoney(amt, cur) })
          ])
        ])
      ])
    );
  }

  // 4. Terms, Notes, QR Code & Signatory Footer
  if (state.notes || state.terms || state.signatoryName || state.signatureImage || state.qrDataUrl) {
    paper.appendChild(
      el('footer', { class: 'doc-paper-footer' }, [
        el('div', { class: 'doc-notes-col' }, [
          state.notes ? el('div', {}, [el('div', { class: 'doc-block-label', textContent: 'Notes' }), el('p', { class: 'doc-meta-line', textContent: state.notes })]) : null,
          state.terms ? el('div', { class: 'mt-2' }, [el('div', { class: 'doc-block-label', textContent: 'Terms & Conditions' }), el('p', { class: 'doc-meta-line', textContent: state.terms })]) : null
        ]),
        state.qrDataUrl
          ? el('div', { class: 'doc-qr-box' }, [
              el('img', { src: state.qrDataUrl, alt: state.qrCaption || 'Verification QR code', class: 'doc-qr-img' }),
              el('span', { class: 'doc-qr-label', textContent: state.qrCaption || 'Scan to Pay / Verify' })
            ])
          : null,
        el('div', { class: 'doc-sign-col' }, [
          state.signatureImage
            ? el('img', { src: state.signatureImage, alt: 'Authorized signature', class: 'doc-sign-img' })
            : null,
          el('div', { class: 'doc-sign-line' }),
          el('div', { class: 'doc-party-name', textContent: state.signatoryName || 'Authorized Signatory' }),
          el('div', { class: 'doc-meta-line', textContent: state.businessName || state.employerName || '' })
        ])
      ])
    );
  }

  host.appendChild(paper);
}
