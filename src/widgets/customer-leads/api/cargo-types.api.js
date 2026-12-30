import { apiClient } from "../../../shared/api/api-client";
// apiClient — из api-client

/**
 * Разворачивает ответа API types груза.
 *
 * @param {*} response
 * @returns {*}
 */
function unwrapCargoTypesResponse(response) {
    const data = response?.data ?? response;

    if (Array.isArray(data)) {
        return data;
    }

    if (Array.isArray(data?.data)) {
        return data.data;
    }

    if (Array.isArray(data?.results)) {
        return data.results;
    }

    if (Array.isArray(data?.items)) {
        return data.items;
    }

    return [];
}

/**
 * @param {object|string|null|undefined} item
 * @returns {object|null}
 */
export function normalizeCargoType(item) {
    if (!item) {
        return null;
    }

    if (typeof item === 'string') {
        return {
            id: item,
            name: item,
        };
    }

    const name =
        item.name ||
        item.title ||
        item.label ||
        item.type ||
        item.cargo_type ||
        '';

    if (!name) {
        return null;
    }

    return {
        id: item.id || item.value || name,
        name,
        raw: item,
    };
}

/**
 * @param {object|object[]|null|undefined} response
 * @returns {object[]}
 */
export function normalizeCargoTypesResponse(response) {
    return unwrapCargoTypesResponse(response)
        .map(normalizeCargoType)
        .filter(Boolean);
}

/**
 * @returns {Promise<object[]>}
 */
export async function fetchCustomerCargoTypesApi() {
    const response = await apiClient.get('/customer/v1/cargo-types');

    return normalizeCargoTypesResponse(response);
}

/**
 * @param {string} search
 * @returns {Promise<object[]>}
 */
export async function searchCustomerCargoTypesApi(search) {
    const response = await apiClient.get('/customer/v1/cargo-types/search', {
        params: {
            search,
        },
    });

    return normalizeCargoTypesResponse(response);
}