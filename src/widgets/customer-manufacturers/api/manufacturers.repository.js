import { isMockApi } from '../../../shared/config/api.config';
// isMockApi — из api.config
import { normalizeManufacturer } from '../model/manufacturers.helpers';
// normalizeManufacturer — из manufacturers.helpers
import {
   approveManufacturerRequestApi,
   attachManufacturerApi,
   attachManufacturerToLeadApi,
   detachManufacturerApi,
   detachManufacturerFromLeadApi,
   fetchManufacturerRequestsApi,
   fetchMyManufacturersApi,
   rejectManufacturerRequestApi,
   searchManufacturersApi,
} from './manufacturers.api';
// approveManufacturerRequestApi, attachManufacturerApi, attachManufacturerToLeadApi,
//    detachManufacturerApi, detachManufacturerFromLeadApi, fetchManufacturerRequestsApi,
//    fetchMyManufacturersApi, rejectManufacturerRequestApi, searchManufacturersApi —
//    запросы к API
import {
   approveManufacturerRequestMock,
   attachManufacturerMock,
   attachManufacturerToLeadMock,
   detachManufacturerFromLeadMock,
   detachManufacturerMock,
   fetchManufacturerRequestsMock,
   fetchMyManufacturersMock,
   getMockLeadManufacturer,
   rejectManufacturerRequestMock,
   searchManufacturersMock,
} from './manufacturers.mock-api';
// approveManufacturerRequestMock, attachManufacturerMock, attachManufacturerToLeadMock,
//    detachManufacturerFromLeadMock, detachManufacturerMock,
//    fetchManufacturerRequestsMock, fetchMyManufacturersMock, getMockLeadManufacturer,
//    rejectManufacturerRequestMock, searchManufacturersMock — запросы к API

/**
 * @param {string} query
 * @returns {Promise<object>}
 */
export function searchManufacturers(query) {
   if (isMockApi) {
      return searchManufacturersMock(query);
   }

   return searchManufacturersApi(query);
}

/**
 * @returns {Promise<object>}
 */
export function fetchMyManufacturers() {
   if (isMockApi) {
      return fetchMyManufacturersMock();
   }

   return fetchMyManufacturersApi();
}

/**
 * @returns {Promise<object>}
 */
export function fetchManufacturerRequests() {
   if (isMockApi) {
      return fetchManufacturerRequestsMock();
   }

   return fetchManufacturerRequestsApi();
}

/**
 * @param {string|number} manufacturerId
 * @returns {Promise<object>}
 */
export function approveManufacturerRequest(manufacturerId) {
   if (isMockApi) {
      return approveManufacturerRequestMock(manufacturerId);
   }

   return approveManufacturerRequestApi(manufacturerId);
}

/**
 * @param {string|number} manufacturerId
 * @returns {Promise<object>}
 */
export function rejectManufacturerRequest(manufacturerId) {
   if (isMockApi) {
      return rejectManufacturerRequestMock(manufacturerId);
   }

   return rejectManufacturerRequestApi(manufacturerId);
}

/**
 * @param {string|number} manufacturerId
 * @returns {Promise<object>}
 */
export function attachManufacturer(manufacturerId) {
   if (isMockApi) {
      return attachManufacturerMock(manufacturerId);
   }

   return attachManufacturerApi(manufacturerId);
}

/**
 * @param {string|number} manufacturerId
 * @returns {Promise<object>}
 */
export function detachManufacturer(manufacturerId) {
   if (isMockApi) {
      return detachManufacturerMock(manufacturerId);
   }

   return detachManufacturerApi(manufacturerId);
}

/**
 * @param {string|number} leadId
 * @param {string|number} manufacturerId
 * @returns {Promise<object>}
 */
export function attachManufacturerToLead(leadId, manufacturerId) {
   if (isMockApi) {
      return attachManufacturerToLeadMock(leadId, manufacturerId);
   }

   return attachManufacturerToLeadApi(leadId, manufacturerId);
}

/**
 * @param {string|number} leadId
 * @returns {Promise<object>}
 */
export function detachManufacturerFromLead(leadId) {
   if (isMockApi) {
      return detachManufacturerFromLeadMock(leadId);
   }

   return detachManufacturerFromLeadApi(leadId);
}

/**
 * @param {object[]} leads
 * @returns {object[]}
 */
export function withLeadManufacturers(leads) {
   if (isMockApi) {
      return leads.map((lead) => ({
         ...lead,
         manufacturer: normalizeManufacturer(getMockLeadManufacturer(lead.id)),
      }));
   }

   return leads.map((lead) => ({
      ...lead,
      manufacturer: normalizeManufacturer(lead.raw?.manufacturer),
   }));
}
