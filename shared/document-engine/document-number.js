import { safeStorage } from '../../js/storage.js';

const COUNTER_KEY = 'everydaykit_doc_counters';

/**
 * Generates sequential date-stamped document numbers (e.g. INV-202612-001).
 */
export function generateDocumentNumber(prefix = 'DOC', storage = safeStorage, date = new Date()) {
  const cleanPrefix = String(prefix || 'DOC').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6) || 'DOC';
  const ym = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}`;
  const counters = storage.getJSON(COUNTER_KEY, {});
  const nextSeq = (Number(counters[cleanPrefix]) || 0) + 1;
  return `${cleanPrefix}-${ym}-${String(nextSeq).padStart(3, '0')}`;
}

export function incrementDocumentCounter(prefix = 'DOC', storage = safeStorage) {
  const cleanPrefix = String(prefix || 'DOC').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6) || 'DOC';
  const counters = storage.getJSON(COUNTER_KEY, {});
  const nextSeq = (Number(counters[cleanPrefix]) || 0) + 1;
  counters[cleanPrefix] = nextSeq;
  storage.setJSON(COUNTER_KEY, counters);
  return nextSeq;
}
