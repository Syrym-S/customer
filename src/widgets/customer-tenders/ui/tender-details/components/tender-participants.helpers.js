import i18n from '../../../../../shared/i18n';
// i18n — вспомогательная функция модуля
import { formatApiDateTime } from '../../../../../shared/helpers/date.helpers';
// formatApiDateTime — из date.helpers

export const INITIAL_VISIBLE_COUNT = 3;

const PARTICIPANT_TYPE_LABEL_KEYS = {
    forwarder: 'enums.participantType.forwarder',
};

/**
 * @param {string|null|undefined} type
 * @returns {string}
 */
export function getParticipantTypeLabel(type) {
    const key = PARTICIPANT_TYPE_LABEL_KEYS[type];

    return key ? i18n.t(key) : '';
}

/**
 * @param {string|null|undefined} value
 * @returns {string}
 */
export function formatDateTime(value) {
    return formatApiDateTime(value, i18n.t("common.empty.notSpecifiedN"));
}

/**
 * @param {object|null|undefined} participant
 * @returns {string|number|null}
 */
export function getParticipantForwarderId(participant) {
    return (
        participant?.participant_id ||
        participant?.forwarder_id ||
        participant?.forwarderId ||
        participant?.id ||
        ''
    );
}

/**
 * @param {object|null|undefined} forwarder
 * @returns {object|null}
 */
export function normalizeForwarderOption(forwarder) {
    if (!forwarder) {
        return null;
    }

    return {
        id: forwarder.id,

        fullName: forwarder.person_fio || i18n.t("common.empty.noName"),

        iin: forwarder.person_iin || '',

        companyName:
            forwarder.company_name || i18n.t("common.empty.noCompany"),

        companyBin: forwarder.company_bin || '',

        phone: forwarder.person_phone || '',

        raw: forwarder.raw || forwarder,
    };
}

/**
 * @param {object|object[]|null|undefined} response
 * @returns {object[]}
 */
export function getForwardersFromResponse(response) {
    if (Array.isArray(response)) return response;

    return Array.isArray(response?.results) ? response.results : [];
}

/**
 * @param {object|object[]|null|undefined} response
 * @returns {object[]}
 */
export function normalizeForwardersOptions(response) {
    return getForwardersFromResponse(response)
        .map(normalizeForwarderOption)
        .filter((forwarder) => forwarder?.id);
}

/**
 * @param {object|null|undefined} forwarder
 * @returns {string}
 */
export function getForwarderSearchText(forwarder) {
    return [
        forwarder.fullName,
        forwarder.companyName,
        forwarder.companyBin,
        forwarder.iin,
        forwarder.phone,
    ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
}

/**
 * @param {object[]} forwarders
 * @param {string} query
 * @returns {object[]}
 */
export function filterForwardersLocally(forwarders, query) {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) {
        return forwarders;
    }

    return forwarders.filter((forwarder) =>
        getForwarderSearchText(forwarder).includes(normalizedQuery),
    );
}
