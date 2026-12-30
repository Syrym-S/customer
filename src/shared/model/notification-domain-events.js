const NOTIFICATION_DOMAIN_EVENTS = {
    lead: 'leads:changed',
    tender: 'tenders:changed',
    factor: 'factorings:changed',
    agreement: 'agreements:changed',
    shipping: 'shipping:changed',
};

const IGNORED_NOTIFICATION_TYPES = new Set(['total']);

/**
 * Приводит к единому виду типа уведомления.
 *
 * @param {*} type
 * @returns {string}
 */
function normalizeNotificationType(type) {
    return String(type || '')
        .trim()
        .toLowerCase();
}

/**
 * @param {object|null|undefined} notification
 * @returns {string}
 */
export function getNotificationDomainEventName(notification) {
    const type = normalizeNotificationType(notification?.type);

    if (!type || IGNORED_NOTIFICATION_TYPES.has(type)) {
        return '';
    }

    const domain = type.split('.')[0];

    return NOTIFICATION_DOMAIN_EVENTS[domain] || '';
}

/**
 * @param {object|null|undefined} notification
 * @returns {boolean}
 */
export function publishNotificationDomainEvent(notification) {
    const eventName = getNotificationDomainEventName(notification);

    if (!eventName) {
        return false;
    }

    window.dispatchEvent(
        new CustomEvent(eventName, {
            detail: notification,
        }),
    );

    return true;
}

/**
 * @param {string} eventName
 * @param {(event: object) => void} handler
 * @returns {() => void}
 */
export function subscribeToNotificationDomainEvent(eventName, handler) {
    if (!eventName || typeof handler !== 'function') {
        return () => {};
    }

    window.addEventListener(eventName, handler);

    return () => {
        window.removeEventListener(eventName, handler);
    };
}

export const notificationDomainEventNames = {
    leadsChanged: NOTIFICATION_DOMAIN_EVENTS.lead,
    tendersChanged: NOTIFICATION_DOMAIN_EVENTS.tender,
    factoringsChanged: NOTIFICATION_DOMAIN_EVENTS.factor,
    agreementsChanged: NOTIFICATION_DOMAIN_EVENTS.agreement,
    shippingChanged: NOTIFICATION_DOMAIN_EVENTS.shipping,
};
