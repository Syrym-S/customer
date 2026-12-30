import { mockLeads } from '../../../widgets/customer-leads/model/leads.mock';
// mockLeads — мок-данные для режима без бэкенда
import { mapMockCargosTnved } from '../../../widgets/customer-leads/api/leads.mock-api';
// mapMockCargosTnved — запросы к API
import { getCurrentUserId } from '../../../shared/helpers/current-user.helpers';
// getCurrentUserId — из current-user.helpers

/**
 * @param {object} [payload]
 * @returns {Promise<object>}
 */
export async function createLeadMock(payload = {}) {
   const isDraft = Boolean(payload.is_draft);
   const currentUserId = getCurrentUserId();

   const createdLead = {
      ...payload,
      cargos: mapMockCargosTnved(payload.cargos),
      id: `mock-lead-${Date.now()}`,
      status: payload.status || 'new',
      is_draft: isDraft,
      created_at: isDraft ? null : new Date().toISOString(),
      createdBy: currentUserId,
   };

   mockLeads.unshift(createdLead);

   return createdLead;
}
