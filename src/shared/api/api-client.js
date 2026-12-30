import axios from "axios";
// axios: HTTP-клиент для запросов к API
import { useContractStore } from "../model/contract.store";
// useContractStore — глобальное состояние
import i18n from "../i18n";
// i18n — вспомогательная функция модуля
import { clearUserHistory } from "../lib/user-history";
// clearUserHistory — из user-history

const DEFAULT_BASE_URL = "https://customer.360logistics.kz/wp-json/";

export const isStaging = window?.APP_DATA?.mode === "staging";

const STAGING_BASENAME = "/staging";

/**
 * Определяет базового пути app.
 *
 * @returns {*}
 */
function resolveAppBasename() {
  const pathname = window?.location?.pathname || "/";

  if (
    pathname === STAGING_BASENAME ||
    pathname.startsWith(`${STAGING_BASENAME}/`)
  ) {
    return STAGING_BASENAME;
  }

  return isStaging ? STAGING_BASENAME : "/";
}

export const appBasename = resolveAppBasename();

const baseURL = window?.APP_DATA?.rest_url || DEFAULT_BASE_URL;

const nonce = window?.APP_DATA?.nonce || "";

export const apiClient = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    // 'Content-Type': 'application/json',
    Accept: "application/json",
    ...(nonce && { "X-WP-Nonce": nonce }),
  },
});

const EXPIRED_SESSION_CODES = [
  "rest_cookie_invalid_nonce",
  "rest_not_logged_in",
  "invalid_nonce",
];

/**
 * Проверяет ошибки сессии истёкшей.
 *
 * @param {*} error
 * @returns {boolean}
 */
function isExpiredSessionError(error) {
  const status = error?.response?.status;

  if (status === 401) {
    return true;
  }

  if (status !== 403) {
    return false;
  }

  const code = error?.response?.data?.code;

  return typeof code === "string" && EXPIRED_SESSION_CODES.includes(code);
}

/**
 * @returns {string}
 */
export function getAuthLoginUrl() {
  return appBasename === STAGING_BASENAME
    ? `${STAGING_BASENAME}/auth/login`
    : "/auth/login";
}

let isPublicApiContext = false;

/**
 * @returns {void}
 */
export function markPublicApiContext() {
  isPublicApiContext = true;
}

let isRedirectingToAuth = false;

/**
 * Перенаправляет входа авторизации to.
 *
 * @returns {void}
 */
function redirectToAuthLogin() {
  if (isRedirectingToAuth) {
    return;
  }

  isRedirectingToAuth = true;

  clearUserHistory();

  window.location.replace(getAuthLoginUrl());
}

/**
 * Rejection raised by the request interceptor when the contract gate is on
 * and the user has no valid contract.
 */
export class ContractGateBlockedError extends Error {
  constructor() {
    super("Request blocked: no valid contract on file");
    this.name = "ContractGateBlockedError";
    this.code = "CONTRACT_GATE_BLOCKED";
  }
}

apiClient.interceptors.request.use((config) => {
  config.headers.set(
    "Accept-Language",
    i18n.resolvedLanguage || i18n.language || "ru",
  );

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      !isPublicApiContext &&
      !error?.config?.skipAuthRedirect &&
      isExpiredSessionError(error)
    ) {
      redirectToAuthLogin();

      return new Promise(() => {});
    }

    return Promise.reject(error);
  },
);

apiClient.interceptors.request.use((config) => {
  if (config.skipContractGate) {
    return config;
  }

  const { hasValidContract, contractGateSuspendedForProfile, isContractGateEnabled } =
    useContractStore.getState();

  if (isContractGateEnabled && hasValidContract === false && !contractGateSuspendedForProfile) {
    return Promise.reject(new ContractGateBlockedError());
  }

  return config;
});
