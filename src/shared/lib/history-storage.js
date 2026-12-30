import { getCurrentUserId } from '../helpers/current-user.helpers';
// getCurrentUserId — из current-user.helpers

const GUEST_SCOPE = 'guest';
const DEFAULT_LIMIT = 8;
const DEFAULT_BUCKET = 'default';
export const HISTORY_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const registeredStores = new Set();

/**
 * Возвращает области хранения.
 *
 * @returns {boolean}
 */
function getScope() {
   const userId = getCurrentUserId();

   return userId === null || userId === undefined || userId === ''
      ? GUEST_SCOPE
      : String(userId);
}

/**
 * @template T
 * @param {object} options
 * @param {string} options.keyPrefix
 * @param {string[]} [options.buckets]
 * @param {(entry: unknown) => T|null} options.normalizeEntry
 * @param {(entry: unknown) => string} options.getEntryKey
 * @param {number} [options.limit]
 * @param {number} [options.ttlMs]
 * @returns {object} Хранилище с методами read, push, remove, clear,
 *   getEntryKey и списком buckets.
 */
export function createHistoryStore({
   keyPrefix,
   buckets,
   normalizeEntry,
   getEntryKey,
   limit = DEFAULT_LIMIT,
   ttlMs = HISTORY_TTL_MS,
}) {
   const supportedBuckets = Array.isArray(buckets) && buckets.length > 0
      ? buckets
      : [DEFAULT_BUCKET];

   function getStorageKey() {
      return `${keyPrefix}:${getScope()}`;
   }

   function isSupportedBucket(bucket) {
      return supportedBuckets.includes(bucket);
   }

   function createEmptyState() {
      return supportedBuckets.reduce((state, bucket) => {
         state[bucket] = [];

         return state;
      }, {});
   }

   function createRecord(entry) {
      return {
         entry,
         savedAt: Date.now(),
      };
   }

   function parseRecord(record) {
      if (
         record &&
         typeof record === 'object' &&
         'entry' in record &&
         'savedAt' in record
      ) {
         const savedAt = Number(record.savedAt);

         return {
            entry: record.entry,
            savedAt: Number.isFinite(savedAt) ? savedAt : Date.now(),
         };
      }

      return createRecord(record);
   }

   function isFresh(savedAt) {
      return Date.now() - savedAt <= ttlMs;
   }

   function normalizeRecords(records) {
      if (!Array.isArray(records)) {
         return [];
      }

      const seenKeys = new Set();

      return records
         .map((record) => {
            const { entry, savedAt } = parseRecord(record);

            return {
               entry: normalizeEntry(entry),
               savedAt,
            };
         })
         .filter(({ entry, savedAt }) => {
            if (entry === null || entry === undefined) {
               return false;
            }

            if (!isFresh(savedAt)) {
               return false;
            }

            const entryKey = getEntryKey(entry);

            if (!entryKey || seenKeys.has(entryKey)) {
               return false;
            }

            seenKeys.add(entryKey);

            return true;
         })
         .slice(0, limit);
   }

   function read() {
      try {
         const raw = window.localStorage.getItem(getStorageKey());

         if (!raw) {
            return createEmptyState();
         }

         const parsed = JSON.parse(raw);

         if (!parsed || typeof parsed !== 'object') {
            return createEmptyState();
         }

         return supportedBuckets.reduce((state, bucket) => {
            state[bucket] = normalizeRecords(parsed[bucket]);

            return state;
         }, {});
      } catch {
         return createEmptyState();
      }
   }

   function write(state) {
      try {
         window.localStorage.setItem(getStorageKey(), JSON.stringify(state));
      } catch {
         return;
      }
   }

   function readBucket(bucket = DEFAULT_BUCKET) {
      if (!isSupportedBucket(bucket)) {
         return [];
      }

      return read()[bucket].map((record) => record.entry);
   }

   function push(bucket, entry) {
      if (!isSupportedBucket(bucket)) {
         return [];
      }

      const normalizedEntry = normalizeEntry(entry);

      if (normalizedEntry === null || normalizedEntry === undefined) {
         return readBucket(bucket);
      }

      const entryKey = getEntryKey(normalizedEntry);

      if (!entryKey) {
         return readBucket(bucket);
      }

      const state = read();

      state[bucket] = [
         createRecord(normalizedEntry),
         ...state[bucket].filter(
            (record) => getEntryKey(record.entry) !== entryKey,
         ),
      ].slice(0, limit);

      write(state);

      return readBucket(bucket);
   }

   function remove(bucket, entry) {
      if (!isSupportedBucket(bucket)) {
         return [];
      }

      const normalizedEntry = normalizeEntry(entry);
      const entryKey = normalizedEntry === null || normalizedEntry === undefined
         ? ''
         : getEntryKey(normalizedEntry);

      if (!entryKey) {
         return readBucket(bucket);
      }

      const state = read();

      state[bucket] = state[bucket].filter(
         (record) => getEntryKey(record.entry) !== entryKey,
      );

      write(state);

      return readBucket(bucket);
   }

   function clear() {
      try {
         window.localStorage.removeItem(getStorageKey());
      } catch {
         return;
      }
   }

   const store = {
      read: readBucket,
      push,
      remove,
      clear,
      getEntryKey,
      buckets: supportedBuckets,
   };

   registeredStores.add(store);

   return store;
}

/**
 * @returns {void}
 */
export function clearAllHistoryStores() {
   registeredStores.forEach((store) => {
      store.clear();
   });
}
