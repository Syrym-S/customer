const INVALID_CREDENTIALS_CODES = new Set([
  "invalid_credentials",
  "incorrect_password",
  "invalid_username",
  "invalid_email",
  "rest_forbidden",
]);

const INVALID_CREDENTIALS_TEXTS = new Set([
  "invalid credentials",
  "invalid email or password",
]);

const INVALID_CREDENTIALS_MESSAGE = "Неверный email или пароль";
const GENERIC_ERROR_MESSAGE = "Ошибка входа. Попробуйте позже.";

/**
 * Приводит к единому виду текста.
 *
 * @param {*} value
 * @returns {boolean}
 */
function normalizeText(value) {
  return typeof value === "string" ? value.trim() : "";
}

/**
 * Возвращает сообщения backend.
 *
 * @param {*} error
 * @returns {*}
 */
function getBackendMessage(error) {
  if (error?.isBackendInlineError) {
    return normalizeText(error.message);
  }

  const data = error?.response?.data;

  return normalizeText(data?.error) || normalizeText(data?.message);
}

/**
 * Возвращает сообщения ошибки входа.
 *
 * @param {*} error
 * @returns {*}
 */
export function getLoginErrorMessage(error) {
  const status = error?.response?.status;
  const code = normalizeText(error?.response?.data?.code);
  const backendMessage = getBackendMessage(error);

  if (
    INVALID_CREDENTIALS_CODES.has(code) ||
    INVALID_CREDENTIALS_TEXTS.has(backendMessage.toLowerCase())
  ) {
    return INVALID_CREDENTIALS_MESSAGE;
  }

  if (
    backendMessage &&
    (status === 400 || status === 401 || error?.isBackendInlineError)
  ) {
    return backendMessage;
  }

  if (status === 401) {
    return INVALID_CREDENTIALS_MESSAGE;
  }

  return GENERIC_ERROR_MESSAGE;
}
