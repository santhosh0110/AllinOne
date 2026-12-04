/**
 * Validation Engine for Dynamic Document Generators (Zero DOM dependencies).
 */

const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidGstin(gstin) {
  const clean = String(gstin || '').trim().toUpperCase();
  if (!clean) return true; // Optional unless marked required
  return GSTIN_REGEX.test(clean);
}

export function extractStateCodeFromGstin(gstin) {
  const clean = String(gstin || '').trim().toUpperCase();
  if (!GSTIN_REGEX.test(clean)) return '';
  return clean.slice(0, 2);
}

export function validateDocumentState(schema, state) {
  const errors = [];

  for (const section of schema.sections || []) {
    if (typeof section.visibleWhen === 'function' && !section.visibleWhen(state)) {
      continue;
    }

    if (section.type === 'repeater') {
      const rows = Array.isArray(state[section.name]) ? state[section.name] : [];
      if (section.minRows && rows.length < section.minRows) {
        errors.push({ field: section.name, message: `${section.title || 'Items'} requires at least ${section.minRows} row(s).` });
      }
      rows.forEach((row, idx) => {
        for (const col of section.columns || []) {
          const val = row[col.name];
          if (col.required && (val === undefined || val === null || String(val).trim() === '')) {
            errors.push({ field: `${section.name}[${idx}].${col.name}`, message: `Row #${idx + 1}: ${col.label} is required.` });
          }
          if (col.type === 'number' && val !== '' && val !== undefined) {
            const num = Number(val);
            if (!Number.isFinite(num)) {
              errors.push({ field: `${section.name}[${idx}].${col.name}`, message: `Row #${idx + 1}: ${col.label} must be a valid number.` });
            } else if (col.min !== undefined && num < col.min) {
              errors.push({ field: `${section.name}[${idx}].${col.name}`, message: `Row #${idx + 1}: ${col.label} must be at least ${col.min}.` });
            } else if (col.max !== undefined && num > col.max) {
              errors.push({ field: `${section.name}[${idx}].${col.name}`, message: `Row #${idx + 1}: ${col.label} cannot exceed ${col.max}.` });
            }
          }
        }
      });
      continue;
    }

    for (const field of section.fields || []) {
      if (typeof field.visibleWhen === 'function' && !field.visibleWhen(state)) {
        continue;
      }
      const val = state[field.name];
      const strVal = val === undefined || val === null ? '' : String(val).trim();

      if (field.required && !strVal) {
        errors.push({ field: field.name, message: `${field.label} is required.` });
        continue;
      }
      if (!strVal) continue;

      if (field.validate === 'gstin' && !GSTIN_REGEX.test(strVal.toUpperCase())) {
        errors.push({ field: field.name, message: `${field.label} must be a valid 15-character GSTIN (e.g. 29ABCDE1234F1Z5).` });
      } else if (field.type === 'email' && !EMAIL_REGEX.test(strVal)) {
        errors.push({ field: field.name, message: `${field.label} must be a valid email address.` });
      } else if (field.type === 'number') {
        const num = Number(val);
        if (!Number.isFinite(num)) {
          errors.push({ field: field.name, message: `${field.label} must be a valid number.` });
        } else if (field.min !== undefined && num < field.min) {
          errors.push({ field: field.name, message: `${field.label} must be at least ${field.min}.` });
        } else if (field.max !== undefined && num > field.max) {
          errors.push({ field: field.name, message: `${field.label} cannot exceed ${field.max}.` });
        }
      }
    }
  }

  // Date ordering check when both issueDate & dueDate exist
  const issue = state.invoiceDate || state.issueDate || state.quotationDate || state.estimateDate || state.poDate;
  const due = state.dueDate || state.validUntil || state.expectedDeliveryDate;
  if (issue && due && String(due) < String(issue)) {
    errors.push({ field: 'dueDate', message: 'Due / Valid-until date cannot be earlier than the issue date.' });
  }

  return { valid: errors.length === 0, errors };
}
