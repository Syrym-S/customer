import { apiClient } from '../../../shared/api/api-client';
// apiClient — из api-client

/**
 * @param {string} query
 * @returns {Promise<object>}
 */
export async function searchManufacturersApi(query) {
   const normalizedQuery = String(query ?? '').trim();

   if (!normalizedQuery) {
      return { items: [] };
   }

   const response = await apiClient.get('/customer/v1/manufacturers/search', {
      params: { q: normalizedQuery },
   });

   return response.data;
}

/**
 * @returns {Promise<object>}
 */
export async function fetchMyManufacturersApi() {
   const response = await apiClient.get('/customer/v1/manufacturers');

   return response.data;
}

/**
 * @param {string|number} manufacturerId
 * @returns {Promise<object>}
 */
export async function attachManufacturerApi(manufacturerId) {
   const response = await apiClient.post('/customer/v1/manufacturers/attach', {
      manufacturer_id: manufacturerId,
   });

   return response.data;
}

/**
 * @param {string|number} manufacturerId
 * @returns {Promise<object>}
 */
export async function detachManufacturerApi(manufacturerId) {
   const response = await apiClient.delete(
      `/customer/v1/manufacturers/${manufacturerId}`,
   );

   return response.data;
}

/**
 * @param {string|number} leadId
 * @param {string|number} manufacturerId
 * @returns {Promise<object>}
 */
export async function attachManufacturerToLeadApi(leadId, manufacturerId) {
   const response = await apiClient.post(
      `/customer/v1/lead/${leadId}/manufacturer`,
      { manufacturer_id: manufacturerId },
   );

   return response.data;
}

/**
 * @param {string|number} leadId
 * @returns {Promise<object>}
 */
export async function detachManufacturerFromLeadApi(leadId) {
   const response = await apiClient.delete(
      `/customer/v1/lead/${leadId}/manufacturer`,
   );

   return response.data;
}

/**
 * @returns {Promise<object>}
 */
export async function fetchManufacturerRequestsApi() {
   const response = await apiClient.get('/customer/v1/manufacturers/requests');

   return response.data;
}

/**
 * @param {string|number} manufacturerId
 * @returns {Promise<object>}
 */
export async function approveManufacturerRequestApi(manufacturerId) {
   const response = await apiClient.post(
      `/customer/v1/manufacturers/${manufacturerId}/approve`,
   );

   return response.data;
}

/**
 * @param {string|number} manufacturerId
 * @returns {Promise<object>}
 */
export async function rejectManufacturerRequestApi(manufacturerId) {
   const response = await apiClient.post(
      `/customer/v1/manufacturers/${manufacturerId}/reject`,
   );

   return response.data;
}
