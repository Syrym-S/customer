import { apiClient } from '../../../shared/api/api-client';
// apiClient — из api-client
import { isMockApi } from '../../../shared/config/api.config';
// isMockApi — из api.config
import {
   acceptPartnerContractMock,
   createPartnerContractMock,
   denyPartnerContractMock,
   fetchPartnerContractCounterpartiesMock,
   fetchPartnerContractFileMock,
   fetchPartnerContractMock,
   fetchPartnerContractsMock,
   leavePartnerContractMock,
   resendPartnerContractMock,
} from './partner-contracts.mock-api';
// acceptPartnerContractMock, createPartnerContractMock, denyPartnerContractMock,
//    fetchPartnerContractCounterpartiesMock, fetchPartnerContractFileMock,
//    fetchPartnerContractMock, fetchPartnerContractsMock, leavePartnerContractMock,
//    resendPartnerContractMock — запросы к API

const BASE_PATH = '/customer/v1/agreements';

const MULTIPART_HEADERS = {
   headers: {
      'Content-Type': 'multipart/form-data',
   },
};

/**
 * @param {{ page?: number, perPage?: number }} [pagination]
 * @returns {Promise<object>}
 */
export async function fetchPartnerContracts({ page = 1, perPage = 20 } = {}) {
   if (isMockApi) {
      return fetchPartnerContractsMock({ page, perPage });
   }

   const response = await apiClient.get(BASE_PATH, {
      params: {
         page,
         per_page: perPage,
      },
   });

   return response.data;
}

/**
 * @param {{ q?: string, limit?: number }} [query]
 * @returns {Promise<object>}
 */
export async function fetchPartnerContractCounterparties({ q = '', limit = 20 } = {}) {
   if (isMockApi) {
      return fetchPartnerContractCounterpartiesMock({ q, limit });
   }

   const response = await apiClient.get(`${BASE_PATH}/counterparties`, {
      params: {
         ...(q ? { q } : {}),
         limit,
      },
   });

   return response.data;
}

/**
 * @param {string|number} contractId
 * @returns {Promise<object>}
 */
export async function fetchPartnerContract(contractId) {
   if (isMockApi) {
      return fetchPartnerContractMock(contractId);
   }

   const response = await apiClient.get(`${BASE_PATH}/${contractId}`);

   return response.data;
}

/**
 * @param {string|number} contractId
 * @returns {Promise<object>}
 */
export async function fetchPartnerContractFile(contractId) {
   if (isMockApi) {
      return fetchPartnerContractFileMock(contractId);
   }

   const response = await apiClient.get(`${BASE_PATH}/${contractId}/file`, {
      responseType: 'blob',
   });

   return response.data;
}

/**
 * @param {{ title: string, file: File, participants?: Array<string|number>, isSignable?: boolean }} input
 * @returns {Promise<object>}
 */
export async function createPartnerContract({
   title,
   file,
   participants,
   isSignable,
}) {
   if (isMockApi) {
      return createPartnerContractMock({ title, file, participants, isSignable });
   }

   const formData = new FormData();

   formData.append('title', String(title ?? '').trim());
   formData.append('file', file);

   (participants ?? []).forEach((participantId) => {
      formData.append('participants[]', participantId);
   });

   if (isSignable) {
      formData.append('is_signable', 'true');
   }

   const response = await apiClient.post(BASE_PATH, formData, MULTIPART_HEADERS);

   return response.data;
}

/**
 * @param {string|number} contractId
 * @returns {Promise<object>}
 */
export async function acceptPartnerContract(contractId) {
   if (isMockApi) {
      return acceptPartnerContractMock(contractId);
   }

   const response = await apiClient.post(`${BASE_PATH}/${contractId}/accept`);

   return response.data;
}

/**
 * @param {string|number} contractId
 * @returns {Promise<object>}
 */
export async function denyPartnerContract(contractId) {
   if (isMockApi) {
      return denyPartnerContractMock(contractId);
   }

   const response = await apiClient.post(`${BASE_PATH}/${contractId}/deny`);

   return response.data;
}

/**
 * @param {string|number} contractId
 * @param {{ file?: File|null }} [options]
 * @returns {Promise<object>}
 */
export async function resendPartnerContract(contractId, { file } = {}) {
   if (isMockApi) {
      return resendPartnerContractMock(contractId, { file });
   }

   if (!file) {
      const response = await apiClient.post(`${BASE_PATH}/${contractId}/resend`);

      return response.data;
   }

   const formData = new FormData();

   formData.append('file', file);

   const response = await apiClient.post(
      `${BASE_PATH}/${contractId}/resend`,
      formData,
      MULTIPART_HEADERS,
   );

   return response.data;
}

/**
 * @param {string|number} contractId
 * @returns {Promise<object>}
 */
export async function leavePartnerContract(contractId) {
   if (isMockApi) {
      return leavePartnerContractMock(contractId);
   }

   const response = await apiClient.post(`${BASE_PATH}/${contractId}/leave`);

   return response.data;
}
