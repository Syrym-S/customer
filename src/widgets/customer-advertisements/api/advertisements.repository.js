import { isMockApi } from '../../../shared/config/api.config';
// isMockApi — из api.config
import { parseSearchQuery } from '../../../shared/helpers/search-query.helpers';
// parseSearchQuery — из search-query.helpers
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

export async function fetchAdvertisements({ page = 1, perPage = 10 } = {}) {
   const data = isMockApi
      ? await fetchAdvertisementsMock({ page, perPage })
      : await fetchAdvertisementsApi({ page, perPage });

   return mapAdvertisementsResponseFromApi(data, { page, perPage });
}

export async function fetchAdvertisement(advertisementId) {
   const data = isMockApi
      ? await fetchAdvertisementMock(advertisementId)
      : await fetchAdvertisementApi(advertisementId);

   return mapAdvertisementFromApi(data);
}

export async function searchAdvertisementLeads({
   q = '',
   page = 1,
   perPage = 20,
} = {}) {
   const { num, text } = parseSearchQuery(q);

   const params = { q: text, num, page, perPage };

   const data = isMockApi
      ? await searchAdvertisementLeadsMock(params)
      : await searchAdvertisementLeadsApi(params);

   return data.map(mapAdvertisementLeadFromApi).filter(Boolean);
}

export async function closeAdvertisement(advertisementId) {
   const data = isMockApi
      ? await closeAdvertisementMock(advertisementId)
      : await closeAdvertisementApi(advertisementId);

   return mapAdvertisementFromApi(data);
}

export async function deleteAdvertisement(advertisementId) {
   return isMockApi
      ? deleteAdvertisementMock(advertisementId)
      : deleteAdvertisementApi(advertisementId);
}

export async function updateAdvertisement({ advertisementId, leadId }) {
   const data = isMockApi
      ? await updateAdvertisementMock({ advertisementId, leadId })
      : await updateAdvertisementApi(advertisementId, leadId);

   return mapAdvertisementFromApi(data);
}

export async function createAdvertisement({ leadId, lead }) {
   const data = isMockApi
      ? await createAdvertisementMock({ leadId, lead: lead?.raw || lead })
      : await createAdvertisementApi(leadId);

   return mapAdvertisementFromApi(data);
}
