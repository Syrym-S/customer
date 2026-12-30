import { apiClient } from '../../../shared/api/api-client';
// apiClient — из api-client
import { isMockApi } from '../../../shared/config/api.config';
// isMockApi — из api.config
import {
   deleteLeadApi,
   exportLeadsReportApi,
   fetchCustomerLeadByIdApi,
   fetchCustomerLeadsApi,
   publishLeadApi,
} from './leads.api';
// deleteLeadApi, exportLeadsReportApi, fetchCustomerLeadByIdApi, fetchCustomerLeadsApi,
//    publishLeadApi — запросы к API
import {
   deleteLeadMock,
   exportLeadsReportMock,
   fetchCustomerLeadByIdMock,
   fetchCustomerLeadsMock,
   publishLeadMock,
   updateCustomerLeadMock,
} from './leads.mock-api';
// deleteLeadMock, exportLeadsReportMock, fetchCustomerLeadByIdMock,
//    fetchCustomerLeadsMock, publishLeadMock, updateCustomerLeadMock — запросы к API

/**
 * @param {import('./leads.api.js').object} [params]
 * @returns {Promise<object>}
 */
export function fetchCustomerLeads(params) {
   if (isMockApi) {
      return fetchCustomerLeadsMock(params);
   }

   return fetchCustomerLeadsApi(params);
}

/**
 * @param {string|number} leadId
 * @returns {Promise<object>}
 */
export function fetchCustomerLeadById(leadId) {
   if (isMockApi) {
      return fetchCustomerLeadByIdMock(leadId);
   }

   return fetchCustomerLeadByIdApi(leadId);
}

/**
 * @param {string|number} leadId
 * @param {object} payload
 * @returns {Promise<object>}
 */
export async function updateCustomerLeadApi(leadId, payload) {
   const response = await apiClient.post(
      `/customer/v1/leads/${leadId}/update`,
      payload,
   );

   return response.data;
}

/**
 * @param {string|number} leadId
 * @param {object} payload
 * @returns {Promise<object>}
 */
export function updateCustomerLead(leadId, payload) {
   if (isMockApi) {
      return updateCustomerLeadMock(leadId, payload);
   }

   return updateCustomerLeadApi(leadId, payload);
}

/**
 * @param {string|number} leadId
 * @returns {Promise<object>}
 */
export function publishLead(leadId) {
   if (isMockApi) {
      return publishLeadMock(leadId);
   }

   return publishLeadApi(leadId);
}

/**
 * @param {string|number} leadId
 * @returns {Promise<object>}
 */
export function deleteLead(leadId) {
   if (isMockApi) {
      return deleteLeadMock(leadId);
   }

   return deleteLeadApi(leadId);
}

/**
 * @param {{ dateFrom?: string, dateTo?: string }} [params]
 * @returns {Promise<import('./leads.api.js').object>}
 */
export function exportLeadsReport(params) {
   if (isMockApi) {
      return exportLeadsReportMock(params);
   }

   return exportLeadsReportApi(params);
}
