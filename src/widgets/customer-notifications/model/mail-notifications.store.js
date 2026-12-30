import { create } from 'zustand';
// zustand: create — глобальное хранилище состояния

import {
   fetchCustomerProfile,
   updateCustomerMailSettings,
} from '../../../features/profile-edit/profile.api';
// fetchCustomerProfile, updateCustomerMailSettings — запросы к API

export const MAIL_NOTIFICATION_CATEGORIES = [
   'lead',
   'shipping',
   'tender',
   'factor',
   'agreement',
   'advertisement',
];

const KNOWN_CATEGORIES = new Set(MAIL_NOTIFICATION_CATEGORIES);

/**
 * Читает data профиля.
 *
 * @param {*} profile
 * @returns {boolean}
 */
function readProfileData(profile) {
   return profile?.data && typeof profile.data === 'object' ? profile.data : profile;
}

/**
 * Приводит к единому виду categories.
 *
 * @param {*} value
 * @returns {Array}
 */
function normalizeCategories(value) {
   if (!Array.isArray(value)) {
      return [];
   }

   const selected = new Set(
      value
         .map((item) => String(item || '').trim())
         .filter((item) => KNOWN_CATEGORIES.has(item)),
   );

   return MAIL_NOTIFICATION_CATEGORIES.filter((category) => selected.has(category));
}

/**
 * Хранилище настроек почтовых уведомлений.
 */
export const useMailNotificationsStore = create((set, get) => ({
   isLoaded: false,
   isLoading: false,
   isSaving: false,
   isEnabled: false,
   categories: [],

   async load() {
      if (get().isLoading) {
         return;
      }

      set({ isLoading: true });

      try {
         const profile = readProfileData(await fetchCustomerProfile());

         set({
            isEnabled: Boolean(profile?.mail_enabled),
            categories: normalizeCategories(profile?.mail_categories),
            isLoaded: true,
         });
      } finally {
         set({ isLoading: false });
      }
   },

   async setEnabled(isEnabled) {
      const previousEnabled = get().isEnabled;

      set({ isEnabled, isSaving: true });

      try {
         await updateCustomerMailSettings({ mail_enabled: isEnabled });
      } catch (error) {
         set({ isEnabled: previousEnabled });

         throw error;
      } finally {
         set({ isSaving: false });
      }
   },

   async setCategory(category, isSelected) {
      if (!KNOWN_CATEGORIES.has(category)) {
         return;
      }

      const previousCategories = get().categories;
      const nextCategories = MAIL_NOTIFICATION_CATEGORIES.filter((item) =>
         item === category ? isSelected : previousCategories.includes(item),
      );

      set({ categories: nextCategories, isSaving: true });

      try {
         await updateCustomerMailSettings({ mail_categories: nextCategories });
      } catch (error) {
         set({ categories: previousCategories });

         throw error;
      } finally {
         set({ isSaving: false });
      }
   },
}));
