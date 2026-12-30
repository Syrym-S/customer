import { isMockApi } from '../../../shared/config/api.config';
// isMockApi — из api.config
import { generateRouteApi } from './lead-route.api';
// generateRouteApi — запросы к API
import { generateRouteMock } from './lead-route.mock';
// generateRouteMock — мок-данные для режима без бэкенда

/**
 * @param {object} payload
 * @returns {Promise<object>}
 */
export function generateRoute(payload) {
   if (isMockApi) {
      return generateRouteMock(payload);
   }

   return generateRouteApi(payload);
}
