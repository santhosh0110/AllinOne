import { mountToolShell, createErrorBanner, setErrorBanner } from '../components/tool-shell.js';
import { safeStorage } from '../storage.js';
import { copyText, downloadText } from '../utils/clipboard.js';
import { el, clearEl, showToast } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import {
  jsonToTypeScript,
  decodeJwtToken,
  explainCronAndNextRuns,
  envIniToJson,
  jsonToEnvIni,
  computeLineDiff,
  evaluateSerpMeta,
  calculateAbTestSignificance,
  calculateWcagContrast,
  calculateCompoundStepUpWealth
} from '../logic/enhanced-tools.js';
import {
  convertCurlToCode,
  generateSqlSeedData,
  computeCssFluidClamp,
  simulateColorBlindnessPalette,
  buildMermaidFlowchart,
  analyzeReadabilityScores,
  generateJsonSchemaDraft,
  buildOpenApiEndpointYaml
} from '../logic/batch7-tools.js';

function renderStats(host, items) {
  host.appendChild(
    el('div', { class: 'stat-grid' },
      items.map(([label, value]) =>
        el('div', { class: 'stat-card' }, [
          el('div', { class: 'stat-label', textContent: label }),
          el('div', { class: 'stat-value', textContent: String(value) })
        ])
      )
    )
  );
}

export const ENHANCED_SPECS = {
  'json-typescript-interface-generator': {
    run({ root }) {
      const errorBanner = createErrorBanner();
      const rootIn = el('input', { type: 'text', class: 'input', value: 'ApiResponse', placeholder: 'Root interface name' });
      const jsonIn = el('textarea', { class: 'textarea textarea-mono' });
      jsonIn.value = '{"id":101,"name":"EverydayKit","active":true,"tags":["pdf","docs"],"meta":{"version":2,"free":true}}';
      const tsOut = el('textarea', { class: 'textarea textarea-mono', readonly: true });

      const convert = () => {
        setErrorBanner(errorBanner, '');
        try {
          tsOut.value = jsonToTypeScript(jsonIn.value, rootIn.value || 'Root');
        } catch (err) {
          setErrorBanner(errorBanner, err.message);
          tsOut.value = '';
        }
      };

      root.appendChild(el('div', { class: 'tool-panel' }, [
        el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Root TypeScript Interface Name' }), rootIn]),
        el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Sample JSON Input' }), jsonIn]),
        errorBanner,
        el('div', { class: 'tool-action-bar' }, [
          el('button', { type: 'button', class: 'btn btn-primary', onClick: convert }, 'Generate TypeScript'),
          el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => copyText(tsOut.value, 'TypeScript interfaces copied') }, [icon('Copy', { size: 15 }), 'Copy']),
          el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => tsOut.value && downloadText('types.ts', tsOut.value) }, [icon('Download', { size: 15 }), 'Download .ts'])
        ]),
        el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Generated TypeScript Interfaces' }), tsOut])
      ]));
      convert();
    }
  },

  'jwt-token-decoder-inspector': {
    run({ root }) {
      const errorBanner = createErrorBanner();
      const samplePayload = btoa(JSON.stringify({ sub: 'usr_9042', name: 'Guest Preview', role: 'viewer', iat: 1765411200, exp: 1893456000 })).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
      const sampleHeader = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
      const tokenIn = el('textarea', { class: 'textarea textarea-mono', placeholder: 'eyJhbGci...' });
      tokenIn.value = `${sampleHeader}.${samplePayload}.demo_signature_placeholder`;
      const outBox = el('div', { class: 'tool-result-box', 'aria-live': 'polite' });

      const inspect = () => {
        setErrorBanner(errorBanner, '');
        clearEl(outBox);
        try {
          const res = decodeJwtToken(tokenIn.value);
          renderStats(outBox, [
            ['Algorithm', res.algorithm],
            ['Signed', res.hasSignature ? 'Yes' : 'Unsigned'],
            ['Status', res.expiresAtIso ? (res.isExpired ? 'Expired' : 'Active (Unexpired)') : 'No exp claim'],
            ['Expires At (UTC)', res.expiresAtIso || 'N/A']
          ]);
          outBox.appendChild(el('pre', {
            class: 'code-output',
            textContent: `HEADER:\n${JSON.stringify(res.header, null, 2)}\n\nPAYLOAD:\n${JSON.stringify(res.payload, null, 2)}`
          }));
        } catch (err) {
          setErrorBanner(errorBanner, err.message);
        }
      };

      root.appendChild(el('div', { class: 'tool-panel' }, [
        el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'JWT Token (Decoded 100% Locally)' }), tokenIn]),
        errorBanner,
        el('div', { class: 'tool-action-bar' }, [
          el('button', { type: 'button', class: 'btn btn-primary', onClick: inspect }, 'Inspect JWT'),
          el('button', { type: 'button', class: 'btn btn-ghost', onClick: () => { tokenIn.value = ''; clearEl(outBox); setErrorBanner(errorBanner, ''); } }, 'Clear')
        ]),
        outBox
      ]));
      inspect();
    }
  },

  'cron-schedule-explainer': {
    run({ root }) {
      const errorBanner = createErrorBanner();
      const exprIn = el('input', { type: 'text', class: 'input input-mono', value: '*/15 9-17 * * 1-5' });
      const presetSel = el('select', { class: 'select' }, [
        ['*/15 9-17 * * 1-5', 'Every 15 mins (Mon–Fri 09:00–17:59 UTC)'],
        ['0 * * * *', 'Every hour on the hour'],
        ['0 0 * * *', 'Daily at midnight UTC'],
        ['0 8 * * 1', 'Every Monday at 08:00 UTC'],
        ['0 0 1 * *', 'Monthly on the 1st at 00:00 UTC']
      ].map(([v, l]) => el('option', { value: v, textContent: l })));
      presetSel.addEventListener('change', () => { exprIn.value = presetSel.value; evaluate(); });

      const outBox = el('div', { class: 'tool-result-box', 'aria-live': 'polite' });
      const evaluate = () => {
        setErrorBanner(errorBanner, '');
        clearEl(outBox);
        try {
          const res = explainCronAndNextRuns(exprIn.value, 8);
          outBox.appendChild(el('strong', { textContent: res.summary }));
          outBox.appendChild(el('pre', {
            class: 'code-output',
            textContent: `Next 8 Trigger Times (UTC):\n${res.nextRuns.map((t, idx) => `${idx + 1}. ${t}`).join('\n')}`
          }));
        } catch (err) {
          setErrorBanner(errorBanner, err.message);
        }
      };

      root.appendChild(el('div', { class: 'tool-panel' }, [
        el('div', { class: 'tool-form-grid' }, [
          el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: '5-Field Cron Expression' }), exprIn]),
          el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Common Presets' }), presetSel])
        ]),
        errorBanner,
        el('div', { class: 'tool-action-bar' }, [
          el('button', { type: 'button', class: 'btn btn-primary', onClick: evaluate }, 'Explain & Preview Runs'),
          el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => copyText(exprIn.value, 'Cron copied') }, [icon('Copy', { size: 15 }), 'Copy Cron'])
        ]),
        outBox
      ]));
      evaluate();
    }
  },

  'env-json-config-converter': {
    run({ root }) {
      const errorBanner = createErrorBanner();
      const modeSel = el('select', { class: 'select' }, [
        el('option', { value: 'env2json', textContent: '.env / INI -> Formatted JSON' }),
        el('option', { value: 'json2env', textContent: 'JSON -> .env / INI' })
      ]);
      const inputArea = el('textarea', { class: 'textarea textarea-mono' });
      inputArea.value = '# App Config\nAPP_NAME="EverydayKit"\nPORT=8787\nENABLE_CACHE=true\n\n[database]\nHOST=localhost\nPORT=5432';
      const outputArea = el('textarea', { class: 'textarea textarea-mono', readonly: true });

      const convert = () => {
        setErrorBanner(errorBanner, '');
        try {
          outputArea.value = modeSel.value === 'json2env' ? jsonToEnvIni(inputArea.value) : envIniToJson(inputArea.value);
        } catch (err) {
          setErrorBanner(errorBanner, err.message);
          outputArea.value = '';
        }
      };

      root.appendChild(el('div', { class: 'tool-panel' }, [
        el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Conversion Direction' }), modeSel]),
        el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Source Configuration' }), inputArea]),
        errorBanner,
        el('div', { class: 'tool-action-bar' }, [
          el('button', { type: 'button', class: 'btn btn-primary', onClick: convert }, 'Convert Config'),
          el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => copyText(outputArea.value, 'Converted config copied') }, [icon('Copy', { size: 15 }), 'Copy'])
        ]),
        el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Converted Output' }), outputArea])
      ]));
      convert();
    }
  },

  'text-diff-line-comparator': {
    run({ root }) {
      const errorBanner = createErrorBanner();
      const origIn = el('textarea', { class: 'textarea textarea-mono' });
      origIn.value = 'server_port = 8080\nlog_level = info\ncache_ttl = 300\nenable_signup = true';
      const modIn = el('textarea', { class: 'textarea textarea-mono' });
      modIn.value = 'server_port = 8443\nlog_level = info\ncache_ttl = 600\nstrict_csp = true';
      const outBox = el('div', { class: 'tool-result-box', 'aria-live': 'polite' });

      const compare = () => {
        setErrorBanner(errorBanner, '');
        clearEl(outBox);
        try {
          const res = computeLineDiff(origIn.value, modIn.value);
          renderStats(outBox, [
            ['Similarity', `${res.matchPct}%`],
            ['Lines Added', `+${res.added}`],
            ['Lines Removed', `-${res.removed}`],
            ['Unchanged', res.unchanged]
          ]);
          const formatted = res.lines.map((l) => `${l.type === 'add' ? '+ ' : (l.type === 'remove' ? '- ' : '  ')}${l.text}`).join('\n');
          outBox.appendChild(el('pre', { class: 'code-output', textContent: formatted }));
        } catch (err) {
          setErrorBanner(errorBanner, err.message);
        }
      };

      root.appendChild(el('div', { class: 'tool-panel' }, [
        el('div', { class: 'tool-form-grid' }, [
          el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Original Text (A)' }), origIn]),
          el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Modified Text (B)' }), modIn])
        ]),
        errorBanner,
        el('div', { class: 'tool-action-bar' }, [
          el('button', { type: 'button', class: 'btn btn-primary', onClick: compare }, 'Compare Diff')
        ]),
        outBox
      ]));
      compare();
    }
  },

  'serp-meta-og-previewer': {
    run({ root }) {
      const titleIn = el('input', { type: 'text', class: 'input', value: 'EverydayKit — 570 Free Offline Browser Utilities' });
      const descIn = el('textarea', { class: 'textarea', value: '' });
      descIn.value = 'Create GST invoices, edit PDFs, compress images, format JSON, and convert files 100% locally in your browser with zero login.';
      const urlIn = el('input', { type: 'url', class: 'input', value: 'https://everydaykit.com/pages/all-tools.html' });
      const siteIn = el('input', { type: 'text', class: 'input', value: 'EverydayKit' });
      const outBox = el('div', { class: 'tool-result-box', 'aria-live': 'polite' });

      const update = () => {
        clearEl(outBox);
        const res = evaluateSerpMeta({ title: titleIn.value, description: descIn.value, url: urlIn.value, siteName: siteIn.value });
        renderStats(outBox, [
          ['Title Length', `${res.titleLength} chars (~${res.titlePx}px)`],
          ['Title Rating', res.titleStatus],
          ['Description Length', `${res.descLength} chars (~${res.descPx}px)`],
          ['Description Rating', res.descStatus]
        ]);
        outBox.appendChild(
          el('div', { class: 'serp-preview-card' }, [
            el('div', { class: 'serp-preview-url', textContent: urlIn.value || 'https://example.com' }),
            el('div', { class: 'serp-preview-title', textContent: titleIn.value || 'Page Title Preview' }),
            el('div', { class: 'serp-preview-desc', textContent: descIn.value || 'Meta description snippet appears here.' })
          ])
        );
        outBox.appendChild(el('pre', { class: 'code-output', textContent: res.metaHtml }));
      };

      [titleIn, descIn, urlIn, siteIn].forEach((c) => c.addEventListener('input', update));
      root.appendChild(el('div', { class: 'tool-panel' }, [
        el('div', { class: 'tool-form-grid' }, [
          el('div', { class: 'form-group col-span-full' }, [el('label', { class: 'form-label', textContent: 'SEO Page Title (50–60 chars recommended)' }), titleIn]),
          el('div', { class: 'form-group col-span-full' }, [el('label', { class: 'form-label', textContent: 'Meta Description (120–160 chars recommended)' }), descIn]),
          el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Canonical URL' }), urlIn]),
          el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Site Name (og:site_name)' }), siteIn])
        ]),
        el('div', { class: 'tool-action-bar' }, [
          el('button', { type: 'button', class: 'btn btn-primary', onClick: update }, 'Refresh Preview'),
          el('button', {
            type: 'button',
            class: 'btn btn-secondary',
            onClick: () => copyText(evaluateSerpMeta({ title: titleIn.value, description: descIn.value, url: urlIn.value, siteName: siteIn.value }).metaHtml, 'Meta tags copied')
          }, [icon('Copy', { size: 15 }), 'Copy Meta HTML'])
        ]),
        outBox
      ]));
      update();
    }
  },

  'ab-test-significance-calculator': {
    run({ root }) {
      const errorBanner = createErrorBanner();
      const visA = el('input', { type: 'number', class: 'input', value: '5000' });
      const convA = el('input', { type: 'number', class: 'input', value: '210' });
      const visB = el('input', { type: 'number', class: 'input', value: '5000' });
      const convB = el('input', { type: 'number', class: 'input', value: '268' });
      const outBox = el('div', { class: 'tool-result-box', 'aria-live': 'polite' });

      const calc = () => {
        setErrorBanner(errorBanner, '');
        clearEl(outBox);
        try {
          const r = calculateAbTestSignificance({ visitorsA: visA.value, conversionsA: convA.value, visitorsB: visB.value, conversionsB: convB.value });
          renderStats(outBox, [
            ['Verdict', r.verdict],
            ['Confidence', `${r.confidencePct}%`],
            ['Relative Lift', `${r.relativeLiftPct >= 0 ? '+' : ''}${r.relativeLiftPct}%`],
            ['Control CR (A)', `${r.rateAPct}%`],
            ['Variant CR (B)', `${r.rateBPct}%`],
            ['z-Score / p-Value', `${r.zScore} / ${r.pValue}`]
          ]);
        } catch (err) {
          setErrorBanner(errorBanner, err.message);
        }
      };

      root.appendChild(el('div', { class: 'tool-panel' }, [
        el('div', { class: 'tool-form-grid' }, [
          el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Control A — Visitors' }), visA]),
          el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Control A — Conversions' }), convA]),
          el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Variant B — Visitors' }), visB]),
          el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Variant B — Conversions' }), convB])
        ]),
        errorBanner,
        el('div', { class: 'tool-action-bar' }, [
          el('button', { type: 'button', class: 'btn btn-primary', onClick: calc }, 'Calculate Significance')
        ]),
        outBox
      ]));
      calc();
    }
  },

  'wcag-color-contrast-checker': {
    run({ root }) {
      const errorBanner = createErrorBanner();
      const fgIn = el('input', { type: 'text', class: 'input input-mono', value: '#FFFFFF' });
      const bgIn = el('input', { type: 'text', class: 'input input-mono', value: '#4338CA' });
      const canvas = el('canvas', { class: 'media-preview-canvas', width: 520, height: 112 });
      const outBox = el('div', { class: 'tool-result-box', 'aria-live': 'polite' });

      const check = () => {
        setErrorBanner(errorBanner, '');
        clearEl(outBox);
        try {
          const res = calculateWcagContrast(fgIn.value, bgIn.value);
          renderStats(outBox, [
            ['Contrast Ratio', `${res.ratio}:1`],
            ['AA Normal (>=4.5)', res.aaNormal ? 'PASS' : 'FAIL'],
            ['AAA Normal (>=7.0)', res.aaaNormal ? 'PASS' : 'FAIL'],
            ['AA Large (>=3.0)', res.aaLarge ? 'PASS' : 'FAIL']
          ]);
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.fillStyle = bgIn.value;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = fgIn.value;
            ctx.font = 'bold 24px Inter, system-ui, sans-serif';
            ctx.fillText(`Readable UI Heading (${res.ratio}:1)`, 20, 44);
            ctx.font = '15px Inter, system-ui, sans-serif';
            ctx.fillText('WCAG 2.2 AA & AAA body copy sample rendered safely on Canvas.', 20, 80);
          }
          outBox.appendChild(canvas);
        } catch (err) {
          setErrorBanner(errorBanner, err.message);
        }
      };

      root.appendChild(el('div', { class: 'tool-panel' }, [
        el('div', { class: 'tool-form-grid' }, [
          el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Foreground Text HEX' }), fgIn]),
          el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Background Fill HEX' }), bgIn])
        ]),
        errorBanner,
        el('div', { class: 'tool-action-bar' }, [
          el('button', { type: 'button', class: 'btn btn-primary', onClick: check }, 'Check WCAG Contrast'),
          el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => { const t = fgIn.value; fgIn.value = bgIn.value; bgIn.value = t; check(); } }, 'Swap Colors')
        ]),
        outBox
      ]));
      check();
    }
  },

  'compound-stepup-wealth-planner': {
    run({ root }) {
      const errorBanner = createErrorBanner();
      const lumpIn = el('input', { type: 'number', class: 'input', value: '100000' });
      const sipIn = el('input', { type: 'number', class: 'input', value: '15000' });
      const rateIn = el('input', { type: 'number', step: '0.1', class: 'input', value: '12' });
      const yearsIn = el('input', { type: 'number', class: 'input', value: '15' });
      const stepIn = el('input', { type: 'number', class: 'input', value: '10' });
      const infIn = el('input', { type: 'number', step: '0.1', class: 'input', value: '5.5' });
      const outBox = el('div', { class: 'tool-result-box', 'aria-live': 'polite' });

      const project = () => {
        setErrorBanner(errorBanner, '');
        clearEl(outBox);
        const res = calculateCompoundStepUpWealth({
          lumpSum: lumpIn.value,
          monthlySip: sipIn.value,
          annualRatePct: rateIn.value,
          years: yearsIn.value,
          stepUpPct: stepIn.value,
          inflationPct: infIn.value
        });
        renderStats(outBox, [
          ['Projected Corpus', res.projectedValue.toLocaleString()],
          ['Total Invested', res.totalInvested.toLocaleString()],
          ['Wealth Gained', res.wealthGained.toLocaleString()],
          ['Inflation-Adjusted Value', res.inflationAdjustedValue.toLocaleString()]
        ]);
        const rowsText = res.schedule.map((r) => `Year ${String(r.year).padStart(2, '0')} | Monthly SIP: ${r.monthlySip.toLocaleString()} | Invested: ${r.invested.toLocaleString()} | Corpus: ${r.projectedValue.toLocaleString()} | Real Today Value: ${r.realPurchasingPower.toLocaleString()}`).join('\n');
        outBox.appendChild(el('pre', { class: 'code-output', textContent: rowsText }));
      };

      root.appendChild(el('div', { class: 'tool-panel' }, [
        el('div', { class: 'tool-form-grid' }, [
          el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Initial Lump Sum' }), lumpIn]),
          el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Starting Monthly SIP' }), sipIn]),
          el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Expected Annual Return (%)' }), rateIn]),
          el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Horizon (Years)' }), yearsIn]),
          el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Annual SIP Step-Up (%)' }), stepIn]),
          el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Expected Inflation (%)' }), infIn])
        ]),
        errorBanner,
        el('div', { class: 'tool-action-bar' }, [
          el('button', { type: 'button', class: 'btn btn-primary', onClick: project }, 'Project Wealth')
        ]),
        outBox
      ]));
      project();
    }
  },

  'daily-focus-time-blocker': {
    run({ root }) {
      const STORE_KEY = 'everydaykit_daily_time_blocks';
      const defaultBlocks = [
        { id: 'b1', time: '09:00 – 10:30', title: 'Deep Work: Core Project Milestone', mins: 90, done: false },
        { id: 'b2', time: '11:00 – 12:00', title: 'Client Reviews & Documentation', mins: 60, done: false }
      ];
      let blocks = safeStorage.getJSON(STORE_KEY, defaultBlocks);
      if (!Array.isArray(blocks)) blocks = defaultBlocks;

      const timeIn = el('input', { type: 'text', class: 'input', placeholder: '14:00 – 15:00' });
      const titleIn = el('input', { type: 'text', class: 'input', placeholder: 'Focused task description' });
      const minsIn = el('input', { type: 'number', class: 'input', value: '60' });
      const listHost = el('div', { class: 'tool-result-box', 'aria-live': 'polite' });

      const saveAndRender = () => {
        safeStorage.setJSON(STORE_KEY, blocks);
        clearEl(listHost);
        const totalMins = blocks.reduce((acc, b) => acc + (Number(b.mins) || 0), 0);
        const doneMins = blocks.filter((b) => b.done).reduce((acc, b) => acc + (Number(b.mins) || 0), 0);
        renderStats(listHost, [
          ['Time Blocks', blocks.length],
          ['Planned Focus', `${(totalMins / 60).toFixed(1)} hrs`],
          ['Completed Focus', `${(doneMins / 60).toFixed(1)} hrs`]
        ]);
        const wrap = el('div', { class: 'item-list' });
        blocks.forEach((b, idx) => {
          const chk = el('input', { type: 'checkbox', checked: Boolean(b.done) });
          chk.addEventListener('change', () => { blocks[idx].done = chk.checked; saveAndRender(); });
          wrap.appendChild(el('div', { class: 'file-chip-row' }, [
            el('label', { class: 'checkbox-row' }, [chk, el('span', { textContent: `${b.time} — ${b.title} (${b.mins}m)` })]),
            el('button', { type: 'button', class: 'btn btn-ghost btn-sm', onClick: () => { blocks.splice(idx, 1); saveAndRender(); } }, 'Remove')
          ]));
        });
        listHost.appendChild(wrap);
      };

      root.appendChild(el('div', { class: 'tool-panel' }, [
        el('div', { class: 'tool-form-grid' }, [
          el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Time Window' }), timeIn]),
          el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Focus Block Task' }), titleIn]),
          el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Duration (Minutes)' }), minsIn])
        ]),
        el('div', { class: 'tool-action-bar' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-primary',
            onClick: () => {
              const title = titleIn.value.trim();
              if (!title) { showToast('Enter a focus task title'); return; }
              blocks.push({ id: `blk-${Date.now()}`, time: timeIn.value.trim() || 'Anytime', title, mins: Math.max(5, Number(minsIn.value) || 45), done: false });
              timeIn.value = '';
              titleIn.value = '';
              saveAndRender();
            }
          }, [icon('Plus', { size: 15 }), 'Add Block'])
        ]),
        listHost
      ]));
      saveAndRender();
    }
  },

  'curl-to-fetch-converter': {
    run({ root }) {
      const errorBanner = createErrorBanner();
      const curlIn = el('textarea', { class: 'textarea textarea-mono' });
      curlIn.value = 'curl -X POST https://api.example.com/v1/orders -H "Content-Type: application/json" -H "Authorization: Bearer TOKEN" -d \'{"sku":"KIT-01","qty":2}\'';
      const fetchOut = el('textarea', { class: 'textarea textarea-mono', readonly: true });
      const pyOut = el('textarea', { class: 'textarea textarea-mono', readonly: true });

      const convert = () => {
        setErrorBanner(errorBanner, '');
        try {
          const res = convertCurlToCode(curlIn.value);
          fetchOut.value = res.fetchCode;
          pyOut.value = res.pythonCode;
        } catch (err) {
          setErrorBanner(errorBanner, err.message);
          fetchOut.value = '';
          pyOut.value = '';
        }
      };

      root.appendChild(el('div', { class: 'tool-panel' }, [
        el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'cURL Command' }), curlIn]),
        errorBanner,
        el('div', { class: 'tool-action-bar' }, [
          el('button', { type: 'button', class: 'btn btn-primary', onClick: convert }, 'Convert cURL'),
          el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => copyText(fetchOut.value, 'JS fetch copied') }, [icon('Copy', { size: 15 }), 'Copy JS Fetch']),
          el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => copyText(pyOut.value, 'Python snippet copied') }, [icon('Copy', { size: 15 }), 'Copy Python'])
        ]),
        el('div', { class: 'tool-form-grid' }, [
          el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'JavaScript fetch()' }), fetchOut]),
          el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Python requests' }), pyOut])
        ])
      ]));
      convert();
    }
  },

  'sql-seed-data-generator': {
    run({ root }) {
      const errorBanner = createErrorBanner();
      const tblIn = el('input', { type: 'text', class: 'input', value: 'customers' });
      const rowsIn = el('input', { type: 'number', min: '1', max: '50', class: 'input', value: '6' });
      const colsIn = el('textarea', { class: 'textarea textarea-mono' });
      colsIn.value = 'id:uuid\nfull_name:name\nemail:email\ncity:city\nstatus:status\nscore:int\njoined_on:date';
      const sqlOut = el('textarea', { class: 'textarea textarea-mono', readonly: true });

      const generate = () => {
        setErrorBanner(errorBanner, '');
        try {
          const res = generateSqlSeedData({ tableName: tblIn.value, columnsText: colsIn.value, rowCount: rowsIn.value });
          sqlOut.value = `${res.sql}\n\n/* JSON Preview (${res.rowCount} rows) */\n${JSON.stringify(res.jsonRows, null, 2)}`;
        } catch (err) {
          setErrorBanner(errorBanner, err.message);
          sqlOut.value = '';
        }
      };

      root.appendChild(el('div', { class: 'tool-panel' }, [
        el('div', { class: 'tool-form-grid' }, [
          el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Table Name' }), tblIn]),
          el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Row Count (1–50)' }), rowsIn])
        ]),
        el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Columns (name:type — uuid, name, email, city, status, int, bool, date, text)' }), colsIn]),
        errorBanner,
        el('div', { class: 'tool-action-bar' }, [
          el('button', { type: 'button', class: 'btn btn-primary', onClick: generate }, 'Generate SQL + JSON'),
          el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => copyText(sqlOut.value, 'SQL seed copied') }, [icon('Copy', { size: 15 }), 'Copy']),
          el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => sqlOut.value && downloadText(`${tblIn.value || 'seed'}.sql`, sqlOut.value) }, [icon('Download', { size: 15 }), 'Download .sql'])
        ]),
        el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Generated INSERT & JSON Seed Output' }), sqlOut])
      ]));
      generate();
    }
  },

  'css-clamp-fluid-typography': {
    run({ root }) {
      const errorBanner = createErrorBanner();
      const minPxIn = el('input', { type: 'number', class: 'input', value: '18' });
      const maxPxIn = el('input', { type: 'number', class: 'input', value: '44' });
      const minVwIn = el('input', { type: 'number', class: 'input', value: '360' });
      const maxVwIn = el('input', { type: 'number', class: 'input', value: '1280' });
      const cssOut = el('pre', { class: 'code-output' });
      const statsHost = el('div', { class: 'tool-result-box', 'aria-live': 'polite' });

      const calc = () => {
        setErrorBanner(errorBanner, '');
        clearEl(statsHost);
        try {
          const res = computeCssFluidClamp({
            minPx: minPxIn.value,
            maxPx: maxPxIn.value,
            minVw: minVwIn.value,
            maxVw: maxVwIn.value
          });
          cssOut.textContent = `font-size: ${res.clampCss};`;
          renderStats(statsHost, res.previewSamples.map((s) => [`${s.vw}px viewport`, `${s.px}px`]));
        } catch (err) {
          setErrorBanner(errorBanner, err.message);
          cssOut.textContent = '';
        }
      };

      root.appendChild(el('div', { class: 'tool-panel' }, [
        el('div', { class: 'tool-form-grid' }, [
          el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Min Font / Space (px)' }), minPxIn]),
          el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Max Font / Space (px)' }), maxPxIn]),
          el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Min Viewport (px)' }), minVwIn]),
          el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Max Viewport (px)' }), maxVwIn])
        ]),
        errorBanner,
        el('div', { class: 'tool-action-bar' }, [
          el('button', { type: 'button', class: 'btn btn-primary', onClick: calc }, 'Calculate clamp()'),
          el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => copyText(cssOut.textContent, 'CSS clamp copied') }, [icon('Copy', { size: 15 }), 'Copy CSS'])
        ]),
        cssOut,
        statsHost
      ]));
      calc();
    }
  },

  'color-blindness-palette-checker': {
    run({ root }) {
      const errorBanner = createErrorBanner();
      const paletteIn = el('input', { type: 'text', class: 'input input-mono', value: '#4F46E5, #10B981, #EF4444, #F59E0B' });
      const canvas = el('canvas', { class: 'media-preview-canvas' });
      const outJson = el('pre', { class: 'code-output' });

      const runCheck = () => {
        setErrorBanner(errorBanner, '');
        try {
          const rows = simulateColorBlindnessPalette(paletteIn.value);
          outJson.textContent = JSON.stringify(rows, null, 2);

          const colW = 140;
          const rowH = 54;
          const headerH = 32;
          canvas.width = colW * 5;
          canvas.height = headerH + rows.length * rowH;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          const headers = ['Original', 'Deuteranopia', 'Protanopia', 'Tritanopia', 'Achromatopsia'];
          ctx.fillStyle = '#F8FAFC';
          ctx.font = 'bold 12px sans-serif';
          headers.forEach((h, idx) => ctx.fillText(h, idx * colW + 10, 21));

          const keys = ['hex', 'deuteranopia', 'protanopia', 'tritanopia', 'achromatopsia'];
          rows.forEach((r, rIdx) => {
            const y = headerH + rIdx * rowH;
            keys.forEach((k, cIdx) => {
              const hex = r[k];
              ctx.fillStyle = hex;
              ctx.fillRect(cIdx * colW + 4, y + 4, colW - 8, rowH - 8);
              const n = parseInt(hex.slice(1), 16);
              const lum = 0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
              ctx.fillStyle = lum > 145 ? '#0F172A' : '#FFFFFF';
              ctx.font = 'bold 12px monospace';
              ctx.fillText(hex, cIdx * colW + 12, y + 32);
            });
          });
        } catch (err) {
          setErrorBanner(errorBanner, err.message);
          outJson.textContent = '';
        }
      };

      root.appendChild(el('div', { class: 'tool-panel' }, [
        el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Comma-Separated Brand Hex Colors (up to 8)' }), paletteIn]),
        errorBanner,
        el('div', { class: 'tool-action-bar' }, [
          el('button', { type: 'button', class: 'btn btn-primary', onClick: runCheck }, 'Simulate Color Vision'),
          el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => copyText(outJson.textContent, 'Simulation table copied') }, [icon('Copy', { size: 15 }), 'Copy HEX Table'])
        ]),
        el('div', { class: 'media-preview-frame' }, [canvas]),
        outJson
      ]));
      runCheck();
    }
  },

  'mermaid-flowchart-builder': {
    run({ root }) {
      const errorBanner = createErrorBanner();
      const dirSel = el('select', { class: 'select' }, [
        el('option', { value: 'TD', selected: true, textContent: 'Top-to-Bottom (TD)' }),
        el('option', { value: 'LR', textContent: 'Left-to-Right (LR)' }),
        el('option', { value: 'BT', textContent: 'Bottom-to-Top (BT)' }),
        el('option', { value: 'RL', textContent: 'Right-to-Left (RL)' })
      ]);
      const edgesIn = el('textarea', { class: 'textarea textarea-mono' });
      edgesIn.value = 'Visitor Arrives -> Browse 40 Sectors\nBrowse 40 Sectors -> |Select| Open Tool\nOpen Tool -> Run Offline in Browser\nRun Offline in Browser -> |Save| Export Result';
      const outBox = el('textarea', { class: 'textarea textarea-mono', readonly: true });
      const statsHost = el('div', { class: 'tool-result-box', 'aria-live': 'polite' });

      const build = () => {
        setErrorBanner(errorBanner, '');
        clearEl(statsHost);
        try {
          const res = buildMermaidFlowchart({ direction: dirSel.value, edgesText: edgesIn.value });
          outBox.value = res.mermaid;
          renderStats(statsHost, [['Direction', res.direction], ['Nodes', res.nodeCount], ['Edges', res.edgeCount]]);
        } catch (err) {
          setErrorBanner(errorBanner, err.message);
          outBox.value = '';
        }
      };

      root.appendChild(el('div', { class: 'tool-panel' }, [
        el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Flowchart Direction' }), dirSel]),
        el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Connections (Source -> Target OR Source -> |Label| Target)' }), edgesIn]),
        errorBanner,
        el('div', { class: 'tool-action-bar' }, [
          el('button', { type: 'button', class: 'btn btn-primary', onClick: build }, 'Build Mermaid'),
          el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => copyText(outBox.value, 'Mermaid diagram copied') }, [icon('Copy', { size: 15 }), 'Copy Syntax']),
          el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => outBox.value && downloadText('flowchart.mmd', outBox.value) }, [icon('Download', { size: 15 }), 'Download .mmd'])
        ]),
        statsHost,
        el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Mermaid Diagram Syntax' }), outBox])
      ]));
      build();
    }
  },

  'readability-flesch-grade-analyzer': {
    run({ root }) {
      const errorBanner = createErrorBanner();
      const textIn = el('textarea', { class: 'textarea' });
      textIn.value = 'Clear writing respects your reader. Short, direct sentences make complex technical concepts easy to grasp on any screen. When you trim filler words, every user action stays obvious and fast.';
      const statsHost = el('div', { class: 'tool-result-box', 'aria-live': 'polite' });

      const analyze = () => {
        setErrorBanner(errorBanner, '');
        clearEl(statsHost);
        try {
          const r = analyzeReadabilityScores(textIn.value);
          renderStats(statsHost, [
            ['Flesch Reading Ease', `${r.fleschReadingEase} / 100`],
            ['Grade Level (FK)', `Grade ${r.fkGradeLevel}`],
            ['Clarity Band', r.readingLevelBand],
            ['Avg Words/Sentence', r.avgSentenceLen],
            ['Words / Syllables', `${r.words} / ${r.syllables}`],
            ['Dense Sentences (22+w)', r.longSentenceCount]
          ]);
        } catch (err) {
          setErrorBanner(errorBanner, err.message);
        }
      };

      textIn.addEventListener('input', analyze);
      root.appendChild(el('div', { class: 'tool-panel' }, [
        el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Article, Email, or Documentation Draft' }), textIn]),
        errorBanner,
        el('div', { class: 'tool-action-bar' }, [
          el('button', { type: 'button', class: 'btn btn-primary', onClick: analyze }, 'Analyze Readability'),
          el('button', { type: 'button', class: 'btn btn-ghost', onClick: () => { textIn.value = ''; clearEl(statsHost); } }, 'Clear')
        ]),
        statsHost
      ]));
      analyze();
    }
  },

  'json-schema-draft-generator': {
    run({ root }) {
      const errorBanner = createErrorBanner();
      const titleIn = el('input', { type: 'text', class: 'input', value: 'InvoiceRecord' });
      const jsonIn = el('textarea', { class: 'textarea textarea-mono' });
      jsonIn.value = '{"invoiceNo":"INV-2026-01","email":"billing@acme.example","website":"https://acme.example","paid":true,"total":149.5,"items":[{"sku":"A1","qty":2}]}';
      const schemaOut = el('textarea', { class: 'textarea textarea-mono', readonly: true });

      const gen = () => {
        setErrorBanner(errorBanner, '');
        try {
          schemaOut.value = generateJsonSchemaDraft(jsonIn.value, titleIn.value);
        } catch (err) {
          setErrorBanner(errorBanner, err.message);
          schemaOut.value = '';
        }
      };

      root.appendChild(el('div', { class: 'tool-panel' }, [
        el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Schema Title' }), titleIn]),
        el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Sample JSON Object' }), jsonIn]),
        errorBanner,
        el('div', { class: 'tool-action-bar' }, [
          el('button', { type: 'button', class: 'btn btn-primary', onClick: gen }, 'Generate JSON Schema'),
          el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => copyText(schemaOut.value, 'JSON Schema copied') }, [icon('Copy', { size: 15 }), 'Copy']),
          el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => schemaOut.value && downloadText('schema.json', schemaOut.value) }, [icon('Download', { size: 15 }), 'Download'])
        ]),
        el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'JSON Schema Draft 2020-12' }), schemaOut])
      ]));
      gen();
    }
  },

  'openapi-endpoint-spec-builder': {
    run({ root }) {
      const errorBanner = createErrorBanner();
      const pathIn = el('input', { type: 'text', class: 'input input-mono', value: '/v1/invoices' });
      const methodSel = el('select', { class: 'select' }, ['POST', 'GET', 'PUT', 'PATCH', 'DELETE'].map((m) => el('option', { value: m, textContent: m })));
      const tagIn = el('input', { type: 'text', class: 'input', value: 'Billing' });
      const sumIn = el('input', { type: 'text', class: 'input', value: 'Create and validate invoice draft' });
      const qpIn = el('textarea', { class: 'textarea textarea-mono' });
      qpIn.value = 'currency:string:ISO-4217 currency code';
      const bodyIn = el('textarea', { class: 'textarea textarea-mono' });
      bodyIn.value = '{"customerName":"Apex Studio","total":2500,"paid":false}';
      const yamlOut = el('textarea', { class: 'textarea textarea-mono', readonly: true });

      const gen = () => {
        setErrorBanner(errorBanner, '');
        try {
          yamlOut.value = buildOpenApiEndpointYaml({
            path: pathIn.value,
            method: methodSel.value,
            summary: sumIn.value,
            tag: tagIn.value,
            queryParamsText: qpIn.value,
            sampleBodyJson: bodyIn.value
          });
        } catch (err) {
          setErrorBanner(errorBanner, err.message);
          yamlOut.value = '';
        }
      };

      root.appendChild(el('div', { class: 'tool-panel' }, [
        el('div', { class: 'tool-form-grid' }, [
          el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Endpoint Path' }), pathIn]),
          el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'HTTP Method' }), methodSel]),
          el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'OpenAPI Tag' }), tagIn]),
          el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Summary' }), sumIn])
        ]),
        el('div', { class: 'tool-form-grid' }, [
          el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Query Params (name:type:description)' }), qpIn]),
          el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Sample Request JSON Body' }), bodyIn])
        ]),
        errorBanner,
        el('div', { class: 'tool-action-bar' }, [
          el('button', { type: 'button', class: 'btn btn-primary', onClick: gen }, 'Build OpenAPI YAML'),
          el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => copyText(yamlOut.value, 'OpenAPI YAML copied') }, [icon('Copy', { size: 15 }), 'Copy YAML']),
          el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => yamlOut.value && downloadText('openapi-endpoint.yaml', yamlOut.value) }, [icon('Download', { size: 15 }), 'Download .yaml'])
        ]),
        el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'OpenAPI 3.1 YAML Specification' }), yamlOut])
      ]));
      gen();
    }
  }
};

export function mountEnhancedTool(toolId) {
  const spec = ENHANCED_SPECS[toolId];
  if (!spec) return;
  const tool = mountToolShell(toolId, {
    steps: [
      'Adjust inputs, JSON/config payloads, or target parameters below.',
      'Inspect live metrics and visual output rendered 100% locally.',
      'Copy or download the verified result cleanly.'
    ],
    disclaimer: 'All parsing, cryptography decoding, SEO scoring, and financial modeling execute 100% client-side with zero external requests.'
  });
  const root = document.getElementById('tool-workspace');
  if (!root || !tool) return;
  clearEl(root);
  spec.run({ root, tool });
}
