/**
 * Вспомогательная функция: params периода append.
 *
 * @param {number} params
 * @param {string} key
 * @param {*} value
 * @returns {void}
 */
function appendPeriodParams(params, key, value) {
   if (!value) {
      return;
   }

   if (typeof value === 'string') {
      params[key] = value;
      return;
   }

   if (value.from && value.to) {
      params[`${key}_from`] = value.from;
      params[`${key}_to`] = value.to;
   }
}

/**
 * A period is either a preset key ('month', ...) or a custom { from, to }
 * range, which is flattened into `<key>_from`/`<key>_to` query params.
 *
 * @param {{ leadsPeriod?: string|{ from: string, to: string }, factoringsPeriod?: string|{ from: string, to: string } }} [periods]
 * @returns {Record<string, string>}
 */
export function buildStatsQueryParams({ leadsPeriod, factoringsPeriod } = {}) {
   const params = {};

   appendPeriodParams(params, 'leads_period', leadsPeriod);
   appendPeriodParams(params, 'factorings_period', factoringsPeriod);

   return params;
}
