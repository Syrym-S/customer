import { apiClient } from '../../../shared/api/api-client';
// apiClient — из api-client

/**
 * @param {{ q?: string, page?: number, per_page?: number }} [params]
 * @returns {Promise<object>}
 */
export async function fetchTnvedCatalogApi({ q, page, per_page } = {}) {
   const response = await apiClient.get('/customer/v1/tnved', {
      params: { q, page, per_page },
   });

   return response.data;
}

/**
 * @param {string} q
 * @param {number} limit
 * @returns {Promise<object>}
 */
export async function searchTnvedCodesApi(q, limit) {
   const response = await apiClient.get('/customer/v1/tnved/search', {
      params: { q, limit },
   });

   return response.data;
}
