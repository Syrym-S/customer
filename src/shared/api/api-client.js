import axios from "axios";
// axios: HTTP-клиент для запросов к API
import { useContractStore } from "../model/contract.store";
// useContractStore — глобальное состояние
import i18n from "../i18n";
// i18n — вспомогательная функция модуля
import { API_BASE_URL } from "../config/api.config";
// API_BASE_URL — из api.config
import { isNative } from "../config/platform";
// isNative — из platform
import { clearUserHistory } from "../lib/user-history";
// clearUserHistory — из user-history
import {
  isNonceExpiredResponse,
  isSessionExpiredResponse,
} from "./session-expiry.helpers";
// isNonceExpiredResponse, isSessionExpiredResponse — из session-expiry.helpers
import {
  getSessionRestUrl,
  getSessionToken,
  useSessionStore,
} from "../model/session.store";
// getSessionRestUrl, getSessionToken, useSessionStore — глобальное состояние

export const isStaging = window?.APP_DATA?.mode === "staging";

const STAGING_BASENAME = "/staging";

/**
 * Определяет базового пути app.
 *
 * @returns {*}
 */
function resolveAppBasename() {
  if (isNative) {
    return "/";
  }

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

const baseURL = window?.APP_DATA?.rest_url || API_BASE_URL;

const nonce = window?.APP_DATA?.nonce || "";

export const apiClient = axios.create({
  baseURL,
  withCredentials: !isNative,
  headers: {
    // 'Content-Type': 'application/json',
    Accept: "application/json",
    ...(!isNative && nonce && { "X-WP-Nonce": nonce }),
  },
});

/**
 * Возвращает url входа авторизации.
 *
 * @returns {boolean}
 */
export function getAuthLoginUrl() {
  return appBasename === STAGING_BASENAME
    ? `${STAGING_BASENAME}/auth/login`
    : "/auth/login";
}

let isPublicApiContext = false;

/**
 * Помечает context api public.
 *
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

apiClient.interceptors.request.use((config) => {
  if (!isNative) {
    return config;
  }

  const restUrl = getSessionRestUrl();

  if (restUrl) {
    config.baseURL = restUrl;
  }

  const token = getSessionToken();

  if (token) {
    config.headers.set("Authorization", `Bearer ${token}`);
  }

  return config;
});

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

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (isNative) {
      if (isSessionExpiredResponse(error)) {
        clearUserHistory();
        useSessionStore.getState().expireSession();
      }
    } else if (
      !isPublicApiContext &&
      !error?.config?.skipAuthRedirect &&
      isNonceExpiredResponse(error)
    ) {
      redirectToAuthLogin();

      return new Promise(() => {});
    }

    return Promise.reject(error);
  },
);
