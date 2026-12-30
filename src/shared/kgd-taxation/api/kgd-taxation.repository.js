import { isMockApi } from '../../config/api.config';
// isMockApi — из api.config
import { fetchTaxationRegimeApi } from './kgd-taxation.api';
// fetchTaxationRegimeApi — запросы к API
import { fetchTaxationRegimeMock } from './kgd-taxation.mock-api';
// fetchTaxationRegimeMock — запросы к API

export function fetchTaxationRegime(role, entityId) {
   if (isMockApi) {
      return fetchTaxationRegimeMock(role, entityId);
   }

   return fetchTaxationRegimeApi(role, entityId);
}
