/**
 * Преобразует number finite.
 *
 * @param {*} value
 * @returns {*}
 */
function toFiniteNumber(value) {
   const number = Number(value);

   return Number.isFinite(number) ? number : 0;
}

/**
 * @param {number|string|null|undefined} current
 * @param {number|string|null|undefined} previous
 * @returns {{ absolute: number, percent: number|null, direction: 'up'|'down'|'flat' }}
 */
export function calcDeltaValue(current, previous) {
   const currentValue = toFiniteNumber(current);
   const previousValue = toFiniteNumber(previous);
   const absolute = currentValue - previousValue;

   let percent = null;

   if (previousValue !== 0) {
      percent = (absolute / Math.abs(previousValue)) * 100;
   }

   let direction = 'flat';

   if (absolute > 0) {
      direction = 'up';
   } else if (absolute < 0) {
      direction = 'down';
   }

   return { absolute, percent, direction };
}

/**
 * @param {unknown} value
 * @returns {value is { from: string, to: string }}
 */
export function isCustomAnalyticsPeriod(value) {
   return Boolean(value) && typeof value === 'object';
}

/**
 * @param {string|{ from: string, to: string }|null|undefined} first
 * @param {string|{ from: string, to: string }|null|undefined} second
 * @returns {boolean}
 */
export function isSameAnalyticsPeriod(first, second) {
   if (isCustomAnalyticsPeriod(first) && isCustomAnalyticsPeriod(second)) {
      return first.from === second.from && first.to === second.to;
   }

   return first === second;
}
