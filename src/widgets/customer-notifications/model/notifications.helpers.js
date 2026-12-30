import i18n from '../../../shared/i18n';
// i18n — вспомогательная функция модуля
import { formatApiDateTime } from '../../../shared/helpers/date.helpers';
// formatApiDateTime — из date.helpers
import { appBasename } from '../../../shared/api/api-client';
// appBasename — из api-client

import {
    getNotificationMessageText,
    getNotificationThemeText,
} from '../lib/notification-texts';
// getNotificationMessageText, getNotificationThemeText — из notification-texts

/**
 * @param {object|object[]|null|undefined} response
 * @returns {object[]}
 */
export function normalizeNotificationsResponse(response) {
    if (Array.isArray(response)) {
        return response;
    }

    if (Array.isArray(response?.results)) {
        return response.results;
    }

    if (Array.isArray(response?.data)) {
        return response.data;
    }

    if (Array.isArray(response?.data?.results)) {
        return response.data.results;
    }

    if (Array.isArray(response?.notifications)) {
        return response.notifications;
    }

    if (Array.isArray(response?.items)) {
        return response.items;
    }

    return [];
}

/**
 * @param {object|null|undefined} response
 * @returns {object|null}
 */
export function normalizeNotificationDetailsResponse(response) {
    if (!response) {
        return null;
    }

    if (response?.result && typeof response.result === 'object') {
        return response.result;
    }

    if (response?.data && typeof response.data === 'object') {
        return response.data;
    }

    if (response?.notification && typeof response.notification === 'object') {
        return response.notification;
    }

    return response;
}

/**
 * @param {object|null|undefined} notification
 * @returns {string}
 */
export function getNotificationId(notification) {
    return notification?.id || '';
}

/**
 * @param {object|null|undefined} notification
 * @returns {string}
 */
export function getNotificationTitle(notification) {
    return (
        getNotificationThemeText(notification) ||
        i18n.t("common.severity.notice")
    );
}

/**
 * @param {object|null|undefined} notification
 * @returns {string}
 */
export function getNotificationDescription(notification) {
    return (
        getNotificationMessageText(notification) ||
        i18n.t("notifications.noDescription")
    );
}

/**
 * @param {object|null|undefined} notification
 * @returns {string}
 */
export function getNotificationCreatedAt(notification) {
    return notification?.created_at || '';
}

/**
 * @param {object|null|undefined} notification
 * @returns {string}
 */
export function getNotificationLink(notification) {
    return notification?.link || '';
}

/**
 * @param {object|null|undefined} notification
 * @returns {boolean}
 */
export function isRealtimeOnlyNotification(notification) {
    return notification?.is_realtime_only === true;
}

const CUSTOMER_ENTITY_PATH_SEGMENTS = {
    leads: 'leads',
    tenders: 'tenders',
    factorings: 'factorings',
    factoring: 'factorings',
    agreements: 'contracts',
    agreement: 'contracts',
    contracts: 'contracts',
};

const CUSTOMER_PATH_PREFIX = '/customer';

/**
 * Убирает базового пути app.
 *
 * @param {string} pathname
 * @returns {*}
 */
function stripAppBasename(pathname) {
    if (appBasename === '/' || !appBasename) {
        return pathname;
    }

    if (pathname === appBasename) {
        return '/';
    }

    return pathname.startsWith(`${appBasename}/`)
        ? pathname.slice(appBasename.length)
        : pathname;
}

/**
 * @param {string|null|undefined} pathname
 * @returns {string}
 */
export function resolveCustomerNotificationAppPath(pathname) {
    const normalizedPathname = stripAppBasename(String(pathname || ''));

    for (const [segment, appSegment] of Object.entries(
        CUSTOMER_ENTITY_PATH_SEGMENTS,
    )) {
        for (const prefix of [`${CUSTOMER_PATH_PREFIX}/${segment}/`, `/${segment}/`]) {
            if (!normalizedPathname.startsWith(prefix)) {
                continue;
            }

            const entityPath = normalizedPathname.slice(prefix.length);

            if (!entityPath) {
                continue;
            }

            return `${CUSTOMER_PATH_PREFIX}/${appSegment}/${entityPath}`;
        }
    }

    return '';
}

/**
 * @param {object|null|undefined} notification
 * @returns {boolean}
 */
export function isNotificationUnread(notification) {
    return notification?.is_viewed === false;
}

/**
 * @param {string|null|undefined} value
 * @returns {string}
 */
export function formatNotificationDate(value) {
    return formatApiDateTime(value, i18n.t("common.empty.dateNotSpecified"));
}

