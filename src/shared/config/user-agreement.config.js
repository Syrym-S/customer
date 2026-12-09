import { DEFAULT_LANGUAGE, normalizeLanguage } from "../i18n/language";

export const USER_AGREEMENT_ROLE = "customer";

export const USER_AGREEMENT_API_PATH = `/${USER_AGREEMENT_ROLE}/user-agreement`;

export const USER_AGREEMENT_ACCEPT_PATH = "/user-agreement/accept";

export const USER_AGREEMENT_RENDER_MODE_FRAME = "frame";
export const USER_AGREEMENT_RENDER_MODE_HTML = "html";

const DEFAULT_BASE_URL = "https://saas.360logistics.kz";

function readBaseUrl() {
  const value = String(
    window?.APP_DATA?.user_agreement_url ||
      import.meta.env.VITE_USER_AGREEMENT_BASE_URL ||
      DEFAULT_BASE_URL,
  ).trim();

  return value.replace(/\/+$/, "");
}

function readRenderMode() {
  const value = String(
    window?.APP_DATA?.user_agreement_render_mode ||
      import.meta.env.VITE_USER_AGREEMENT_RENDER_MODE ||
      "",
  ).trim();

  return value === USER_AGREEMENT_RENDER_MODE_HTML
    ? USER_AGREEMENT_RENDER_MODE_HTML
    : USER_AGREEMENT_RENDER_MODE_FRAME;
}

export const USER_AGREEMENT_BASE_URL = readBaseUrl();

export const USER_AGREEMENT_RENDER_MODE = readRenderMode();

export function resolveUserAgreementLanguage(language) {
  return normalizeLanguage(language) || DEFAULT_LANGUAGE;
}

export function buildUserAgreementUrl({
  language,
  role = USER_AGREEMENT_ROLE,
  mode = USER_AGREEMENT_RENDER_MODE,
} = {}) {
  const languageCode = resolveUserAgreementLanguage(language);

  const segments =
    mode === USER_AGREEMENT_RENDER_MODE_HTML
      ? ["user-agreement", languageCode, role]
      : ["user-agreement", "frame", languageCode, role];

  return `${USER_AGREEMENT_BASE_URL}/${segments.join("/")}`;
}

export function buildUserAgreementPageUrl(language, role = USER_AGREEMENT_ROLE) {
  return buildUserAgreementUrl({
    language,
    role,
    mode: USER_AGREEMENT_RENDER_MODE_HTML,
  });
}
