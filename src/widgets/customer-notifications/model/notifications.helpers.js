import i18n from '../../../shared/i18n';
import { formatApiDateTime } from '../../../shared/helpers/date.helpers';
import { appBasename } from '../../../shared/api/api-client';

import {
    getNotificationMessageText,
    getNotificationThemeText,
} from '../lib/notification-texts';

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

export function getNotificationId(notification) {
    return notification?.id || '';
}

export function getNotificationTitle(notification) {
    return (
        getNotificationThemeText(notification) ||
        i18n.t("common.severity.notice")
    );
}

export function getNotificationDescription(notification) {
    return (
        getNotificationMessageText(notification) ||
        i18n.t("notifications.noDescription")
    );
}

export function getNotificationCreatedAt(notification) {
    return notification?.created_at || '';
}

export function getNotificationLink(notification) {
    return notification?.link || '';
}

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

export function isNotificationUnread(notification) {
    return notification?.is_viewed === false;
}

export function formatNotificationDate(value) {
    return formatApiDateTime(value, i18n.t("common.empty.dateNotSpecified"));
}

