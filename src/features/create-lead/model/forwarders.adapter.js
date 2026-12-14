function getForwardersList(response) {
    if (Array.isArray(response)) {
        return response;
    }

    if (Array.isArray(response?.results)) {
        return response.results;
    }

    if (Array.isArray(response?.data)) {
        return response.data;
    }

    if (Array.isArray(response?.forwarders)) {
        return response.forwarders;
    }

    return [];
}

function getForwarderIdFromApi(apiForwarder) {
    return apiForwarder?.id ?? apiForwarder?._id ?? apiForwarder?.ID ?? '';
}

export function normalizeForwardersSearchResponse(response) {
    return getForwardersList(response).filter((apiForwarder) =>
        Boolean(getForwarderIdFromApi(apiForwarder)),
    );
}

