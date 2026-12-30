export const SUPPORTED_LANGUAGES = ["ru", "kk", "en", "de", "uz", "ky", "tg", "pt", "ar", "es", "tr", "fr", "ka", "zh", "ur", "uk", "be"];

export const DEFAULT_LANGUAGE = "ru";

export const RTL_LANGUAGES = ["ar", "ur"];

export const LANGUAGE_ALIASES = { by: "be", kz: "kk", ua: "uk" };

/**
 * Возвращает направления языка.
 *
 * @param {string} language
 * @returns {*}
 */
export function getLanguageDirection(language) {
  return RTL_LANGUAGES.includes(language) ? "rtl" : "ltr";
}

const STORAGE_KEY = "language";

/**
 * Приводит к единому виду языка.
 *
 * @param {*} value
 * @returns {*}
 */
export function normalizeLanguage(value) {
  if (!value) return null;

  const raw = String(value).toLowerCase().replace("_", "-").split("-")[0];
  const code = LANGUAGE_ALIASES[raw] || raw;

  return SUPPORTED_LANGUAGES.includes(code) ? code : null;
}

/**
 * Читает языка сохранённого.
 *
 * @returns {*}
 */
export function readStoredLanguage() {
  try {
    return normalizeLanguage(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

/**
 * Сохраняет языка.
 *
 * @param {*} value
 * @returns {*}
 */
export function storeLanguage(value) {
  const code = normalizeLanguage(value);

  if (!code) return null;

  try {
    window.localStorage.setItem(STORAGE_KEY, code);
  } catch {
    return code;
  }

  return code;
}

/**
 * Определяет языка браузера.
 *
 * @returns {*}
 */
function detectBrowserLanguage() {
  const candidates = [
    ...(window?.navigator?.languages || []),
    window?.navigator?.language,
  ];

  for (const candidate of candidates) {
    const code = normalizeLanguage(candidate);

    if (code) return code;
  }

  return null;
}

/**
 * Определяет языка начального.
 *
 * @returns {*}
 */
export function detectInitialLanguage() {
  return (
    normalizeLanguage(window?.APP_DATA?.language) ||
    readStoredLanguage() ||
    detectBrowserLanguage() ||
    DEFAULT_LANGUAGE
  );
}
