import { apiClient } from '../../../shared/api/api-client';
// apiClient — из api-client

// Unauthenticated endpoint — token is required for the backend to authorize
// the request even though lead_id alone is in the path.
/**
 * @param {string|number} leadId
 * @param {string} token
 * @returns {Promise<object>}
 */
export async function getSharedLeadApi(leadId, token) {
   const response = await apiClient.get(`/customer/v1/shared-lead/${leadId}`, {
      params: { token },
      skipAuthRedirect: true,
   });

   return response.data;
}
