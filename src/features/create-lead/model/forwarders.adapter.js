/**
 * Возвращает списка экспедиторов.
 *
 * @param {*} response
 * @returns {*}
 */
function getForwardersList(response) {
    if (Array.isArray(response)) {
        return response;
    }

    return Array.isArray(response?.results) ? response.results : [];
}

/**
 * Возвращает api from идентификатора экспедитора.
 *
 * @param {*} apiForwarder
 * @returns {*}
 */
function getForwarderIdFromApi(apiForwarder) {
    return apiForwarder?.id ?? apiForwarder?._id ?? '';
}

/**
 * @param {object|object[]|null|undefined} response
 * @returns {object[]}
 */
export function normalizeForwardersSearchResponse(response) {
    return getForwardersList(response).filter((apiForwarder) =>
        Boolean(getForwarderIdFromApi(apiForwarder)),
    );
}

