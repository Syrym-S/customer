import { apiClient } from '../../../shared/api/api-client';
// apiClient — из api-client

/**
 * @param {{ signal?: AbortSignal }} [options]
 * @returns {Promise<object>}
 */
export async function fetchNotificationWsTokenApi({ signal } = {}) {
    const response = await apiClient.get('/notif/v1/token', {
        signal,
    });

    return response.data;
}
