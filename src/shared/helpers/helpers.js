import i18n from '../i18n';
// i18n — вспомогательная функция модуля
/**
 * @param {string|null|undefined} email
 * @returns {string}
 */
export function getCompactEmail(email) {
    const normalizedEmail = String(email || i18n.t('header.user')).trim();

    if (!normalizedEmail.includes('@')) {
        return normalizedEmail.length > 28
            ? `${normalizedEmail.slice(0, 24)}…`
            : normalizedEmail;
    }

    const [localPart, domainPart] = normalizedEmail.split('@');

    if (!localPart || !domainPart) {
        return normalizedEmail;
    }

    const compactLocalPart =
        localPart.length > 14 ? `${localPart.slice(0, 14)}…` : localPart;

    return `${compactLocalPart}@${domainPart}`;
}
