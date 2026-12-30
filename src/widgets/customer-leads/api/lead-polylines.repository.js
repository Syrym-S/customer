import { isMockApi } from '../../../shared/config/api.config';
// isMockApi — из api.config
import { getLeadId } from '../model/lead.helpers';
// getLeadId — из lead.helpers
import {
   LEAD_POLYLINES_BATCH_LIMIT,
   fetchLeadPolylinesApi,
} from './lead-polylines.api';
// LEAD_POLYLINES_BATCH_LIMIT, fetchLeadPolylinesApi — запросы к API
import { fetchLeadPolylinesMock } from './lead-polylines.mock';
// fetchLeadPolylinesMock — мок-данные для режима без бэкенда

/**
 * Вспомогательная функция: ids заказа chunk.
 *
 * @param {*} leadIds
 * @param {number} chunkSize
 * @returns {*}
 */
function chunkLeadIds(leadIds, chunkSize) {
   const chunks = [];

   for (let index = 0; index < leadIds.length; index += chunkSize) {
      chunks.push(leadIds.slice(index, index + chunkSize));
   }

   return chunks;
}

/**
 * @param {object[]} leads
 * @param {{ signal?: AbortSignal }} [options]
 * @returns {Promise<object[]>}
 */
export async function fetchLeadPolylines(leads, { signal } = {}) {
   const leadsWithId = (leads || []).filter((lead) => Boolean(getLeadId(lead)));

   if (!leadsWithId.length) {
      return [];
   }

   if (isMockApi) {
      return fetchLeadPolylinesMock(leadsWithId);
   }

   const leadIds = leadsWithId.map((lead) => String(getLeadId(lead)));

   const responses = await Promise.all(
      chunkLeadIds(leadIds, LEAD_POLYLINES_BATCH_LIMIT).map((chunk) =>
         fetchLeadPolylinesApi(chunk, { signal }),
      ),
   );

   return responses.flat();
}
