import { apiClient } from './api-client';
// apiClient — из api-client

/**
 * @returns {Promise<object[]>}
 */
export async function fetchLanguagesApi() {
   const response = await apiClient.get('/customer/v1/languages');

   return response.data?.results ?? [];
}
