import { getTodayDateInputValue } from "../create-lead/lib/point-schedule.helpers";
// getTodayDateInputValue — из point-schedule.helpers
import i18n from "../../shared/i18n";
// i18n — вспомогательная функция модуля

// Sent to the backend exactly as written (same convention as driver-mobile).
export const DOCUMENT_ISSUED_BY_OPTIONS = ['МЮ РК', 'МВД РК'];

/**
 * @param {string} value
 * @returns {true|string}
 */
export function validateNotAfterToday(value) {
  if (!value) {
    return true;
  }

  return (
    value <= getTodayDateInputValue() ||
    i18n.t("validation.dateNotInFuture")
  );
}

export const initialProfileForm = {
  fullName: "",
  bin: "",
  legalAddress: "",
  accountNumber: "",
  bik: "",
  personFio: "",
  personPhone: "",
  personEmail: "",
  personIin: "",

  documentNumber: "",
  issueCountry: "",
  documentIssueDate: "",
  documentIssuedBy: "",

  registrationDocument: "",
  employerDocument: "",

  currentPassword: "",
  newPassword: "",
  newPasswordConfirm: "",
};

/**
 * Приводит к единому виду текста.
 *
 * @param {*} value
 * @returns {string}
 */
function normalizeText(value) {
  return String(value ?? "")
    .trim()
    .replace(/\s+/g, " ");
}

/**
 * Оставляет только цифр.
 *
 * @param {*} value
 * @returns {string}
 */
function onlyDigits(value) {
  return String(value ?? "").replace(/\D/g, "");
}

/**
 * Добавляет пустого not if.
 *
 * @param {*} payload
 * @param {string} key
 * @param {*} value
 * @returns {void}
 */
function addIfNotEmpty(payload, key, value) {
  const normalizedValue = normalizeText(value);

  if (normalizedValue) {
    payload[key] = normalizedValue;
  }
}

/**
 * @param {object|null|undefined} profile
 * @param {object[]|null|undefined} legalDocuments
 * @returns {object}
 */
export function mapProfileFromApi(profile, legalDocuments) {
  return {
    fullName: profile?.company_name || "",
    bin: profile?.company_bin || "",
    legalAddress: profile?.company_address || "",
    accountNumber: profile?.company_account || "",
    bik: profile?.company_bik || "",

    personFio: profile?.person_fio || "",
    personPhone: profile?.person_phone || "",
    personEmail: profile?.email || "",
    personIin: profile?.person_iin || "",

    documentNumber: profile?.person_document_number || "",
    issueCountry: profile?.person_issue_country || "",
    documentIssueDate: profile?.person_document_issue_date || "",
    documentIssuedBy: profile?.person_document_issued_by || "",

    currentPassword: "",
    newPassword: "",
    newPasswordConfirm: "",
    registrationDocument:
      legalDocuments?.find((document) => document.context === "registration") ||
      {},
    employerDocument:
      legalDocuments?.find((document) => document.context === "employer") || {},
  };
}

/**
 * @param {object} form
 * @returns {object}
 */
export function mapProfileFormToApi(form) {
  const payload = {};

  addIfNotEmpty(payload, "company_name", form.fullName);
  addIfNotEmpty(payload, "company_address", form.legalAddress);
  addIfNotEmpty(payload, "person_fio", form.personFio);
  addIfNotEmpty(payload, "person_phone", form.personPhone);
  addIfNotEmpty(payload, "person_document_number", form.documentNumber);
  addIfNotEmpty(payload, "person_issue_country", form.issueCountry);

  const bin = onlyDigits(form.bin);
  const personIin = onlyDigits(form.personIin);
  const accountNumber = normalizeText(form.accountNumber).toUpperCase();
  const bik = normalizeText(form.bik).toUpperCase();
  const personEmail = normalizeText(form.personEmail);

  if (bin) payload.company_bin = bin;
  if (personIin) payload.person_iin = personIin;
  if (accountNumber) payload.company_account = accountNumber;
  if (bik) payload.company_bik = bik;
  if (personEmail) payload.email = personEmail;

  const currentPassword = String(form.currentPassword ?? "").trim();
  const newPassword = String(form.newPassword ?? "").trim();
  const newPasswordConfirm = String(form.newPasswordConfirm ?? "").trim();

  if (currentPassword || newPassword || newPasswordConfirm) {
    payload.current_password = currentPassword;
    payload.new_password = newPassword;
    payload.new_password_confirm = newPasswordConfirm;
  }

  return payload;
}

/**
 * Приводит к единому виду значения профиля.
 *
 * @param {*} value
 * @returns {string}
 */
function normalizeProfileValue(value) {
  return String(value ?? "").trim();
}

/**
 * Приводит к единому виду значения цифр.
 *
 * @param {*} value
 * @returns {string}
 */
function normalizeDigitsValue(value) {
  return String(value ?? "").replace(/\D/g, "");
}

/**
 * @param {object} form
 * @param {object} initialForm
 * @returns {object}
 */
export function mapProfileFormToChangedApi(form, initialForm) {
  const payload = {};

  const comparableFields = {
    fullName: "company_name",
    legalAddress: "company_address",
    accountNumber: "company_account",
    bik: "company_bik",
    personFio: "person_fio",
    personPhone: "person_phone",
    personEmail: "email",
  };

  Object.entries(comparableFields).forEach(([field, apiField]) => {
    const nextValue = normalizeProfileValue(form[field]);
    const prevValue = normalizeProfileValue(initialForm?.[field]);

    if (nextValue && nextValue !== prevValue) {
      payload[apiField] = nextValue;
    }
  });

  const nextDocumentNumber = normalizeProfileValue(form.documentNumber);
  const prevDocumentNumber = normalizeProfileValue(initialForm?.documentNumber);

  if (nextDocumentNumber && nextDocumentNumber !== prevDocumentNumber) {
    payload.person_document_number = nextDocumentNumber;
  }

  const nextIssueCountry = normalizeProfileValue(form.issueCountry);
  const prevIssueCountry = normalizeProfileValue(initialForm?.issueCountry);

  if (nextIssueCountry && nextIssueCountry !== prevIssueCountry) {
    payload.person_issue_country = nextIssueCountry;
  }

  const nextDocumentIssueDate = normalizeProfileValue(form.documentIssueDate);
  const prevDocumentIssueDate = normalizeProfileValue(
    initialForm?.documentIssueDate,
  );

  if (nextDocumentIssueDate && nextDocumentIssueDate !== prevDocumentIssueDate) {
    payload.person_document_issue_date = nextDocumentIssueDate;
  }

  const nextDocumentIssuedBy = normalizeProfileValue(form.documentIssuedBy);
  const prevDocumentIssuedBy = normalizeProfileValue(
    initialForm?.documentIssuedBy,
  );

  if (nextDocumentIssuedBy && nextDocumentIssuedBy !== prevDocumentIssuedBy) {
    payload.person_document_issued_by = nextDocumentIssuedBy;
  }

  const nextBin = normalizeDigitsValue(form.bin);
  const prevBin = normalizeDigitsValue(initialForm?.bin);

  if (nextBin && nextBin !== prevBin) {
    payload.company_bin = nextBin;
  }

  const nextPersonIin = normalizeDigitsValue(form.personIin);
  const prevPersonIin = normalizeDigitsValue(initialForm?.personIin);

  if (nextPersonIin && nextPersonIin !== prevPersonIin) {
    payload.person_iin = nextPersonIin;
  }

  const currentPassword = normalizeProfileValue(form.currentPassword);
  const newPassword = normalizeProfileValue(form.newPassword);
  const newPasswordConfirm = normalizeProfileValue(form.newPasswordConfirm);

  if (currentPassword || newPassword || newPasswordConfirm) {
    payload.current_password = currentPassword;
    payload.new_password = newPassword;
    payload.new_password_confirm = newPasswordConfirm;
  }

  return payload;
}

const DOCUMENT_SECTION_FIELDS = [
  "documentNumber",
  "issueCountry",
  "documentIssueDate",
  "documentIssuedBy",
];

// Like the password block, the issue date / issuer become required only once
// the user edits the document section, so unrelated profile saves (and
// profiles registered before these fields existed) are not blocked.
/**
 * Проверяет changed section документа.
 *
 * @param {*} form
 * @param {*} initialForm
 * @returns {*}
 */
function isDocumentSectionChanged(form, initialForm) {
  return DOCUMENT_SECTION_FIELDS.some(
    (field) =>
      normalizeProfileValue(form[field]) !==
      normalizeProfileValue(initialForm?.[field]),
  );
}

/**
 * @param {object} form
 * @param {object} initialForm
 * @returns {Record<string, string>}
 */
export function validateProfileForm(form, initialForm) {
  const errors = {};

  const fullName = normalizeText(form.fullName);
  const bin = onlyDigits(form.bin);
  const legalAddress = normalizeText(form.legalAddress);
  const accountNumber = normalizeText(form.accountNumber).toUpperCase();
  const bik = normalizeText(form.bik);
  const personEmail = normalizeText(form.personEmail);
  const personIin = onlyDigits(form.personIin);
  const documentNumber = normalizeText(form.documentNumber);
  const issueCountry = normalizeText(form.issueCountry);

  const currentPassword = String(form.currentPassword ?? "").trim();
  const newPassword = String(form.newPassword ?? "").trim();
  const newPasswordConfirm = String(form.newPasswordConfirm ?? "").trim();

  const wantsPasswordChange =
    currentPassword || newPassword || newPasswordConfirm;

  if (fullName && (fullName.length < 2 || fullName.length > 100)) {
    errors.fullName = i18n.t("validation.range2to100");
  }

  if (bin && !/^\d{12}$/.test(bin)) {
    errors.bin = i18n.t("validation.bin");
  }

  if (legalAddress && (legalAddress.length < 2 || legalAddress.length > 255)) {
    errors.legalAddress = i18n.t("validation.range2to255");
  }

  if (accountNumber && !/^KZ[A-Z0-9]{18}$/i.test(accountNumber)) {
    errors.accountNumber = i18n.t("validation.iikFormat");
  }

  if (bik && bik.length !== 8) {
    errors.bik = i18n.t("validation.bik");
  }

  if (personEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(personEmail)) {
    errors.personEmail = i18n.t("validation.email");
  }

  if (personIin && !/^\d{12}$/.test(personIin)) {
    errors.personIin = i18n.t("validation.iin");
  }

  if (documentNumber && documentNumber.length > 50) {
    errors.documentNumber = i18n.t("validation.max50");
  }

  if (issueCountry && issueCountry.length > 100) {
    errors.issueCountry = i18n.t("validation.max100");
  }

  const documentIssueDate = normalizeText(form.documentIssueDate);
  const documentIssuedBy = normalizeText(form.documentIssuedBy);
  const documentSectionChanged = isDocumentSectionChanged(form, initialForm);

  if (documentIssueDate) {
    const issueDateValidation = validateNotAfterToday(documentIssueDate);

    if (issueDateValidation !== true) {
      errors.documentIssueDate = issueDateValidation;
    }
  } else if (documentSectionChanged) {
    errors.documentIssueDate = i18n.t("validation.documentIssueDateRequired");
  }

  if (!documentIssuedBy && documentSectionChanged) {
    errors.documentIssuedBy = i18n.t("validation.documentIssuedByRequired");
  }

  if (wantsPasswordChange) {
    if (!currentPassword) {
      errors.currentPassword = i18n.t("profile.password.enterCurrent");
    }

    if (!newPassword) {
      errors.newPassword = i18n.t("profile.password.enterNew");
    } else if (newPassword.length < 6) {
      errors.newPassword = i18n.t("validation.min6");
    }

    if (!newPasswordConfirm) {
      errors.newPasswordConfirm = i18n.t("profile.password.repeatNew");
    } else if (newPasswordConfirm !== newPassword) {
      errors.newPasswordConfirm = i18n.t("validation.passwordsMismatch");
    }
  }

  return errors;
}
