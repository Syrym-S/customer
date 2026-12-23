import i18n from '../../../shared/i18n';
import { formatApiDateTime } from '../../../shared/helpers/date.helpers';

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

export function isNotificationUnread(notification) {
    if (!notification) {
        return false;
    }

    const isViewed = notification.is_viewed;

    if (isViewed === undefined || isViewed === null || isViewed === '') {
        return false;
    }

    return isViewed === false || Number(isViewed) === 0;
}

export function formatNotificationDate(value) {
    return formatApiDateTime(value, i18n.t("common.empty.dateNotSpecified"));
}

