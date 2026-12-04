import * as logic from '../../logic/expansion/digital-technology.js';
import { mountExpansionTool } from '../expansion-runner.js';

const SPECS = {
  'file-download-time-calculator': {
    actionLabel: 'Calculate Time',
    fields: [
      { name: 'fileSizeValue', label: 'File Size', defaultValue: 2.5, min: 0.001 },
      { name: 'fileSizeUnit', label: 'Size Unit', type: 'select', defaultValue: 'GB', options: [{ value: 'MB', label: 'MB' }, { value: 'GB', label: 'GB' }, { value: 'MiB', label: 'MiB' }, { value: 'GiB', label: 'GiB' }] },
      { name: 'speedMbps', label: 'Link Speed (Mbps)', defaultValue: 100, min: 0.1 }
    ],
    run: (v) => {
      const r = logic.calcDownloadTime(v);
      return { stats: [{ label: 'Estimated Duration', value: r.formatted }, { label: 'Total Seconds', value: `${r.seconds}s` }] };
    }
  },
  'data-storage-unit-converter': {
    actionLabel: 'Convert Storage',
    fields: [
      { name: 'value', label: 'Value', defaultValue: 1, min: 0 },
      { name: 'unit', label: 'Input Unit', type: 'select', defaultValue: 'GB', options: ['B', 'KB', 'MB', 'GB', 'TB', 'KiB', 'MiB', 'GiB'] }
    ],
    run: (v) => {
      const r = logic.convertDataStorage(v);
      return { stats: [{ label: 'Bytes', value: r.bytes.toLocaleString() }, { label: 'MB (SI)', value: r.mb }, { label: 'GB (SI)', value: r.gb }, { label: 'GiB (Binary)', value: r.gib }, { label: 'TB (SI)', value: r.tb }] };
    }
  },
  'image-aspect-ratio-calculator': {
    actionLabel: 'Solve Aspect Ratio',
    fields: [
      { name: 'width', label: 'Source Width (px)', defaultValue: 1920, min: 1 },
      { name: 'height', label: 'Source Height (px)', defaultValue: 1080, min: 1 },
      { name: 'targetWidth', label: 'Target Width (px)', defaultValue: 1280, min: 1 }
    ],
    run: (v) => {
      const r = logic.solveAspectRatio(v);
      return { stats: [{ label: 'Aspect Ratio', value: r.aspectRatio }, { label: 'Target Dimensions', value: `${v.targetWidth} × ${r.scaledHeight} px` }] };
    }
  },
  'ppi-screen-density-calculator': {
    actionLabel: 'Calculate PPI',
    fields: [
      { name: 'widthPx', label: 'Horizontal Pixels', defaultValue: 2560, min: 100 },
      { name: 'heightPx', label: 'Vertical Pixels', defaultValue: 1440, min: 100 },
      { name: 'diagonalInches', label: 'Screen Diagonal (inches)', defaultValue: 27, min: 1 }
    ],
    run: (v) => {
      const r = logic.calcDisplayPpi(v);
      return { stats: [{ label: 'Pixel Density', value: `${r.ppi} PPI` }, { label: 'Megapixels', value: `${r.megapixels} MP` }, { label: 'Pixel Pitch', value: `${r.dotPitchMm} mm` }] };
    }
  },
  'color-hex-rgb-hsl-converter': {
    actionLabel: 'Convert & Check Contrast',
    fields: [
      { name: 'hex', label: 'Foreground HEX', type: 'text', defaultValue: '#4F46E5', mono: true },
      { name: 'compareHex', label: 'Background HEX', type: 'text', defaultValue: '#FFFFFF', mono: true }
    ],
    run: (v) => {
      const r = logic.convertColorAndContrast(v);
      return { stats: [{ label: 'HEX', value: r.hex }, { label: 'RGB', value: r.rgb }, { label: 'HSL', value: r.hsl }, { label: 'Contrast Ratio', value: `${r.contrastRatio}:1 (${r.wcagAaNormal})` }] };
    }
  },
  'ipv4-subnet-cidr-calculator': {
    actionLabel: 'Calculate Subnet',
    fields: [
      { name: 'ip', label: 'IPv4 Address', type: 'text', defaultValue: '192.168.1.10', mono: true },
      { name: 'cidr', label: 'CIDR Prefix (0–32)', defaultValue: 24, min: 0, max: 32 }
    ],
    run: (v) => {
      const r = logic.calcIpv4Subnet(v);
      return { stats: [{ label: 'Network Address', value: r.network }, { label: 'Broadcast Address', value: r.broadcast }, { label: 'Subnet Mask', value: r.subnetMask }, { label: 'Usable Hosts', value: r.usableHosts.toLocaleString() }] };
    }
  },
  'unix-chmod-permissions-calculator': {
    actionLabel: 'Calculate chmod',
    fields: [
      { name: 'ownerR', label: 'Owner Read (4)', type: 'checkbox', defaultValue: true },
      { name: 'ownerW', label: 'Owner Write (2)', type: 'checkbox', defaultValue: true },
      { name: 'ownerX', label: 'Owner Execute (1)', type: 'checkbox', defaultValue: true },
      { name: 'groupR', label: 'Group Read (4)', type: 'checkbox', defaultValue: true },
      { name: 'groupW', label: 'Group Write (2)', type: 'checkbox', defaultValue: false },
      { name: 'groupX', label: 'Group Execute (1)', type: 'checkbox', defaultValue: true },
      { name: 'publicR', label: 'Public Read (4)', type: 'checkbox', defaultValue: true },
      { name: 'publicW', label: 'Public Write (2)', type: 'checkbox', defaultValue: false },
      { name: 'publicX', label: 'Public Execute (1)', type: 'checkbox', defaultValue: true }
    ],
    run: (v) => {
      const r = logic.calcChmodPermissions(v);
      return { stats: [{ label: 'Octal', value: r.octal }, { label: 'Symbolic', value: r.symbolic }, { label: 'Command', value: r.command }] };
    }
  },
  'cron-expression-explainer': {
    actionLabel: 'Explain Cron',
    fields: [{ name: 'expression', label: '5-Field Cron Expression', type: 'text', defaultValue: '0 9 * * 1-5', mono: true, fullWidth: true }],
    run: (v) => {
      const r = logic.explainCronExpression(v);
      return { stats: [{ label: 'Minute', value: r.minute }, { label: 'Hour', value: r.hour }, { label: 'Day of Month', value: r.dayOfMonth }, { label: 'Month', value: r.month }, { label: 'Day of Week', value: r.dayOfWeek }], note: r.summary };
    }
  },
  'markdown-to-plain-stripper': {
    actionLabel: 'Strip Markdown',
    downloadFilename: 'plain-text.txt',
    fields: [{ name: 'markdown', label: 'Markdown Input', type: 'textarea', defaultValue: '# EverydayKit\n\nFast **browser** tools at [EverydayKit](https://everydaykit.example).', mono: true, fullWidth: true }],
    run: (v) => {
      const r = logic.stripMarkdownToPlain(v);
      return { outputText: r.plain, note: r.links.length ? `Extracted links: ${r.links.join(' | ')}` : 'No Markdown links found.' };
    }
  },
  'csv-to-json-converter': {
    actionLabel: 'Convert to JSON',
    downloadFilename: 'converted.json',
    fields: [{ name: 'csv', label: 'CSV Input (with Header Row)', type: 'textarea', defaultValue: 'name,category,free\nBMI Calculator,Health,true\nLoan EMI,Finance,true', mono: true, fullWidth: true }],
    run: (v) => {
      const r = logic.convertCsvToJson(v);
      return { stats: [{ label: 'Records Parsed', value: r.count }], outputText: r.json };
    }
  }
};

export function initTool(tool) {
  const spec = SPECS[tool.id];
  if (spec) mountExpansionTool(tool.id, spec);
}
