import { apiClient } from "../../../shared/api/api-client";
// apiClient — из api-client

/**
 * @param {string|number} leadId
 * @returns {Promise<object>}
 */
export async function fetchLeadDocuments(leadId) {
  const response = await apiClient.get(`/customer/v1/leads/${leadId}/files`);

  return response.data;
}

/**
 * @param {string|number} leadId
 * @param {{ file: File, name?: string, context?: string }} input
 * @returns {Promise<object>}
 */
export async function uploadLeadDocument(leadId, { file, name, context }) {
  const formData = new FormData();

  formData.append("file", file);
  formData.append("name", name || file.name);
  formData.append("context", context || "");

  const response = await apiClient.post(
    `/customer/v1/leads/${leadId}/files/upload`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    },
  );

  return response.data;
}

/**
 * @param {string|number} leadId
 * @param {string} path
 * @returns {Promise<object>}
 */
export async function deleteLeadDocument(leadId, path) {
  const response = await apiClient.delete(
    `/customer/v1/leads/${leadId}/files/delete/`,
    {
      data: { path },
    },
  );

  return response.data;
}
