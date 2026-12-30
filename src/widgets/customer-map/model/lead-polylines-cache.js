const leadPolylinesCache = new Map();
const pendingLeadPolylinesRequests = new Map();

const LEAD_POLYLINES_CACHE_TTL = 60 * 1000;
const MAX_LEAD_POLYLINES_CACHE_SIZE = 200;

/**
 * Вспомогательная функция: cache polylines заказа trim.
 *
 * @returns {void}
 */
function trimLeadPolylinesCache() {
   if (leadPolylinesCache.size <= MAX_LEAD_POLYLINES_CACHE_SIZE) {
      return;
   }

   const oldestKey = leadPolylinesCache.keys().next().value;

   if (oldestKey) {
      leadPolylinesCache.delete(oldestKey);
   }
}

/**
 * Возвращает ключа cache.
 *
 * @param {string|number} leadId
 * @returns {string}
 */
function getCacheKey(leadId) {
   return String(leadId || '');
}

/**
 * @param {string|number} leadId
 * @returns {object|null}
 */
export function getCachedLeadPolylineEntry(leadId) {
   const cacheKey = getCacheKey(leadId);

   if (!cacheKey) {
      return null;
   }

   const cachedEntry = leadPolylinesCache.get(cacheKey);

   if (!cachedEntry) {
      return null;
   }

   const isExpired =
      Date.now() - cachedEntry.cachedAt > LEAD_POLYLINES_CACHE_TTL;

   if (isExpired) {
      leadPolylinesCache.delete(cacheKey);

      return null;
   }

   leadPolylinesCache.delete(cacheKey);
   leadPolylinesCache.set(cacheKey, cachedEntry);

   return cachedEntry;
}

/**
 * @param {string|number} leadId
 * @param {object|null|undefined} entry
 * @returns {void}
 */
export function setCachedLeadPolylineEntry(leadId, entry) {
   const cacheKey = getCacheKey(leadId);

   if (!cacheKey || !entry) {
      return;
   }

   leadPolylinesCache.set(cacheKey, {
      ...entry,
      cachedAt: Date.now(),
   });

   trimLeadPolylinesCache();
}

/**
 * @param {string|number} leadId
 * @param {object} geoRoute
 * @returns {void}
 */
export function updateCachedLeadGeoRoute(leadId, geoRoute) {
   const cacheKey = getCacheKey(leadId);

   if (!cacheKey) {
      return;
   }

   const cachedEntry = leadPolylinesCache.get(cacheKey);

   if (!cachedEntry) {
      return;
   }

   leadPolylinesCache.set(cacheKey, {
      ...cachedEntry,
      geoRoute,
   });
}

/**
 * @param {string|number} leadId
 * @returns {void}
 */
export function deleteCachedLeadPolylineEntry(leadId) {
   const cacheKey = getCacheKey(leadId);

   if (!cacheKey) {
      return;
   }

   leadPolylinesCache.delete(cacheKey);
}

/**
 * @returns {void}
 */
export function clearLeadPolylinesCache() {
   leadPolylinesCache.clear();
   pendingLeadPolylinesRequests.clear();
}

/**
 * @param {Array<string|number>} leadIds
 * @returns {string}
 */
export function buildLeadPolylinesRequestKey(leadIds) {
   return [...leadIds].sort().join('|');
}

/**
 * Dedupes concurrent requests for the same set of leads: a second caller
 * with the same key joins the in-flight promise instead of refetching.
 *
 * @template T
 * @param {string} requestKey
 * @param {() => Promise<T>} fetchPolylines
 * @returns {Promise<T>}
 */
export function fetchLeadPolylinesWithRequestCache(requestKey, fetchPolylines) {
   if (!requestKey) {
      return fetchPolylines();
   }

   const pendingRequest = pendingLeadPolylinesRequests.get(requestKey);

   if (pendingRequest) {
      return pendingRequest;
   }

   const request = fetchPolylines().finally(() => {
      pendingLeadPolylinesRequests.delete(requestKey);
   });

   pendingLeadPolylinesRequests.set(requestKey, request);

   return request;
}
