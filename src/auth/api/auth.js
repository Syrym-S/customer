import { api } from "./client";
// api — из client
import { isNative } from "../../shared/config/platform";
// isNative — из platform

/**
 * Вспомогательная функция: request входа.
 *
 * @param {*} data
 * @param {*} nonce
 * @returns {void}
 */
export const loginRequest = (data, nonce) =>
  isNative
    ? api.post("/auth/v2/auth", data)
    : api.post("/auth/v1/auth", data, {
        headers: {
          "X-WP-Nonce": nonce,
        },
      });

/**
 * Вспомогательная функция: request register.
 *
 * @param {*} data
 * @param {*} nonce
 * @returns {void}
 */
export const registerRequest = (data, nonce) =>
  isNative
    ? api.post("/auth/v2/register", data)
    : api.post("/auth/v1/register", data, {
        headers: {
          "X-WP-Nonce": nonce,
        },
      });

/**
 * Вспомогательная функция: request password forgot.
 *
 * @param {*} data
 * @returns {void}
 */
export const forgotPasswordRequest = (data) =>
  api.post(isNative ? "/auth/v2/forgot-password" : "/auth/v1/forgot-password", data);

/**
 * Сбрасывает request password.
 *
 * @param {*} data
 * @returns {void}
 */
export const resetPasswordRequest = (data) =>
  api.post(isNative ? "/auth/v2/reset-password" : "/auth/v1/reset-password", data);

/**
 * Возвращает api info claim.
 *
 * @param {*} claimCode
 * @returns {void}
 */
export const getClaimInfoApi = (claimCode) =>
  api.get("/auth/v1/claim-info", {
    params: {
      claim: claimCode,
    },
  });

/**
 * Возвращает request url входа ecp.
 *
 * @returns {void}
 */
export const getEcpLoginUrlRequest = () => api.get("/auth/v1/ecp");
