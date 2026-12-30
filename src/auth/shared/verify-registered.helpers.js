import { getSupportContactsSnapshot } from "../../shared/model/support-contacts.store";
// getSupportContactsSnapshot — глобальное состояние

// TODO: remove the mock once QA no longer needs to force the "not verified" state
//    manually.
/**
 * Проверяет registration unverified mock.
 *
 * @returns {*}
 */
export function isMockUnverifiedRegistration() {
  if (typeof window === "undefined") {
    return false;
  }

  return (
    new URLSearchParams(window.location.search).get("mockUnverified") === "1"
  );
}

/**
 * Возвращает body ответа API.
 *
 * @param {*} response
 * @returns {boolean}
 */
function getResponseBody(response) {
  // v1 endpoints (forwarder/factor/customer) put fields on the body root,
  // v2 endpoints (driver) nest them one level deeper under `data`.
  const body = response?.data ?? response ?? {};
  return body.data && typeof body.data === "object" ? body.data : body;
}

// Fail-open: until the backend ships the field, treat the user as verified.
/**
 * Возвращает registered verify.
 *
 * @param {*} response
 * @returns {*}
 */
export function getVerifyRegistered(response) {
  if (isMockUnverifiedRegistration()) {
    return false;
  }

  const body = getResponseBody(response);

  if (typeof body.verify_registered === "boolean") {
    return body.verify_registered;
  }

  return true;
}

/**
 * Возвращает contacts support.
 *
 * @param {*} response
 * @returns {object}
 */
export function getSupportContacts(response) {
  const body = getResponseBody(response);
  const support = body.support || {};
  const fallback = getSupportContactsSnapshot();

  return {
    phone: support.phone || fallback.phone || "",
    email: support.email || fallback.email || "",
  };
}

// The backend rejects the request outright (403) with this shape once
// registration needs manager approval, instead of a normal validation error.
/**
 * Возвращает ошибки verified not registration.
 *
 * @param {*} error
 * @returns {object|null}
 */
export function getRegistrationNotVerifiedError(error) {
  const data = error?.response?.data;

  if (data?.code !== "registration_not_verified") {
    return null;
  }

  const support = data?.support || {};
  const fallback = getSupportContactsSnapshot();

  return {
    phone: support.phone || fallback.phone || "",
    email: support.email || fallback.email || "",
  };
}

/**
 * Возвращает contacts support data app.
 *
 * @returns {*}
 */
export function getAppDataSupportContacts() {
  return getSupportContactsSnapshot();
}
