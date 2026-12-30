import Echo from 'laravel-echo';
// laravel-echo: подписка на серверные события
import Pusher from 'pusher-js';
// pusher-js: WebSocket-транспорт, требуется Laravel Echo

window.Pusher = Pusher;

const REVERB_WSS_PORT = 443;
const REVERB_FORCE_TLS = true;
const REVERB_DEFAULT_TRANSPORTS = ['ws', 'wss'];

/**
 * @param {object} options
 * @param {string} options.key
 * @param {string} options.wsHost
 * @param {string} options.authEndpoint
 * @param {string} [options.token]
 * @param {Record<string, string>} [options.authHeaders]
 * @param {string[]} [options.enabledTransports]
 * @returns {import('laravel-echo').default}
 */
export function createReverbEcho({
   key,
   wsHost,
   authEndpoint,
   token,
   authHeaders,
   enabledTransports = REVERB_DEFAULT_TRANSPORTS,
}) {
   if (!key) {
      throw new Error('Reverb app key is missing');
   }

   if (!wsHost) {
      throw new Error('Reverb ws host is missing');
   }

   if (!authEndpoint) {
      throw new Error('Reverb auth endpoint is missing');
   }

   return new Echo({
      broadcaster: 'reverb',
      key,
      wsHost: normalizeReverbWsHost(wsHost),
      wssPort: REVERB_WSS_PORT,
      forceTLS: REVERB_FORCE_TLS,
      enabledTransports,
      authEndpoint,
      withoutInterceptors: true,
      auth: {
         headers: {
            ...(token && { Authorization: `Bearer ${token}` }),
            ...authHeaders,
         },
      },
   });
}

/**
 * @param {string|null|undefined} value
 * @returns {string}
 */
export function normalizeReverbWsHost(value) {
   const rawHost = String(value || '').trim();

   if (!rawHost) {
      return '';
   }

   const hasProtocol = /^[a-z]+:\/\//i.test(rawHost);

   try {
      return new URL(hasProtocol ? rawHost : `wss://${rawHost}`).hostname;
   } catch {
      return rawHost.replace(/^\/+/, '').split('/')[0];
   }
}

/**
 * @param {object|null|undefined} echo
 * @param {string} [logLabel]
 * @returns {void}
 */
export function disconnectReverbEcho(echo, logLabel = 'Reverb') {
   if (!echo) {
      return;
   }

   try {
      echo.disconnect();
   } catch (error) {
      console.warn(`${logLabel}: error disconnecting Echo`, error);
   }
}
