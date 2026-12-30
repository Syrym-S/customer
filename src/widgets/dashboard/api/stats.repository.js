import { isMockApi } from '../../../shared/config/api.config';
// isMockApi — из api.config
import { fetchCustomerStatsApi } from './stats.api';
// fetchCustomerStatsApi — запросы к API
import { fetchCustomerStatsMock } from './stats.mock';
// fetchCustomerStatsMock — мок-данные для режима без бэкенда
import { buildStatsQueryParams } from './stats.params';
// buildStatsQueryParams — из stats.params

/**
 * @param {object[0]} periods
 * @returns {Promise<object>}
 */
export function fetchCustomerStats(periods) {
   const params = buildStatsQueryParams(periods);

   if (isMockApi) {
      return fetchCustomerStatsMock(params);
   }

   return fetchCustomerStatsApi(params);
}
