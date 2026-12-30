import { isMockApi } from '../../../shared/config/api.config';
// isMockApi — из api.config
import {
   mapAdvertisementFromApi,
   mapAdvertisementLeadFromApi,
   mapAdvertisementsResponseFromApi,
} from '../model/advertisement.adapter';
// mapAdvertisementFromApi, mapAdvertisementLeadFromApi, mapAdvertisementsResponseFromApi —
//    приведение ответа API к модели
import {
   closeAdvertisementApi,
   createAdvertisementApi,
   deleteAdvertisementApi,
   fetchAdvertisementApi,
   fetchAdvertisementsApi,
   searchAdvertisementLeadsApi,
   updateAdvertisementApi,
} from './advertisements.api';
// closeAdvertisementApi, createAdvertisementApi, deleteAdvertisementApi,
//    fetchAdvertisementApi, fetchAdvertisementsApi, searchAdvertisementLeadsApi,
//    updateAdvertisementApi — запросы к API
import {
   closeAdvertisementMock,
   createAdvertisementMock,
   deleteAdvertisementMock,
   fetchAdvertisementMock,
   fetchAdvertisementsMock,
   searchAdvertisementLeadsMock,
   updateAdvertisementMock,
} from './advertisements.mock-api';
// closeAdvertisementMock, createAdvertisementMock, deleteAdvertisementMock,
//    fetchAdvertisementMock, fetchAdvertisementsMock, searchAdvertisementLeadsMock,
//    updateAdvertisementMock — запросы к API

/**
 * @param {{ page?: number, perPage?: number }} [pagination]
 * @returns {Promise<object>}
 */
export async function fetchAdvertisements({ page = 1, perPage = 10 } = {}) {
   const data = isMockApi
      ? await fetchAdvertisementsMock({ page, perPage })
      : await fetchAdvertisementsApi({ page, perPage });

   return mapAdvertisementsResponseFromApi(data, { page, perPage });
}

/**
 * @param {string|number} advertisementId
 * @returns {Promise<object|null>}
 */
export async function fetchAdvertisement(advertisementId) {
   const data = isMockApi
      ? await fetchAdvertisementMock(advertisementId)
      : await fetchAdvertisementApi(advertisementId);

   return mapAdvertisementFromApi(data);
}

/**
 * @param {{ q?: string, perPage?: number }} [params]
 * @returns {Promise<object[]>}
 */
export async function searchAdvertisementLeads({ q = '', perPage = 20 } = {}) {
   const data = isMockApi
      ? await searchAdvertisementLeadsMock({ q, perPage })
      : await searchAdvertisementLeadsApi({ q, perPage });

   return data.map(mapAdvertisementLeadFromApi).filter(Boolean);
}

/**
 * @param {string|number} advertisementId
 * @returns {Promise<object>}
 */
export async function closeAdvertisement(advertisementId) {
   const data = isMockApi
      ? await closeAdvertisementMock(advertisementId)
      : await closeAdvertisementApi(advertisementId);

   return mapAdvertisementFromApi(data);
}

/**
 * @param {string|number} advertisementId
 * @returns {Promise<object>}
 */
export async function deleteAdvertisement(advertisementId) {
   return isMockApi
      ? deleteAdvertisementMock(advertisementId)
      : deleteAdvertisementApi(advertisementId);
}

/**
 * @param {{ advertisementId: string|number, leadId: string|number }} input
 * @returns {Promise<object>}
 */
export async function updateAdvertisement({ advertisementId, leadId }) {
   const data = isMockApi
      ? await updateAdvertisementMock({ advertisementId, leadId })
      : await updateAdvertisementApi(advertisementId, leadId);

   return mapAdvertisementFromApi(data);
}

/**
 * @param {{ leadId: string|number, lead?: object }} input
 * @returns {Promise<object>}
 */
export async function createAdvertisement({ leadId, lead }) {
   const data = isMockApi
      ? await createAdvertisementMock({ leadId, lead: lead?.raw || lead })
      : await createAdvertisementApi(leadId);

   return mapAdvertisementFromApi(data);
}
