import { isMockApi } from '../../../shared/config/api.config';
// isMockApi — из api.config
import { createLeadApi } from './create-lead.api';
// createLeadApi — запросы к API
import { createLeadMock } from './create-lead.mock-api';
// createLeadMock — запросы к API

/**
 * @param {object} payload
 * @returns {Promise<object>}
 */
export function createLead(payload) {
   if (isMockApi) {
      return createLeadMock(payload);
   }

   return createLeadApi(payload);
}
