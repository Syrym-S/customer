import i18next from "i18next";
// i18next: экземпляр переводчика для строк вне компонентов

import { normalizeLanguage } from "../../shared/i18n/language";
// normalizeLanguage — из language

import ru from "./locales/ru.json";
// ru — из ru.json
import en from "./locales/en.json";
// en — из en.json
import kz from "./locales/kz.json";
// kz — из kz.json
import es from "./locales/es.json";
// es — из es.json
import pt from "./locales/pt.json";
// pt — из pt.json
import tr from "./locales/tr.json";
// tr — из tr.json
import ar from "./locales/ar.json";
// ar — из ar.json
import zh from "./locales/zh.json";
// zh — из zh.json
import uz from "./locales/uz.json";
// uz — из uz.json
import ky from "./locales/ky.json";
// ky — из ky.json
import ka from "./locales/ka.json";
// ka — из ka.json
import fr from "./locales/fr.json";
// fr — из fr.json
import de from "./locales/de.json";
// de — из de.json
import tg from "./locales/tg.json";
// tg — из tg.json
import ur from "./locales/ur.json";
// ur — из ur.json
import be from "./locales/be.json";
// be — из be.json

const language = normalizeLanguage(localStorage.getItem("language"));

const i18n = i18next.createInstance();

i18n.init({
  resources: {
    ru: { translation: ru },
    en: { translation: en },
    kk: { translation: kz },
    es: { translation: es },
    pt: { translation: pt },
    tr: { translation: tr },
    ar: { translation: ar },
    zh: { translation: zh },
    uz: { translation: uz },
    ky: { translation: ky },
    ka: { translation: ka },
    fr: { translation: fr },
    de: { translation: de },
    tg: { translation: tg },
    ur: { translation: ur },
    be: { translation: be },
  },
  lng: language || "ru",
  fallbackLng: "ru",
  // Original Russian messages are shared translation keys, including punctuation.
  keySeparator: false,
  nsSeparator: false,
  interpolation: {
    escapeValue: false,
  },
});

i18n.on("languageChanged", (language) => {
  localStorage.setItem("language", language);
});

export default i18n;
