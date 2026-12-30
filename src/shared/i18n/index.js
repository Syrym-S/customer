import i18n from "i18next";
// i18next: экземпляр переводчика для строк вне компонентов
import { initReactI18next } from "react-i18next";
// react-i18next: initReactI18next — перевод подписей интерфейса

import ar from "./locales/ar.json";
// ar — из ar.json
import be from "./locales/be.json";
// be — из be.json
import de from "./locales/de.json";
// de — из de.json
import en from "./locales/en.json";
// en — из en.json
import es from "./locales/es.json";
// es — из es.json
import fr from "./locales/fr.json";
// fr — из fr.json
import ka from "./locales/ka.json";
// ka — из ka.json
import kk from "./locales/kk.json";
// kk — из kk.json
import ky from "./locales/ky.json";
// ky — из ky.json
import pt from "./locales/pt.json";
// pt — из pt.json
import ru from "./locales/ru.json";
// ru — из ru.json
import tg from "./locales/tg.json";
// tg — из tg.json
import tr from "./locales/tr.json";
// tr — из tr.json
import uk from "./locales/uk.json";
// uk — из uk.json
import ur from "./locales/ur.json";
// ur — из ur.json
import uz from "./locales/uz.json";
// uz — из uz.json
import zh from "./locales/zh.json";
// zh — из zh.json
import {
  DEFAULT_LANGUAGE,
  SUPPORTED_LANGUAGES,
  detectInitialLanguage,
  getLanguageDirection,
  storeLanguage,
} from "./language";
// DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES, detectInitialLanguage, getLanguageDirection,
//    storeLanguage — из language

const initialLanguage = detectInitialLanguage();

i18n.use(initReactI18next).init({
  resources: {
    ru: { translation: ru },
    kk: { translation: kk },
    en: { translation: en },
    es: { translation: es },
    fr: { translation: fr },
    ka: { translation: ka },
    de: { translation: de },
    uz: { translation: uz },
    ky: { translation: ky },
    tg: { translation: tg },
    tr: { translation: tr },
    pt: { translation: pt },
    ar: { translation: ar },
    zh: { translation: zh },
    ur: { translation: ur },
    uk: { translation: uk },
    be: { translation: be },
  },
  lng: initialLanguage,
  fallbackLng: DEFAULT_LANGUAGE,
  supportedLngs: SUPPORTED_LANGUAGES,
  defaultNS: "translation",
  interpolation: {
    escapeValue: false,
  },
  react: {
    useSuspense: false,
  },
});

/**
 * Применяет языка документа.
 *
 * @param {string} language
 * @returns {void}
 */
function applyDocumentLanguage(language) {
  if (document?.documentElement) {
    document.documentElement.lang = language;
    document.documentElement.dir = getLanguageDirection(language);
  }
}

applyDocumentLanguage(i18n.resolvedLanguage || initialLanguage);

i18n.on("languageChanged", (language) => {
  storeLanguage(language);
  applyDocumentLanguage(language);
});

export default i18n;

/**
 * Возвращает языка current.
 *
 * @returns {*}
 */
export function getCurrentLanguage() {
  return i18n.resolvedLanguage || i18n.language || DEFAULT_LANGUAGE;
}
