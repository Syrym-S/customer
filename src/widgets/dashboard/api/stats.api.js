import { apiClient } from '../../../shared/api/api-client';
// apiClient — из api-client

/**
 * @param {Record<string, string>} [params]
 * @returns {Promise<object>}
 */
export async function fetchCustomerStatsApi(params = {}) {
   const response = await apiClient.get('/customer/v1/leads/stats', { params });

   return response.data;
}
