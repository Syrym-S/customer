import i18n from '../i18n';
import { normalizeLanguage } from '../i18n/language';
import { updateCustomerProfileLanguage } from '../../features/profile-edit/profile.api';

const serverLanguage = normalizeLanguage(window?.APP_DATA?.language);

let lastSyncedLanguage = serverLanguage || '';
let pendingLanguage = '';

export async function syncProfileLanguage(language) {
   const code = normalizeLanguage(language);

   if (!code || code === lastSyncedLanguage || code === pendingLanguage) {
      return false;
   }

   pendingLanguage = code;

   try {
      await updateCustomerProfileLanguage(code);

      lastSyncedLanguage = code;

      return true;
   } catch (error) {
      console.error('Не удалось сохранить язык интерфейса в профиле:', error);

      return false;
   } finally {
      pendingLanguage = '';
   }
}

export function subscribeProfileLanguageSync() {
   function handleLanguageChanged(language) {
      syncProfileLanguage(language);
   }

   if (serverLanguage) {
      syncProfileLanguage(i18n.resolvedLanguage || i18n.language);
   }

   i18n.on('languageChanged', handleLanguageChanged);

   return () => {
      i18n.off('languageChanged', handleLanguageChanged);
   };
}
