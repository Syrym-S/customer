function getForwardersList(response) {
    if (Array.isArray(response)) {
        return response;
    }

    return Array.isArray(response?.results) ? response.results : [];
}

function getForwarderIdFromApi(apiForwarder) {
    return apiForwarder?.id ?? apiForwarder?._id ?? '';
}

export function normalizeForwardersSearchResponse(response) {
    return getForwardersList(response).filter((apiForwarder) =>
        Boolean(getForwarderIdFromApi(apiForwarder)),
    );
}

