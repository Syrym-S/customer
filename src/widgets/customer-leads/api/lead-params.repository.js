import { isMockApi } from '../../../shared/config/api.config';
// isMockApi — из api.config
import { fetchLeadParamsApi, normalizeLeadParamsResponse } from './lead-params.api';
// fetchLeadParamsApi, normalizeLeadParamsResponse — запросы к API
import { fetchLeadParamsMock } from './lead-params.mock-api';
// fetchLeadParamsMock — запросы к API

/**
 * @returns {Promise<import('./lead-params.api.js').object>}
 */
export async function fetchLeadParams() {
   const rawResponse = isMockApi
      ? await fetchLeadParamsMock()
      : await fetchLeadParamsApi();

   return normalizeLeadParamsResponse(rawResponse);
}
