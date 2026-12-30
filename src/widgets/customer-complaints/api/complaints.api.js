import { apiClient } from '../../../shared/api/api-client';
// apiClient — из api-client

/**
 * @returns {Promise<object>}
 */
export async function fetchComplaints() {
   const response = await apiClient.get('/customer/v1/complaints');

   return response.data;
}

/**
 * @param {string|number} complaintId
 * @returns {Promise<object>}
 */
export async function fetchComplaintById(complaintId) {
   const response = await apiClient.get(
      `/customer/v1/complaints/${encodeURIComponent(complaintId)}`,
   );

   return response.data;
}

/**
 * @returns {Promise<object>}
 */
export async function fetchComplaintTargets() {
   const response = await apiClient.get('/customer/v1/complaints/targets');

   return response.data;
}

/**
 * @param {{ request: string, target?: { type: string, id: string|number }|null, files: File[] }} input
 * @returns {Promise<object>}
 */
export async function createComplaint({ request, target, files }) {
   const formData = new FormData();

   formData.append('request', request);

   if (target) {
      formData.append('target_type', target.type);
      formData.append('target_id', target.id);
   }

   for (const file of files) {
      formData.append('files[]', file);
   }

   const response = await apiClient.post('/customer/v1/complaints', formData);

   return response.data;
}
