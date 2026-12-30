import { createHistoryStore } from './history-storage';
// createHistoryStore — из history-storage

const STORAGE_KEY_PREFIX = 'customer_tnved_history';
const CODES_BUCKET = 'codes';

/**
 * Приводит к единому виду записи.
 *
 * @param {*} entry
 * @returns {object|null}
 */
function normalizeEntry(entry) {
   if (!entry || typeof entry !== 'object') {
      return null;
   }

   const code = String(entry.code ?? '').trim();

   if (!code) {
      return null;
   }

   return {
      code,
      name: String(entry.name ?? '').trim(),
   };
}

/**
 * @param {object|null|undefined} entry
 * @returns {string}
 */
export function getTnvedHistoryEntryKey(entry) {
   const normalizedEntry = normalizeEntry(entry);

   return normalizedEntry ? normalizedEntry.code.toLowerCase() : '';
}

const tnvedHistoryStore = createHistoryStore({
   keyPrefix: STORAGE_KEY_PREFIX,
   buckets: [CODES_BUCKET],
   normalizeEntry,
   getEntryKey: getTnvedHistoryEntryKey,
});

/**
 * @returns {object[]}
 */
export function readTnvedHistory() {
   return tnvedHistoryStore.read(CODES_BUCKET);
}

/**
 * @param {object} entry
 * @returns {object[]}
 */
export function pushTnvedHistoryEntry(entry) {
   return tnvedHistoryStore.push(CODES_BUCKET, entry);
}

/**
 * @param {object} entry
 * @returns {object[]}
 */
export function removeTnvedHistoryEntry(entry) {
   return tnvedHistoryStore.remove(CODES_BUCKET, entry);
}

/**
 * @returns {void}
 */
export function clearTnvedHistory() {
   tnvedHistoryStore.clear();
}
