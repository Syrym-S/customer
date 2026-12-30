import { formatAmount } from '../../../shared/helpers/currency-format.helpers';
// formatAmount — из currency-format.helpers
import i18n from '../../../shared/i18n';
// i18n — вспомогательная функция модуля
import { formatApiDateTime } from '../../../shared/helpers/date.helpers';
// formatApiDateTime — из date.helpers

/**
 * @param {number|string|null|undefined} amount
 * @param {string} [currency]
 * @returns {string}
 */
export function formatMoney(amount, currency = 'KZT') {
    const formattedAmount = formatAmount(amount);

    if (!formattedAmount) {
        return i18n.t("common.empty.notSpecifiedN");
    }

    return `${formattedAmount} ${currency || 'KZT'}`;
}

/**
 * @param {number|string|null|undefined} value
 * @returns {string}
 */
export function formatPercent(value) {
    if (value === null || value === undefined || value === '') {
        return i18n.t("common.empty.notSpecifiedN");
    }

    return `${(Number(value) * 100).toFixed(1)}%`;
}

/**
 * @param {Date|number|string|object|null|undefined} value
 * @returns {string}
 */
export function formatDate(value) {
    return formatApiDateTime(value, i18n.t("common.empty.notSpecifiedN"));
}

/**
 * @param {string|null|undefined} status
 * @returns {string}
 */
export function getFactoringStatusLabel(status) {
    const labels = {
        new: i18n.t("enums.factoringStatus.new"),
        verified_participant: i18n.t("enums.factoringStatus.verified_participant"),
        await_paid: i18n.t("enums.factoringStatus.await_paid"),
        finished: i18n.t("enums.factoringStatus.finished"),
        cancelled: i18n.t("enums.factoringStatus.cancelled"),
    };

    return labels[status] || status || i18n.t("common.empty.notSpecifiedN");
}

/**
 * @param {string|null|undefined} status
 * @returns {string}
 */
export function getFactoringStatusColor(status) {
    const colors = {
        new: 'info',
        verified_participant: 'warning',
        await_paid: 'primary',
        finished: 'success',
        cancelled: 'error',
    };

    return colors[status] || 'default';
}

/**
 * @param {boolean|null|undefined} value
 * @returns {string}
 */
export function getVerificationLabel(value) {
    return value ? i18n.t("enums.verification.confirmed") : i18n.t("enums.verification.notConfirmed");
}

/**
 * @param {boolean|null|undefined} value
 * @returns {string}
 */
export function getVerificationColor(value) {
    return value ? 'success' : 'default';
}

// Factorings are consumed as the raw API shape directly (no adapter/mapper
// file exists for them, unlike leads' lead.adapter.js) — `lead_id` is
// already present as-is on the raw object. Confirmed: the chat backend
// requires this lead_id for a factoring's chat URLs, not the factoring's
// own id (see chat-widget's FactoringChatButton.jsx) — this is also
// FactoringsProvider.jsx's existing lookup, extracted here so both places
// share one implementation instead of two copies of the same fallback
// chain.
/**
 * @param {object|null|undefined} factoring
 * @returns {string|number}
 */
export function getFactoringLeadId(factoring) {
    return (
        factoring?.lead_id || factoring?.leadId || factoring?.lead?.id || ''
    );
}

/**
 * @param {object|null|undefined} party
 * @returns {string}
 */
export function getPartyBin(party) {
    return party?.company_bin || '';
}

/**
 * @param {object|null|undefined} party
 * @returns {string}
 */
export function getPartyFio(party) {
    return party?.person_fio || '';
}

/**
 * @param {object|null|undefined} party
 * @returns {string}
 */
export function getPartyPhone(party) {
    return party?.person_phone || '';
}

// `is_line: true` marks a closed factoring (it has its own factoring-line
// document/signature), returned both in the factorings list and details.
/**
 * @param {boolean|null|undefined} isLine
 * @returns {string}
 */
export function getFactoringLineTypeLabel(isLine) {
    return isLine ? i18n.t("enums.factoringLine.closed") : i18n.t("enums.factoringLine.open");
}

/**
 * @param {boolean|null|undefined} isLine
 * @returns {string}
 */
export function getFactoringLineTypeColor(isLine) {
    return isLine ? 'secondary' : 'default';
}
