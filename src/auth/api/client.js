import axios from "axios";
// axios: HTTP-клиент для запросов к API

import { API_BASE_URL } from "../../shared/config/api.config";
// API_BASE_URL — из api.config
import { isNative } from "../../shared/config/platform";
// isNative — из platform

export const isStaging = window?.APP_DATA?.mode === "staging";

const baseURL = window?.APP_DATA?.rest_url || API_BASE_URL;
const nonce = window?.APP_DATA?.nonce;

export const api = axios.create({
  baseURL: baseURL,
  headers: {
    ...(!isNative && nonce && { "X-WP-Nonce": nonce }),
  },
});
