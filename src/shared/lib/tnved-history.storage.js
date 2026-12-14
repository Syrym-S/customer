import { createHistoryStore } from './history-storage';

const STORAGE_KEY_PREFIX = 'customer_tnved_history';
const CODES_BUCKET = 'codes';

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

export function readTnvedHistory() {
   return tnvedHistoryStore.read(CODES_BUCKET);
}

export function pushTnvedHistoryEntry(entry) {
   return tnvedHistoryStore.push(CODES_BUCKET, entry);
}

export function removeTnvedHistoryEntry(entry) {
   return tnvedHistoryStore.remove(CODES_BUCKET, entry);
}

export function clearTnvedHistory() {
   tnvedHistoryStore.clear();
}
