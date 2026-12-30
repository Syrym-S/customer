import { apiClient } from "../../../shared/api/api-client";
// apiClient — из api-client
import { mapTenderLeadsSearchFromApi } from "../model/tender.adapter";
// mapTenderLeadsSearchFromApi — приведение ответа API к модели

/**
 * @param {{ page?: number, limit?: number, status?: string, publicationType?: string, search?: string }} [params]
 * @returns {Promise<object>}
 */
export async function fetchCustomerTenders({
    page = 1,
    limit = 10,
    status,
    publicationType,
    search,
} = {}) {
    const params = { page, per_page: limit };

    if (status && status !== "all") {
        params.status = status;
    }

    if (publicationType && publicationType !== "all") {
        params.publication_type = publicationType;
    }

    const normalizedSearch = String(search ?? "").trim();

    if (normalizedSearch) {
        params.name = normalizedSearch;
    }

    const response = await apiClient.get("/customer/v1/tenders", {
        params,
    });

    return response.data;
}

/**
 * @param {string|number} tenderId
 * @returns {Promise<object>}
 */
export async function fetchCustomerTenderById(tenderId) {
    const response = await apiClient.get(`/customer/v1/tender/${tenderId}`);

    return response.data;
}

/**
 * @param {object} payload
 * @returns {Promise<object>}
 */
export async function createCustomerTender(payload) {
    const response = await apiClient.post(
        "/customer/v1/tender/create",
        payload,
    );

    return response.data;
}

/**
 * @param {string|number} tenderId
 * @param {string|number} participantId
 * @returns {Promise<object>}
 */
export async function addTenderParticipant(tenderId, participantId) {
    const response = await apiClient.post(
        `/customer/v1/tender/${tenderId}/participant`,
        {
            participant_id: participantId,
        },
    );

    return response.data;
}

/**
 * @param {string|number} tenderId
 * @param {number} betIndex
 * @returns {Promise<object>}
 */
export async function acceptTenderBet(tenderId, betIndex) {
    const response = await apiClient.post(
        `/customer/v1/tender/${tenderId}/bet/${betIndex}/win`,
    );

    return response.data;
}

/**
 * @param {string|number} tenderId
 * @param {string|number} forwarderId
 * @returns {Promise<object>}
 */
export async function deleteTenderParticipant(tenderId, forwarderId) {
    const response = await apiClient.delete(
        `/customer/v1/tender/${tenderId}/participant/${forwarderId}`,
    );

    return response.data;
}

/**
 * @param {string|number} tenderId
 * @returns {Promise<object>}
 */
export async function cancelCustomerTender(tenderId) {
    const response = await apiClient.post(
        `/customer/v1/tender/${tenderId}/cancel`,
    );

    return response.data;
}

/**
 * @param {{ q?: string, status?: string, page?: number, perPage?: number }} [params]
 * @returns {Promise<object>}
 */
export async function searchTenderLeadsApi({
    q = "",
    status,
    page = 1,
    perPage = 10,
} = {}) {
    const params = {
        page,
        per_page: perPage,
    };

    const normalizedQuery = String(q ?? "").trim();

    if (normalizedQuery) {
        params.q = normalizedQuery;
    }

    if (status && status !== "all") {
        params.status = status;
    }

    const response = await apiClient.get("/customer/v1/tenders/leads/search", {
        params,
    });

    return mapTenderLeadsSearchFromApi(response.data);
}

/**
 * @param {string|number} tenderId
 * @param {object} payload
 * @returns {Promise<object>}
 */
export async function updateCustomerTender(tenderId, payload) {
    const response = await apiClient.put(
        `/customer/v1/tender/${tenderId}/update`,
        payload,
    );

    return response.data;
}

/**
 * @param {string|number} tenderId
 * @returns {Promise<object>}
 */
export async function startCustomerTender(tenderId) {
    const response = await apiClient.post(
        `/customer/v1/tender/${tenderId}/start`,
    );

    return response.data;
}

/**
 * @param {string|number} leadId
 * @returns {Promise<object>}
 */
export async function fetchTenderLeadFiles(leadId) {
    const response = await apiClient.get(`/customer/v1/leads/${leadId}/files`);

    return response.data;
}
