import { isMockApi } from '../../../shared/config/api.config';
// isMockApi — из api.config
import { fetchLeadsAnalyticsApi } from './analytics.api';
// fetchLeadsAnalyticsApi — запросы к API
import { fetchLeadsAnalyticsMock } from './analytics.mock';
// fetchLeadsAnalyticsMock — мок-данные для режима без бэкенда

/**
 * @param {object[0]} params
 * @returns {Promise<object>}
 */
export function fetchLeadsAnalytics(params) {
   if (isMockApi) {
      return fetchLeadsAnalyticsMock(params);
   }

   return fetchLeadsAnalyticsApi(params);
}
