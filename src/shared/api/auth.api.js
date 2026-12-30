import { apiClient } from './api-client';
// apiClient — из api-client

/**
 * @returns {Promise<object>}
 */
export async function logoutApi() {
   const response = await apiClient.post('/auth/v1/logout');

   return response.data;
}
