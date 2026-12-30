import { createHistoryStore } from './history-storage';
// createHistoryStore — из history-storage

const STORAGE_KEY_PREFIX = 'customer_route_history';
const COORDINATE_PRECISION = 4;

export const routeHistoryPoints = {
   FROM: 'from',
   TO: 'to',
};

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

   const lat = Number(entry.lat);
   const lng = Number(entry.lng);

   if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return null;
   }

   const address = String(entry.address || entry.label || '').trim();

   if (!address) {
      return null;
   }

   return {
      country: String(entry.country || '').trim(),
      region: String(entry.region || '').trim(),
      city: String(entry.city || '').trim(),
      address,
      label: String(entry.label || address).trim(),
      lat,
      lng,
   };
}

/**
 * @param {object|null|undefined} entry
 * @returns {string}
 */
export function getRouteHistoryEntryKey(entry) {
   const normalizedEntry = normalizeEntry(entry);

   if (!normalizedEntry) {
      return '';
   }

   const lat = normalizedEntry.lat.toFixed(COORDINATE_PRECISION);
   const lng = normalizedEntry.lng.toFixed(COORDINATE_PRECISION);

   return `${normalizedEntry.address.toLowerCase()}|${lat}|${lng}`;
}

const routeHistoryStore = createHistoryStore({
   keyPrefix: STORAGE_KEY_PREFIX,
   buckets: Object.values(routeHistoryPoints),
   normalizeEntry,
   getEntryKey: getRouteHistoryEntryKey,
});

/**
 * @returns {void}
 */
export function clearRouteHistory() {
   routeHistoryStore.clear();
}

/**
 * @param {string} point
 * @returns {object[]}
 */
export function readRouteHistoryPoint(point) {
   return routeHistoryStore.read(point);
}

/**
 * @param {string} point
 * @param {object} entry
 * @returns {void}
 */
export function pushRouteHistoryEntry(point, entry) {
   routeHistoryStore.push(point, entry);
}

/**
 * @param {string} point
 * @param {object} entry
 * @returns {object[]}
 */
export function removeRouteHistoryEntry(point, entry) {
   return routeHistoryStore.remove(point, entry);
}

/**
 * @param {object|null|undefined} form
 * @returns {void}
 */
export function pushRouteHistoryFromForm(form) {
   if (!form || typeof form !== 'object') {
      return;
   }

   pushRouteHistoryEntry(routeHistoryPoints.FROM, {
      ...(form.from_location || {}),
      lat: form.fromLat,
      lng: form.fromLng,
   });

   pushRouteHistoryEntry(routeHistoryPoints.TO, {
      ...(form.to_location || {}),
      lat: form.toLat,
      lng: form.toLng,
   });
}
