import axios from 'axios';
// axios: HTTP-клиент для запросов к API

import { fetchNotificationWsTokenApi } from './notifications-ws.api';
// fetchNotificationWsTokenApi — запросы к API
import { getNotificationRealtimeConfig } from '../lib/notification-realtime-config';
// getNotificationRealtimeConfig — из notification-realtime-config

// Сервис уведомлений живёт на своём хосте и не знает про WP-сессию, поэтому
// запросы идут мимо apiClient: вместо nonce и cookie — Bearer-токен, который
// выдаёт WP по /notif/v1/token (тот же, что авторизует сокет).
/**
 * Собирает config request.
 *
 * @returns {Promise<object>}
 */
async function buildRequestConfig() {
   const { push, role } = getNotificationRealtimeConfig();

   const response = await fetchNotificationWsTokenApi();
   const token =
      response?.token || response?.data?.token || response?.access_token || '';

   if (!token) {
      throw new Error('Notification service token was not returned');
   }

   return {
      endpoint: push,
      role,
      headers: { Authorization: `Bearer ${token}` },
   };
}

/**
 * @param {string} pushToken
 * @returns {Promise<object>}
 */
export async function savePushTokenApi(pushToken) {
   const { endpoint, role, headers } = await buildRequestConfig();

   const response = await axios.post(
      endpoint,
      { role, token: pushToken, device: 'web' },
      { headers },
   );

   return response.data;
}

/**
 * @param {string} pushToken
 * @returns {Promise<object>}
 */
export async function deletePushTokenApi(pushToken) {
   const { endpoint, role, headers } = await buildRequestConfig();

   // Токен обязателен: без него сервис отвяжет уведомления на всех устройствах
   // пользователя, а не только в этом браузере.
   const response = await axios.delete(endpoint, {
      headers,
      data: { role, token: pushToken },
   });

   return response.data;
}
