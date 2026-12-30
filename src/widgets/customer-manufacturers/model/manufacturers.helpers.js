import i18n from '../../../shared/i18n';
// i18n — вспомогательная функция модуля

export const MANUFACTURERS_PER_PAGE = 10;
export const MANUFACTURER_LEADS_PER_PAGE = 10;
export const LEADS_POOL_LIMIT = 100;

export const MANUFACTURER_LINK_FILTERS = {
   ALL: 'all',
   ATTACHED: 'attached',
   FREE: 'free',
};

/**
 * @param {object|null|undefined} manufacturer
 * @returns {object|null}
 */
export function normalizeManufacturer(manufacturer) {
   if (!manufacturer) {
      return null;
   }

   return {
      id: manufacturer.id ?? manufacturer._id ?? '',
      companyName: manufacturer.company_name ?? '',
      companyBin: manufacturer.company_bin ?? '',
      linkedAt: manufacturer.linked_at ?? null,
   };
}

/**
 * @param {object|null|undefined} response
 * @returns {object[]}
 */
export function normalizeManufacturersResponse(response) {
   const items = Array.isArray(response?.items) ? response.items : [];

   return items.map(normalizeManufacturer).filter(Boolean);
}

/**
 * @param {object|null|undefined} manufacturer
 * @returns {string|number}
 */
export function getManufacturerId(manufacturer) {
   return manufacturer?.id || '';
}

/**
 * @param {object|null|undefined} manufacturer
 * @returns {string}
 */
export function getManufacturerName(manufacturer) {
   return manufacturer?.companyName || i18n.t("common.empty.nameNotSpecified");
}

/**
 * @param {object|null|undefined} manufacturer
 * @returns {string}
 */
export function getManufacturerBin(manufacturer) {
   return manufacturer?.companyBin || i18n.t("common.empty.notSpecifiedM");
}

/**
 * @param {object|null|undefined} manufacturer
 * @returns {string}
 */
export function getManufacturerLinkedAt(manufacturer) {
   return manufacturer?.linkedAt ?? null;
}

/**
 * @param {object|null|undefined} lead
 * @returns {string}
 */
export function getLeadManufacturerName(lead) {
   return lead?.manufacturer ? getManufacturerName(lead.manufacturer) : '';
}

/**
 * @param {object|null|undefined} lead
 * @returns {boolean}
 */
export function hasAttachedManufacturer(lead) {
   return Boolean(lead?.manufacturer?.id);
}

/**
 * @param {object[]} leads
 * @returns {Map<string|number, number>}
 */
export function countLeadsByManufacturer(leads) {
   const counts = new Map();

   leads.forEach((lead) => {
      const manufacturerId = lead?.manufacturer?.id;

      if (!manufacturerId) {
         return;
      }

      counts.set(manufacturerId, (counts.get(manufacturerId) ?? 0) + 1);
   });

   return counts;
}

/**
 * @param {object[]} leads
 * @param {{ manufacturerId?: string|number, linkState?: string }} filters
 * @returns {object[]}
 */
export function filterLeadsByManufacturer(leads, { manufacturerId, linkState }) {
   return leads.filter((lead) => {
      if (manufacturerId && lead.manufacturer?.id !== manufacturerId) {
         return false;
      }

      if (
         linkState === MANUFACTURER_LINK_FILTERS.ATTACHED &&
         !hasAttachedManufacturer(lead)
      ) {
         return false;
      }

      if (
         linkState === MANUFACTURER_LINK_FILTERS.FREE &&
         hasAttachedManufacturer(lead)
      ) {
         return false;
      }

      return true;
   });
}

/**
 * Возвращает текста location заказа.
 *
 * @param {*} location
 * @returns {*}
 */
function getLeadLocationText(location) {
   if (!location) {
      return '';
   }

   if (typeof location === 'string') {
      return location;
   }

   return location.address || location.name || location.title || '';
}

/**
 * @param {object[]} leads
 * @param {string|null|undefined} search
 * @returns {object[]}
 */
export function searchLeads(leads, search) {
   const normalizedSearch = String(search ?? '').trim().toLowerCase();

   if (!normalizedSearch) {
      return leads;
   }

   return leads.filter((lead) =>
      [
         `${lead.num ?? ''}`,
         getLeadLocationText(lead.from_location),
         getLeadLocationText(lead.to_location),
         getLeadManufacturerName(lead),
      ]
         .filter(Boolean)
         .some((field) => field.toLowerCase().includes(normalizedSearch)),
   );
}

/**
 * @template T
 * @param {T[]} items
 * @param {number} page
 * @param {number} perPage
 * @returns {T[]}
 */
export function paginate(items, page, perPage) {
   const startIndex = (page - 1) * perPage;

   return items.slice(startIndex, startIndex + perPage);
}

export const MANUFACTURER_REQUEST_DIRECTIONS = {
   INCOMING: 'incoming',
   OUTGOING: 'outgoing',
};

export const MANUFACTURER_ROW_STATUSES = {
   LINKED: 'linked',
   INCOMING: 'incoming',
   OUTGOING: 'outgoing',
};

export const ALL_ROW_STATUSES_VALUE = 'all';

const MANUFACTURER_ROW_STATUS_META = {
   [MANUFACTURER_ROW_STATUSES.LINKED]: {
      labelKey: 'enums.manufacturerStatus.attached',
      color: 'success',
   },
   [MANUFACTURER_ROW_STATUSES.INCOMING]: {
      labelKey: 'enums.manufacturerStatus.incomingRequest',
      color: 'warning',
   },
   [MANUFACTURER_ROW_STATUSES.OUTGOING]: {
      labelKey: 'enums.manufacturerStatus.requestSent',
      color: 'info',
   },
};

/**
 * @returns {Array<{ value: string, label: string }>}
 */
export function getManufacturerRowStatusOptions() {
   return Object.values(MANUFACTURER_ROW_STATUSES).map((status) => ({
      value: status,
      label: i18n.t(MANUFACTURER_ROW_STATUS_META[status].labelKey),
   }));
}

/**
 * @param {string} status
 * @returns {string}
 */
export function getManufacturerRowStatusLabel(status) {
   return MANUFACTURER_ROW_STATUS_META[status]?.label || i18n.t("common.empty.unknown");
}

/**
 * @param {string} status
 * @returns {string}
 */
export function getManufacturerRowStatusColor(status) {
   return MANUFACTURER_ROW_STATUS_META[status]?.color || 'default';
}

/**
 * @param {object|null|undefined} request
 * @returns {object|null}
 */
export function normalizeManufacturerRequest(request) {
   const manufacturer = normalizeManufacturer(request);

   if (!manufacturer?.id) {
      return null;
   }

   return {
      ...manufacturer,
      direction:
         request?.direction === MANUFACTURER_REQUEST_DIRECTIONS.OUTGOING
            ? MANUFACTURER_REQUEST_DIRECTIONS.OUTGOING
            : MANUFACTURER_REQUEST_DIRECTIONS.INCOMING,
   };
}

/**
 * @param {object|null|undefined} response
 * @returns {object[]}
 */
export function normalizeManufacturerRequestsResponse(response) {
   const items = Array.isArray(response?.items) ? response.items : [];

   return items.map(normalizeManufacturerRequest).filter(Boolean);
}

/**
 * @param {object[]} manufacturers
 * @param {object[]} requests
 * @returns {object[]}
 */
export function buildManufacturerRows(manufacturers, requests) {
   const rows = manufacturers.map((manufacturer) => ({
      ...manufacturer,
      rowStatus: MANUFACTURER_ROW_STATUSES.LINKED,
   }));

   const knownIds = new Set(rows.map(getManufacturerId));

   requests.forEach((request) => {
      if (knownIds.has(request.id)) {
         return;
      }

      knownIds.add(request.id);

      rows.push({
         ...request,
         rowStatus:
            request.direction === MANUFACTURER_REQUEST_DIRECTIONS.OUTGOING
               ? MANUFACTURER_ROW_STATUSES.OUTGOING
               : MANUFACTURER_ROW_STATUSES.INCOMING,
      });
   });

   return rows;
}

/**
 * @param {object|null|undefined} row
 * @returns {string}
 */
export function getManufacturerRowStatus(row) {
   return row?.rowStatus || MANUFACTURER_ROW_STATUSES.LINKED;
}

/**
 * @param {object[]} rows
 * @param {string} status
 * @returns {object[]}
 */
export function filterManufacturerRowsByStatus(rows, status) {
   if (!status || status === ALL_ROW_STATUSES_VALUE) {
      return rows;
   }

   return rows.filter((row) => getManufacturerRowStatus(row) === status);
}

/**
 * @param {object[]} rows
 * @param {Array<string|number>} ids
 * @param {string[]} statuses
 * @returns {Array<string|number>}
 */
export function getRowIdsByStatus(rows, ids, statuses) {
   const allowed = new Set(statuses);

   return ids.filter((rowId) => {
      const row = rows.find((item) => getManufacturerId(item) === rowId);

      return Boolean(row) && allowed.has(getManufacturerRowStatus(row));
   });
}
