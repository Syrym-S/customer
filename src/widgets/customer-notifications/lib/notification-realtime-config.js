import { isStaging } from '../../../shared/api/api-client';
// isStaging — из api-client
import { getCurrentUserId } from '../../../shared/helpers/current-user.helpers';
// getCurrentUserId — из current-user.helpers
import { getSessionNotifWsConfig } from '../../../shared/model/session.store';
// getSessionNotifWsConfig — глобальное состояние

export const NOTIFICATION_TRANSPORT_DRIVERS = {
    RAW_WS: 'raw-ws',
    REVERB: 'reverb',
};

const RAW_WS_DRIVER_ALIASES = new Set(['raw-ws', 'raw', 'ws', 'legacy', 'old']);
const REVERB_DRIVER_ALIASES = new Set(['reverb', 'echo', 'laravel-echo', 'new']);

const NOTIFICATION_WS_BASE_URL = 'wss://notification.360logistics.kz';

export const DEFAULT_NOTIFICATION_WS_URL = isStaging
    ? `${NOTIFICATION_WS_BASE_URL}/staging/socket`
    : `${NOTIFICATION_WS_BASE_URL}/socket`;

export const DEFAULT_PUSH_ENDPOINT = isStaging
    ? 'https://notification.staging.360logistics.kz/api/push-token'
    : 'https://notification.v2.360logistics.kz/api/push-token';

export const NOTIFICATION_CHANNEL_ROLE = 'customer';

const BROADCASTING_AUTH_PATH = '/api/broadcasting/auth';

/**
 * Читает source config realtime.
 *
 * @returns {*}
 */
function readRealtimeConfigSource() {
    return (
        getSessionNotifWsConfig() ||
        window.NotifWS_Config ||
        window.NotificationWS_Config ||
        null
    );
}

/**
 * Проверяет present config realtime уведомления.
 *
 * @returns {boolean}
 */
export function isNotificationRealtimeConfigPresent() {
    const config = readRealtimeConfigSource();

    return Boolean(
        config &&
            typeof config === 'object' &&
            Object.keys(config).length > 0,
    );
}

/**
 * Возвращает config realtime уведомления.
 *
 * @returns {object}
 */
export function getNotificationRealtimeConfig() {
    const config = readRealtimeConfigSource() || {};

    const reverbHost = String(
        config.reverb_host || config.reverbHost || '',
    ).trim();

    return {
        driver: String(config.driver || '')
            .trim()
            .toLowerCase(),
        ws: config.ws || config.wsUrl || config.url || '',
        push:
            String(config.push || config.pushUrl || '').trim() ||
            DEFAULT_PUSH_ENDPOINT,
        reverbHost,
        reverbKey: String(config.reverb_key || config.reverbKey || '').trim(),
        authEndpoint:
            config.auth ||
            config.authEndpoint ||
            (reverbHost ? `https://${reverbHost}${BROADCASTING_AUTH_PATH}` : ''),
        userId: config.user ?? config.user_id ?? getCurrentUserId(),
        role: String(config.role || NOTIFICATION_CHANNEL_ROLE).trim(),
        channel: config.channel || '',
        event: config.event || '',
        debug: Boolean(config.debug),
    };
}

/**
 * Убирает prefix private.
 *
 * @param {*} channel
 * @returns {string}
 */
function stripPrivatePrefix(channel) {
    return String(channel || '')
        .trim()
        .replace(/^private-/, '');
}

/**
 * Определяет названия channel уведомления.
 *
 * @param {*} [channelFromToken]
 * @returns {*}
 */
export function resolveNotificationChannelName(channelFromToken = '') {
    const config = getNotificationRealtimeConfig();
    const explicitChannel = stripPrivatePrefix(
        channelFromToken || config.channel,
    );

    if (explicitChannel) {
        return explicitChannel;
    }

    if (!config.role || !config.userId) {
        return '';
    }

    return `notifications.${config.role}.${config.userId}`;
}

/**
 * Определяет водителя transport уведомления.
 *
 * @returns {*}
 */
export function resolveNotificationTransportDriver() {
    const { driver, reverbHost, reverbKey } = getNotificationRealtimeConfig();

    if (REVERB_DRIVER_ALIASES.has(driver)) {
        return NOTIFICATION_TRANSPORT_DRIVERS.REVERB;
    }

    if (RAW_WS_DRIVER_ALIASES.has(driver)) {
        return NOTIFICATION_TRANSPORT_DRIVERS.RAW_WS;
    }

    if (reverbHost && reverbKey) {
        return NOTIFICATION_TRANSPORT_DRIVERS.REVERB;
    }

    return NOTIFICATION_TRANSPORT_DRIVERS.RAW_WS;
}

/**
 * Проверяет enabled debug realtime уведомления.
 *
 * @returns {*}
 */
export function isNotificationRealtimeDebugEnabled() {
    return getNotificationRealtimeConfig().debug;
}

/**
 * Вспомогательная функция: realtime уведомления debug.
 *
 * @param {...*} args
 * @returns {void}
 */
export function debugNotificationRealtime(...args) {
    if (isNotificationRealtimeDebugEnabled()) {
        console.log(...args);
    }
}
