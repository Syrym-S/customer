import { create } from 'zustand';
// zustand: create — глобальное хранилище состояния

import { fetchSupportContactsApi } from '../api/support.api';
// fetchSupportContactsApi — запросы к API

/**
 * Читает contacts data app.
 *
 * @returns {object}
 */
function readAppDataContacts() {
   const support = window?.APP_DATA?.support || {};

   return {
      email: String(support.email || '').trim(),
      phone: String(support.phone || '').trim(),
   };
}

/**
 * Хранилище контактов техподдержки: почта и телефон, подгружаются с сервера один раз.
 */
export const useSupportContactsStore = create((set, get) => ({
   ...readAppDataContacts(),
   isLoading: false,
   isLoaded: false,

   async load() {
      const { email, phone, isLoading, isLoaded } = get();

      if (isLoading || isLoaded || (email && phone)) {
         return;
      }

      set({ isLoading: true });

      try {
         const contacts = await fetchSupportContactsApi();

         set({
            email: contacts.email || email,
            phone: contacts.phone || phone,
            isLoaded: true,
         });
      } catch {
         set({ isLoaded: true });
      } finally {
         set({ isLoading: false });
      }
   },
}));

/**
 * Возвращает snapshot contacts support.
 *
 * @returns {object}
 */
export function getSupportContactsSnapshot() {
   const { email, phone } = useSupportContactsStore.getState();

   return { email, phone };
}

/**
 * Загружает contacts support.
 *
 * @returns {*}
 */
export function loadSupportContacts() {
   return useSupportContactsStore.getState().load();
}
