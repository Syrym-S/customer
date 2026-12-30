import { isMockApi } from '../../../shared/config/api.config';
// isMockApi — из api.config
import { fetchTnvedCatalogApi, searchTnvedCodesApi } from './tnved.api';
// fetchTnvedCatalogApi, searchTnvedCodesApi — запросы к API
import { fetchTnvedCatalogMock, searchTnvedCodesMock } from './tnved.mock-api';
// fetchTnvedCatalogMock, searchTnvedCodesMock — запросы к API
import { normalizeTnvedCatalogResponse } from '../model/tnved.normalize';
// normalizeTnvedCatalogResponse — приведение ответа API к модели

/**
 * @param {{ q?: string, page?: number, perPage?: number }} [params]
 * @returns {Promise<{ results: import('../model/tnved.normalize.js').object[], page: number, perPage: number, count: number }>}
 */
export async function fetchTnvedCatalog({ q, page = 1, perPage = 100 } = {}) {
   if (isMockApi) {
      return fetchTnvedCatalogMock({ q, page, perPage });
   }

   const response = await fetchTnvedCatalogApi({ q, page, per_page: perPage });

   return normalizeTnvedCatalogResponse(response);
}

/**
 * @param {string} q
 * @param {number} [limit]
 * @returns {Promise<Array<{ code: string, name: string }>>}
 */
export async function searchTnvedCodes(q, limit = 10) {
   if (isMockApi) {
      return searchTnvedCodesMock(q, limit);
   }

   const response = await searchTnvedCodesApi(q, limit);

   return Array.isArray(response?.results) ? response.results : [];
}
