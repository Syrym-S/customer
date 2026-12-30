import { createHistoryStore } from './history-storage';
// createHistoryStore — из history-storage

const STORAGE_KEY_PREFIX = 'customer_search_history';
const MAX_QUERY_LENGTH = 120;
const MIN_QUERY_LENGTH = 2;

export const searchHistoryBuckets = {
   LEADS_SEARCH: 'leads_search',
   LEADS_NUM: 'leads_num',
   TENDERS_SEARCH: 'tenders_search',
   FORWARDERS_SEARCH: 'forwarders_search',
   TNVED_SEARCH: 'tnved_search',
   MANUFACTURERS_SEARCH: 'manufacturers_search',
   MANUFACTURER_LEADS_SEARCH: 'manufacturer_leads_search',
   MANUFACTURER_LINKS_SEARCH: 'manufacturer_links_search',
   ATTACH_LEADS_SEARCH: 'attach_leads_search',
   LEAD_PICKER: 'lead_picker',
   CARGO_NAME: 'cargo_name',
};

/**
 * Приводит к единому виду запроса.
 *
 * @param {*} entry
 * @returns {string|null}
 */
function normalizeQuery(entry) {
   if (typeof entry !== 'string') {
      return null;
   }

   const normalizedQuery = entry.replace(/\s+/g, ' ').trim();

   if (normalizedQuery.length < MIN_QUERY_LENGTH) {
      return null;
   }

   return normalizedQuery.slice(0, MAX_QUERY_LENGTH);
}

/**
 * Возвращает ключа запроса.
 *
 * @param {*} entry
 * @returns {boolean}
 */
function getQueryKey(entry) {
   return typeof entry === 'string' ? entry.toLowerCase() : '';
}

const searchHistoryStore = createHistoryStore({
   keyPrefix: STORAGE_KEY_PREFIX,
   buckets: Object.values(searchHistoryBuckets),
   normalizeEntry: normalizeQuery,
   getEntryKey: getQueryKey,
});

/**
 * @param {string} bucket
 * @returns {string[]}
 */
export function readSearchHistory(bucket) {
   return searchHistoryStore.read(bucket);
}

/**
 * @param {string} bucket
 * @param {string} query
 * @returns {string[]}
 */
export function pushSearchHistoryEntry(bucket, query) {
   return searchHistoryStore.push(bucket, query);
}

/**
 * @param {string} bucket
 * @param {string[]} queries
 * @returns {void}
 */
export function pushSearchHistoryEntries(bucket, queries) {
   if (!Array.isArray(queries)) {
      return;
   }

   queries.forEach((query) => {
      searchHistoryStore.push(bucket, query);
   });
}

/**
 * @param {string} bucket
 * @param {string} query
 * @returns {string[]}
 */
export function removeSearchHistoryEntry(bucket, query) {
   return searchHistoryStore.remove(bucket, query);
}

/**
 * @returns {void}
 */
export function clearSearchHistory() {
   searchHistoryStore.clear();
}

/**
 * @param {string[]} history
 * @param {string|null|undefined} query
 * @returns {string[]}
 */
export function filterSearchHistory(history, query) {
   const normalizedQuery = String(query ?? '').trim().toLowerCase();

   if (!normalizedQuery) {
      return history;
   }

   return history.filter(
      (entry) =>
         entry.toLowerCase() !== normalizedQuery &&
         entry.toLowerCase().includes(normalizedQuery),
   );
}
