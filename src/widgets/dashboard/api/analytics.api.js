import { apiClient } from '../../../shared/api/api-client';
// apiClient — из api-client

/**
 * @param {{ period?: string, from?: string, to?: string, groupBy?: string, page?: number, perPage?: number }} [params]
 * @returns {Promise<object>}
 */
export async function fetchLeadsAnalyticsApi({
   period,
   from,
   to,
   groupBy,
   page = 1,
   perPage = 10,
} = {}) {
   const params = {
      page,
      per_page: perPage,
   };

   if (from && to) {
      params.from = from;
      params.to = to;
   } else if (period) {
      params.period = period;
   }

   if (groupBy) {
      params.group_by = groupBy;
   }

   const response = await apiClient.get('/customer/v1/leads/analytics', {
      params,
   });

   return response.data;
}
