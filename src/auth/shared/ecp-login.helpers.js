import { getFeatureFlags } from "../../shared/model/feature-flags.store";
// getFeatureFlags — глобальное состояние

const ECP_PENDING_CODE = "pending";

const ECP_REDIRECT_MESSAGES = {
  unauth: "В доступе отказано",
  failed: "Учётная запись не зарегистрирована",
};

/**
 * Возвращает code redirect ecp.
 *
 * @returns {*}
 */
function getEcpRedirectCode() {
  if (typeof window === "undefined") {
    return "";
  }

  return new URLSearchParams(window.location.search).get("ecp") || "";
}

/**
 * Проверяет enabled входа ecp.
 *
 * @returns {boolean}
 */
export function isEcpLoginEnabled() {
  return getFeatureFlags().login_ecp === true;
}

/**
 * Проверяет registration pending ecp.
 *
 * @returns {boolean}
 */
export function isEcpPendingRegistration() {
  return getEcpRedirectCode() === ECP_PENDING_CODE;
}

/**
 * Возвращает сообщения ошибки redirect ecp.
 *
 * @returns {*}
 */
export function getEcpRedirectErrorMessage() {
  const code = getEcpRedirectCode();

  if (!code || code === ECP_PENDING_CODE) {
    return "";
  }

  return (
    ECP_REDIRECT_MESSAGES[code] ||
    "Не удалось войти по ЭЦП. Попробуйте ещё раз."
  );
}

/**
 * Возвращает сообщения ошибки request ecp.
 *
 * @param {*} error
 * @returns {string}
 */
export function getEcpRequestErrorMessage(error) {
  if (error?.response?.status === 503) {
    return "Сервис подписи недоступен. Попробуйте позже.";
  }

  return "Не удалось начать вход по ЭЦП. Попробуйте позже.";
}
