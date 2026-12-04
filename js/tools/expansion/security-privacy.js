import * as logic from '../../logic/expansion/security-privacy.js';
import { mountExpansionTool } from '../expansion-runner.js';

const SPECS = {
  'sha256-hash-generator': {
    actionLabel: 'Compute Hash',
    fields: [
      { name: 'text', label: 'Input Text', type: 'textarea', defaultValue: 'EverydayKit 2.0', mono: true, fullWidth: true },
      { name: 'algorithm', label: 'Hash Algorithm', type: 'select', defaultValue: 'SHA-256', options: ['SHA-256', 'SHA-384', 'SHA-512'] }
    ],
    run: async (v) => {
      const r = await logic.generateCryptoHash(v);
      return { stats: [{ label: 'Algorithm', value: r.algorithm }], outputText: r.hex };
    }
  },
  'passphrase-diceware-generator': {
    actionLabel: 'Generate Passphrase',
    fields: [
      { name: 'wordCount', label: 'Words (3–12)', defaultValue: 5, min: 3, max: 12 },
      { name: 'separator', label: 'Separator', type: 'text', defaultValue: '-' },
      { name: 'capitalize', label: 'Capitalize Words', type: 'checkbox', defaultValue: false }
    ],
    run: (v) => {
      const r = logic.generateDicewarePassphrase(v);
      return { stats: [{ label: 'Estimated Entropy', value: `${r.entropyBits} bits` }], outputText: r.passphrase };
    }
  },
  'password-crack-time-estimator': {
    actionLabel: 'Estimate Strength',
    fields: [{ name: 'password', label: 'Sample Pattern (never transmitted or saved)', type: 'text', defaultValue: 'Tr0ub4dor&3!Ex', mono: true, fullWidth: true }],
    run: (v) => {
      const r = logic.estimatePasswordCrackTime(v);
      return { stats: [{ label: 'Length', value: r.length }, { label: 'Character Pool', value: r.poolSize }, { label: 'Entropy', value: `${r.entropyBits} bits` }, { label: 'Offline Cluster Est.', value: r.offlineCrackEstimate }] };
    }
  },
  'url-tracking-param-stripper': {
    actionLabel: 'Clean URL',
    fields: [{ name: 'url', label: 'URL with Tracking Params', type: 'textarea', defaultValue: 'https://everydaykit.example/tools?utm_source=newsletter&utm_medium=email&fbclid=12345&q=calculator', mono: true, fullWidth: true }],
    run: (v) => {
      const r = logic.stripUrlTrackingParams(v);
      return { stats: [{ label: 'Trackers Removed', value: r.removedCount }], outputText: r.cleanUrl };
    }
  },
  'jwt-payload-inspector': {
    actionLabel: 'Decode JWT Locally',
    fields: [{ name: 'token', label: 'JWT Token (Decoded locally only)', type: 'textarea', defaultValue: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkV2ZXJ5ZGF5S2l0IiwiaWF0IjoxNzAwMDAwMDAwfQ.signature', mono: true, fullWidth: true }],
    run: (v) => {
      const r = logic.inspectJwtLocally(v);
      return {
        stats: [{ label: 'Expiration (exp)', value: r.expIso }],
        outputText: `HEADER:\n${JSON.stringify(r.header, null, 2)}\n\nPAYLOAD:\n${JSON.stringify(r.payload, null, 2)}`,
        note: 'Inspects token claims locally without verifying cryptographic signature.'
      };
    }
  },
  'sri-hash-generator': {
    actionLabel: 'Generate SRI Hash',
    fields: [
      { name: 'content', label: 'Script or Stylesheet Source Text', type: 'textarea', defaultValue: 'console.log("EverydayKit");', mono: true, fullWidth: true },
      { name: 'algorithm', label: 'Digest', type: 'select', defaultValue: 'SHA-384', options: ['SHA-256', 'SHA-384', 'SHA-512'] }
    ],
    run: async (v) => {
      const r = await logic.generateSriHash(v);
      return { outputText: r.integrity };
    }
  },
  'hmac-signature-generator': {
    actionLabel: 'Compute HMAC-SHA256',
    fields: [
      { name: 'message', label: 'Message Payload', type: 'textarea', defaultValue: 'hello=world', mono: true, fullWidth: true },
      { name: 'secretKey', label: 'Secret Key (kept in browser memory only)', type: 'text', defaultValue: 'demo-secret-key', mono: true, fullWidth: true }
    ],
    run: async (v) => {
      const r = await logic.generateHmacSha256(v);
      return { outputText: r.hmacHex };
    }
  },
  'text-pii-redactor': {
    actionLabel: 'Redact PII',
    downloadFilename: 'redacted-log.txt',
    fields: [{ name: 'text', label: 'Log or Text Input', type: 'textarea', defaultValue: 'User john.doe@example.com logged in from 192.168.1.45, phone +1 555-234-5678.', fullWidth: true }],
    run: (v) => {
      const r = logic.redactPiiText(v);
      return { stats: [{ label: 'Matches Redacted', value: r.redactions }], outputText: r.redactedText };
    }
  },
  'csp-header-builder': {
    actionLabel: 'Build CSP Header',
    fields: [
      { name: 'scriptSrc', label: 'script-src', type: 'text', defaultValue: "'self'", mono: true },
      { name: 'styleSrc', label: 'style-src', type: 'text', defaultValue: "'self'", mono: true },
      { name: 'imgSrc', label: 'img-src', type: 'text', defaultValue: "'self' data: blob:", mono: true },
      { name: 'connectSrc', label: 'connect-src', type: 'text', defaultValue: "'self'", mono: true },
      { name: 'frameAncestors', label: 'frame-ancestors', type: 'text', defaultValue: "'none'", mono: true }
    ],
    run: (v) => {
      const r = logic.buildCspHeader(v);
      return { outputText: r.header };
    }
  },
  'two-factor-backup-code-generator': {
    actionLabel: 'Generate Codes',
    downloadFilename: 'backup-codes.txt',
    fields: [
      { name: 'count', label: 'Number of Codes (1–20)', defaultValue: 8, min: 1, max: 20 },
      { name: 'groupLength', label: 'Characters per Group (4–6)', defaultValue: 4, min: 4, max: 6 }
    ],
    run: (v) => {
      const r = logic.generateBackupCodes(v);
      return { stats: [{ label: 'Codes Generated', value: r.codes.length }], outputText: r.codes.join('\n'), note: 'Generated locally via crypto.getRandomValues(); never saved to storage.' };
    }
  }
};

export function initTool(tool) {
  const spec = SPECS[tool.id];
  if (spec) mountExpansionTool(tool.id, spec);
}
