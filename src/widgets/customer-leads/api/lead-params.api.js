import { apiClient } from '../../../shared/api/api-client';
// apiClient — из api-client
import { leadTransportationFields } from '../model/lead-transportation.helpers';
// leadTransportationFields — из lead-transportation.helpers

/**
 * Приводит к единому виду варианта param заказа.
 *
 * @param {*} item
 * @returns {object|null}
 */
function normalizeLeadParamOption(item) {
   if (!item) {
      return null;
   }

   const name = item.name ?? item.label ?? item.value;

   if (!name) {
      return null;
   }

   return { value: name, label: name };
}

/**
 * @param {unknown} list
 * @returns {Array<{ value: string, label: string }>}
 */
function normalizeLeadParamList(list) {
   return Array.isArray(list)
      ? list.map(normalizeLeadParamOption).filter(Boolean)
        
      : [];
}

/**
 * @param {object|null|undefined} response
 * @returns {object}
 */
export function normalizeLeadParamsResponse(response) {
   const data = response?.data ?? response ?? {};

   return {
      loadingType: normalizeLeadParamList(
         data[leadTransportationFields.loadingType],
      ),
      packagingType: normalizeLeadParamList(
         data[leadTransportationFields.packagingType],
      ),
      compositionType: normalizeLeadParamList(
         data[leadTransportationFields.compositionType],
      ),
      transportType: normalizeLeadParamList(
         data[leadTransportationFields.transportType],
      ),
   };
}

/**
 * @returns {Promise<object>}
 */
export async function fetchLeadParamsApi() {
   const response = await apiClient.get('/customer/v1/lead-params');

   return response.data;
}
