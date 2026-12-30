const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})/;

/**
 * Форматирует для показа даты iso.
 *
 * @param {*} value
 * @returns {string}
 */
function formatIsoDate(value) {
   const match = ISO_DATE_PATTERN.exec(value ?? '');

   if (!match) {
      return '';
   }

   return `${match[3]}.${match[2]}.${match[1]}`;
}

/**
 * @param {string|null|undefined} from
 * @param {string|null|undefined} to
 * @returns {string}
 */
export function formatStatsRange(from, to) {
   const formattedFrom = formatIsoDate(from);
   const formattedTo = formatIsoDate(to);

   if (!formattedFrom || !formattedTo) {
      return '';
   }

   if (formattedFrom === formattedTo) {
      return formattedFrom;
   }

   return `${formattedFrom} — ${formattedTo}`;
}

/**
 * Форматирует для показа даты iso short.
 *
 * @param {*} value
 * @returns {string}
 */
function formatShortIsoDate(value) {
   const match = ISO_DATE_PATTERN.exec(value ?? '');

   if (!match) {
      return '';
   }

   return `${match[3]}.${match[2]}.${match[1].slice(2)}`;
}

/**
 * @param {string|null|undefined} from
 * @param {string|null|undefined} to
 * @returns {string}
 */
export function formatStatsRangeShort(from, to) {
   const formattedFrom = formatShortIsoDate(from);
   const formattedTo = formatShortIsoDate(to);

   if (!formattedFrom || !formattedTo) {
      return '';
   }

   if (formattedFrom === formattedTo) {
      return formattedFrom;
   }

   return `${formattedFrom} — ${formattedTo}`;
}

/**
 * @param {unknown} value
 * @returns {value is { from: string, to: string }}
 */
export function isCustomStatsPeriod(value) {
   return Boolean(value) && typeof value === 'object';
}

/**
 * @param {string|{ from: string, to: string }|null|undefined} first
 * @param {string|{ from: string, to: string }|null|undefined} second
 * @returns {boolean}
 */
export function isSameStatsPeriod(first, second) {
   if (isCustomStatsPeriod(first) && isCustomStatsPeriod(second)) {
      return first.from === second.from && first.to === second.to;
   }

   return first === second;
}

/**
 * @param {string|null|undefined} value
 * @returns {string}
 */
export function toIsoDateOnly(value) {
   const match = ISO_DATE_PATTERN.exec(value ?? '');

   return match ? match[0] : '';
}
