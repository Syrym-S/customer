import i18n from '../../../shared/i18n';
// i18n — вспомогательная функция модуля
import { getTodayDateInputValue } from '../../../features/create-lead/lib/point-schedule.helpers';
// getTodayDateInputValue — из point-schedule.helpers

export const FORWARDER_INVITE_FIELDS = [
    'fio',
    'phone',
    'iin',
    'email',
    'document_number',
    'issue_country',
    'document_issue_date',
    'document_issued_by',
    'company_name',
    'company_bin',
    'company_account',
    'company_bik',
    'company_address',
];

const REQUIRED_FIELD_MESSAGE_KEYS = {
    fio: 'validation.representativeRequired',
    phone: 'validation.phoneRequired',
    iin: 'validation.iinRequired',
    email: 'validation.emailRequired',
};

/**
 * @returns {Record<string, string>}
 */
export function createForwarderInviteInitialForm() {
    return {
        fio: '',
        phone: '',
        iin: '',
        email: '',
        document_number: '',
        issue_country: '',
        document_issue_date: '',
        document_issued_by: '',
        company_name: '',
        company_bin: '',
        company_account: '',
        company_bik: '',
        company_address: '',
    };
}

/**
 * Приводит к единому виду текста.
 *
 * @param {*} value
 * @returns {string}
 */
function normalizeText(value) {
    return String(value || '').trim();
}

/**
 * Оставляет только цифр.
 *
 * @param {*} value
 * @returns {string}
 */
function onlyDigits(value) {
    return normalizeText(value).replace(/\D/g, '');
}

/**
 * @param {Record<string, string>} form
 * @returns {Record<string, string>}
 */
export function validateForwarderInviteForm(form) {
    const errors = {};

    Object.entries(REQUIRED_FIELD_MESSAGE_KEYS).forEach(([field, messageKey]) => {
        if (!normalizeText(form[field])) {
            errors[field] = i18n.t(messageKey);
        }
    });

    const iin = onlyDigits(form.iin);
    const email = normalizeText(form.email);
    const companyBin = onlyDigits(form.company_bin);
    const companyAccount = normalizeText(form.company_account).toUpperCase();
    const companyBik = normalizeText(form.company_bik);
    const companyAddress = normalizeText(form.company_address);
    const documentIssueDate = normalizeText(form.document_issue_date);

    if (!errors.iin && iin && !/^\d{12}$/.test(iin)) {
        errors.iin = i18n.t("validation.iin");
    }

    if (!errors.email && email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errors.email = i18n.t("validation.email");
    }

    if (companyBin && !/^\d{12}$/.test(companyBin)) {
        errors.company_bin = i18n.t("validation.bin");
    }

    if (companyAccount && !/^KZ[A-Z0-9]{18}$/i.test(companyAccount)) {
        errors.company_account = i18n.t("validation.iikFormat");
    }

    if (companyBik && companyBik.length !== 8) {
        errors.company_bik = i18n.t("validation.bik");
    }

    if (
        companyAddress &&
        (companyAddress.length < 2 || companyAddress.length > 255)
    ) {
        errors.company_address = i18n.t("validation.range2to255");
    }

    if (documentIssueDate && documentIssueDate > getTodayDateInputValue()) {
        errors.document_issue_date = i18n.t("validation.dateNotInFuture");
    }

    return errors;
}

/**
 * @param {Record<string, string>|null|undefined} errors
 * @returns {string}
 */
export function getFirstForwarderInviteError(errors) {
    const field = FORWARDER_INVITE_FIELDS.find((item) => errors?.[item]);

    return field ? errors[field] : '';
}

const FORWARDER_INVITE_API_FIELDS = {
    fio: 'person_fio',
    phone: 'person_phone',
    iin: 'person_iin',
    document_number: 'person_document_number',
    issue_country: 'person_issue_country',
    document_issue_date: 'person_document_issue_date',
    document_issued_by: 'person_document_issued_by',
};

/**
 * @param {Record<string, string>} form
 * @returns {Record<string, string>}
 */
export function mapForwarderInviteFormToApi(form) {
    const payload = {};

    FORWARDER_INVITE_FIELDS.forEach((field) => {
        const value = normalizeText(form[field]);

        if (value) {
            payload[FORWARDER_INVITE_API_FIELDS[field] ?? field] = value;
        }
    });

    if (payload.company_account) {
        payload.company_account = payload.company_account.toUpperCase();
    }

    return payload;
}
