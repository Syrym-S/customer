import i18n from '../../../shared/i18n';
// i18n — вспомогательная функция модуля
import { formatApiDateTime } from '../../../shared/helpers/date.helpers';
// formatApiDateTime — из date.helpers

import {
    getNotificationMessageText,
    getNotificationThemeText,
} from '../lib/notification-texts';
// getNotificationMessageText, getNotificationThemeText — из notification-texts

/**
 * Приводит к единому виду ответа API уведомлений.
 *
 * @param {*} response
 * @returns {*}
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
 * Приводит к единому виду ответа API details уведомления.
 *
 * @param {*} response
 * @returns {*}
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
 * Возвращает идентификатора уведомления.
 *
 * @param {*} notification
 * @returns {*}
 */
export function getNotificationId(notification) {
    return notification?.id || '';
}

/**
 * Возвращает заголовка уведомления.
 *
 * @param {*} notification
 * @returns {*}
 */
export function getNotificationTitle(notification) {
    return (
        getNotificationThemeText(notification) ||
        i18n.t("common.severity.notice")
    );
}

/**
 * Возвращает description уведомления.
 *
 * @param {*} notification
 * @returns {*}
 */
export function getNotificationDescription(notification) {
    return (
        getNotificationMessageText(notification) ||
        i18n.t("notifications.noDescription")
    );
}

/**
 * Возвращает at созданного уведомления.
 *
 * @param {*} notification
 * @returns {*}
 */
export function getNotificationCreatedAt(notification) {
    return notification?.created_at || '';
}

/**
 * Возвращает link уведомления.
 *
 * @param {*} notification
 * @returns {*}
 */
export function getNotificationLink(notification) {
    return notification?.link || '';
}

/**
 * Проверяет уведомления only realtime.
 *
 * @param {*} notification
 * @returns {boolean}
 */
export function isRealtimeOnlyNotification(notification) {
    return notification?.is_realtime_only === true;
}

/**
 * Проверяет unread уведомления.
 *
 * @param {*} notification
 * @returns {boolean}
 */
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

/**
 * Форматирует для показа даты уведомления.
 *
 * @param {*} value
 * @returns {*}
 */
export function formatNotificationDate(value) {
    return formatApiDateTime(value, i18n.t("common.empty.dateNotSpecified"));
}

