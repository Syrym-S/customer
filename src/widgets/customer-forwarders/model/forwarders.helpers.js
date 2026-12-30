import i18n from '../../../shared/i18n';
// i18n — вспомогательная функция модуля

export const FORWARDERS_PER_PAGE = 10;

/**
 * @param {object|null|undefined} response
 * @returns {{ forwarders: object[], page: number, perPage: number, total: number }}
 */
export function normalizeForwardersListResponse(response) {
    const forwarders = Array.isArray(response?.results) ? response.results : [];

    return {
        forwarders,
        page: Number(response?.page || 1),
        perPage: Number(response?.per_page || FORWARDERS_PER_PAGE),
        total: Number(response?.count || 0),
    };
}

/**
 * @param {object|null|undefined} forwarder
 * @returns {string|number}
 */
export function getForwarderId(forwarder) {
    return forwarder?.id || forwarder?._id || '';
}

/**
 * @param {object|null|undefined} forwarder
 * @returns {string}
 */
export function getForwarderCompanyName(forwarder) {
    return (
        forwarder?.company_name || i18n.t("common.empty.companyNotSpecified")
    );
}

/**
 * @param {object|null|undefined} forwarder
 * @returns {string}
 */
export function getForwarderBin(forwarder) {
    return forwarder?.company_bin || i18n.t("common.empty.notSpecifiedM");
}

/**
 * @param {object|null|undefined} forwarder
 * @returns {string}
 */
export function getForwarderIin(forwarder) {
    return forwarder?.person_iin || i18n.t("common.empty.notSpecifiedM");
}

/**
 * @param {object|null|undefined} forwarder
 * @returns {string}
 */
export function getForwarderFio(forwarder) {
    return forwarder?.person_fio || i18n.t("common.empty.notSpecifiedM");
}

/**
 * @param {object|null|undefined} forwarder
 * @returns {string}
 */
export function getForwarderPhone(forwarder) {
    return forwarder?.person_phone || i18n.t("common.empty.notSpecifiedM");
}

/**
 * @param {object|null|undefined} forwarder
 * @returns {string}
 */
export function getForwarderEmail(forwarder) {
    return forwarder?.email || i18n.t("common.empty.notSpecifiedM");
}

/**
 * @param {object|null|undefined} forwarder
 * @returns {string}
 */
export function getForwarderAddress(forwarder) {
    return forwarder?.company_address || i18n.t("common.empty.notSpecifiedM");
}

/**
 * @param {object|null|undefined} forwarder
 * @returns {string}
 */
export function getForwarderBik(forwarder) {
    return forwarder?.company_bik || i18n.t("common.empty.notSpecifiedM");
}

/**
 * @param {object|null|undefined} forwarder
 * @returns {string}
 */
export function getForwarderAccount(forwarder) {
    return forwarder?.company_account || i18n.t("common.empty.notSpecifiedM");
}

/**
 * @param {object|null|undefined} forwarder
 * @returns {string}
 */
export function getForwarderInviteLink(forwarder) {
    return forwarder?.invite_link || forwarder?.inviteLink || '';
}

/**
 * @param {object|null|undefined} forwarder
 * @returns {string}
 */
export function getForwarderInviteCode(forwarder) {
    return forwarder?.invite || '';
}

/**
 * @param {object|null|undefined} forwarder
 * @returns {boolean}
 */
export function isForwarderRegistered(forwarder) {
    return Boolean(forwarder?.is_registered ?? forwarder?.isRegistered);
}

/**
 * @param {object|null|undefined} forwarder
 * @returns {boolean}
 */
export function hasForwarderInviteLink(forwarder) {
    return Boolean(getForwarderInviteLink(forwarder));
}

/**
 * @param {object|null|undefined} forwarder
 * @returns {string}
 */
export function getForwarderAvatarUrl(forwarder) {
    const value =
        forwarder?.avatar ||
        forwarder?.avatar_url ||
        forwarder?.avatarUrl ||
        forwarder?.photo ||
        forwarder?.logo ||
        '';

    return typeof value === 'string' ? value.trim() : '';
}

/**
 * @param {object|null|undefined} forwarder
 * @returns {string}
 */
export function getForwarderInitials(forwarder) {
    const source = forwarder?.company_name || forwarder?.person_fio || '';

    const words = String(source)
        .replace(/["«»'`]/g, ' ')
        .replace(/\b(ТОО|ИП|АО|ТОВ|ООО|LLP|LLC|JSC)\b/gi, ' ')
        .split(/\s+/)
        .filter((word) => /\p{L}/u.test(word));

    if (words.length === 0) {
        return '?';
    }

    if (words.length === 1) {
        return words[0].slice(0, 2).toUpperCase();
    }

    return words
        .slice(0, 2)
        .map((word) => word[0])
        .join('')
        .toUpperCase();
}

/**
 * @param {object|null|undefined} forwarder
 * @returns {object[]}
 */
export function getForwarderLeads(forwarder) {
    return Array.isArray(forwarder?.leads) ? forwarder.leads : [];
}
