import { create } from 'zustand';
// zustand: create — глобальное хранилище состояния

import { fetchLanguagesApi } from '../api/languages.api';
// fetchLanguagesApi — запросы к API
import { DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES, normalizeLanguage } from '../i18n/language';
// DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES, normalizeLanguage — из language
import i18n from '../i18n';
// i18n — вспомогательная функция модуля

/**
 * Хранилище списка доступных языков интерфейса.
 */
export const useLanguagesStore = create((set, get) => ({
   availableLanguages: SUPPORTED_LANGUAGES,
   isLoaded: false,

   async loadLanguages() {
      try {
         const results = await fetchLanguagesApi();

         const codes = [
            ...new Set(
               results
                  .map((item) => normalizeLanguage(item?.code))
                  .filter(Boolean),
            ),
         ];

         const availableLanguages = codes.length ? codes : SUPPORTED_LANGUAGES;

         set({ availableLanguages, isLoaded: true });

         const currentLanguage = i18n.resolvedLanguage || i18n.language;

         if (!availableLanguages.includes(currentLanguage)) {
            i18n.changeLanguage(DEFAULT_LANGUAGE);
         }
      } catch {
         set({ availableLanguages: SUPPORTED_LANGUAGES, isLoaded: false });
      }
   },
}));
