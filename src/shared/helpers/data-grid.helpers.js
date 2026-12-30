import { toApiTimestamp } from './date.helpers';
// toApiTimestamp — из date.helpers

// This installed @mui/x-data-grid version has no automatic odd/even row
// class (see theme.js's MuiDataGrid.row override), so zebra-striping needs
// an explicit `getRowClassName` on every table — shared here so all 4
// tables stay in sync with the class name the theme targets.
/**
 * @param {{ indexRelativeToCurrentPage: number }} params
 * @returns {string}
 */
export function getZebraRowClassName(params) {
   return params.indexRelativeToCurrentPage % 2 === 1 ? 'row-odd' : '';
}

// Shortens a long id like "a1b2c3d4-e5f6-..." to "a1b2c3…e5f6" so an ID
// column doesn't need to fit the whole string — pair with a Tooltip showing
// the full value.
/**
 * @param {string|number|null|undefined} id
 * @param {number} [headLength]
 * @param {number} [tailLength]
 * @returns {string}
 */
export function truncateId(id, headLength = 6, tailLength = 4) {
   const value = String(id ?? '');

   if (value.length <= headLength + tailLength + 1) {
      return value;
   }

   return `${value.slice(0, headLength)}…${value.slice(-tailLength)}`;
}

// City/region-only version of a location for compact columns — pair with a
// Tooltip showing the full address (e.g. via the widget's own
// getLocationLabel).
/**
 * @param {{ city?: string, region?: string }|string|null|undefined} location
 * @param {string} fullLabel
 * @returns {string}
 */
export function getShortLocationLabel(location, fullLabel) {
   if (!location || typeof location !== 'object') {
      return fullLabel;
   }

   const parts = [location.city, location.region].filter(Boolean);

   return parts.length ? parts.join(', ') : fullLabel;
}

/**
 * @param {unknown} value
 * @returns {number|null}
 */
export function toNumberOrNull(value) {
   if (value === null || value === undefined) {
      return null;
   }

   if (typeof value === 'string' && value.trim() === '') {
      return null;
   }

   const number = Number(value);

   return Number.isFinite(number) ? number : null;
}

/**
 * @param {unknown} value
 * @param {...string} placeholders
 * @returns {string}
 */
export function toSortString(value, ...placeholders) {
   const text = String(value ?? '').trim();

   return placeholders.includes(text) ? '' : text;
}

/**
 * @param {Date|number|string|object|null|undefined} value
 * @returns {number|null}
 */
export function toTimestamp(value) {
   return toApiTimestamp(value);
}

export const EMPTY_ROW_SELECTION = { type: 'include', ids: new Set() };

/**
 * @param {{ type?: string, ids?: object }|null|undefined} selectionModel
 * @param {object[]} rows
 * @param {(row: object) => string|number} [getRowId]
 * @returns {Array<string|number>}
 */
export function getSelectedRowIds(selectionModel, rows, getRowId = (row) => row.id) {
   const ids = Array.from(selectionModel?.ids ?? []);

   if (selectionModel?.type !== 'exclude') {
      return ids;
   }

   return rows.map(getRowId).filter((rowId) => !ids.includes(rowId));
}

export const CLICKABLE_GRID_SX = {
   border: 0,
   '& .MuiDataGrid-row': { cursor: 'pointer' },
};
