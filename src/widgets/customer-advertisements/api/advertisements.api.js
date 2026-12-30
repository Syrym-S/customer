import { apiClient } from '../../../shared/api/api-client';
// apiClient — из api-client

const advertisementsEndpoints = {
   create: '/customer/v1/advertisement/create',
   my: '/customer/v1/advertisements/my',
   myOne: '/customer/v1/advertisement/my',
   leadsSearch: '/customer/v1/advertisements/leads/search',
};

/**
 * @param {{ page?: number, perPage?: number }} [pagination]
 * @returns {Promise<object>}
 */
export async function fetchAdvertisementsApi({ page = 1, perPage = 10 } = {}) {
   const response = await apiClient.get(advertisementsEndpoints.my, {
      params: {
         page,
         per_page: perPage,
      },
   });

   return response.data;
}

/**
 * @param {string|number} advertisementId
 * @returns {Promise<object>}
 */
export async function fetchAdvertisementApi(advertisementId) {
   const response = await apiClient.get(
      `${advertisementsEndpoints.myOne}/${advertisementId}`,
   );

   return response.data;
}

/**
 * @param {{ q?: string, page?: number, perPage?: number }} [params]
 * @returns {Promise<object[]>}
 */
export async function searchAdvertisementLeadsApi({
   q = '',
   num = '',
   page = 1,
   perPage = 20,
} = {}) {
   const params = {
      page,
      per_page: perPage,
   };

   const normalizedQuery = String(q ?? '').trim();
   const normalizedNum = String(num ?? '').trim();

   if (normalizedQuery) {
      params.q = normalizedQuery;
   }

   if (normalizedNum) {
      params.num = normalizedNum;
   }

   const response = await apiClient.get(advertisementsEndpoints.leadsSearch, {
      params,
   });

   const data = response.data;

   if (Array.isArray(data)) {
      return data;
   }

   return Array.isArray(data?.results) ? data.results : [];
}

/**
 * @param {string|number} advertisementId
 * @returns {Promise<object>}
 */
export async function closeAdvertisementApi(advertisementId) {
   const response = await apiClient.post(
      `${advertisementsEndpoints.myOne}/${advertisementId}/close`,
   );

   return response.data;
}

/**
 * @param {string|number} advertisementId
 * @returns {Promise<object>}
 */
export async function deleteAdvertisementApi(advertisementId) {
   const response = await apiClient.post(
      `${advertisementsEndpoints.myOne}/${advertisementId}/delete`,
   );

   return response.data;
}

/**
 * @param {string|number} advertisementId
 * @param {string|number} leadId
 * @returns {Promise<object>}
 */
export async function updateAdvertisementApi(advertisementId, leadId) {
   const response = await apiClient.post(
      `${advertisementsEndpoints.myOne}/${advertisementId}/update`,
      {
         lead_id: leadId,
      },
   );

   return response.data;
}

/**
 * @param {string|number} leadId
 * @returns {Promise<object>}
 */
export async function createAdvertisementApi(leadId) {
   const response = await apiClient.post(advertisementsEndpoints.create, {
      lead_id: leadId,
   });

   return response.data;
}
