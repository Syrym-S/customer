import { apiClient } from '../../../shared/api/api-client';
// apiClient — из api-client

/**
 * @param {object} payload
 * @returns {Promise<object>}
 */
export async function createLeadApi(payload) {
   const response = await apiClient.post('/customer/v1/leads/create', payload);

   return response.data;
}
