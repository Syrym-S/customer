import { create } from 'zustand';
// zustand: create — глобальное хранилище состояния

import { deletePushTokenApi, savePushTokenApi } from '../api/push.api';
// deletePushTokenApi, savePushTokenApi — запросы к API
import {
   fetchCustomerProfile,
   updateCustomerProfile,
} from '../../../features/profile-edit/profile.api';
// fetchCustomerProfile, updateCustomerProfile — запросы к API
import {
   deleteWebPushToken,
   getWebPushPermission,
   isWebPushSupported,
   refreshWebPushToken,
   requestWebPushToken,
} from '../../../services/firebase';
// deleteWebPushToken, getWebPushPermission, isWebPushSupported, refreshWebPushToken,
//    requestWebPushToken — из firebase

/**
 * Читает enabled push.
 *
 * @param {*} profile
 * @returns {boolean}
 */
function readPushEnabled(profile) {
   return Boolean(profile?.push_enabled ?? profile?.data?.push_enabled);
}

/**
 * Хранилище подписки на push-уведомления в браузере.
 */
export const usePushNotificationsStore = create((set, get) => ({
   isSupported: false,
   permission: 'default',
   isEnabled: false,
   token: '',
   isBusy: false,

   // Состояние галочки складывается из трёх независимых источников: поддержка
   // браузером, выданное разрешение и флаг в профиле. Разъехаться они могут
   // легко — например, пользователь включил пуши на другом устройстве.
   async init() {
      const isSupported = await isWebPushSupported();

      set({ isSupported, permission: getWebPushPermission() });

      if (!isSupported) {
         return;
      }

      const profile = await fetchCustomerProfile();
      const isEnabled = readPushEnabled(profile);

      set({ isEnabled });

      if (!isEnabled || get().permission !== 'granted') {
         return;
      }

      // Токен мог смениться сам — повторная отправка просто перезапишет запись.
      const token = await refreshWebPushToken();

      if (token) {
         await savePushTokenApi(token);
         set({ token });
      }
   },

   // Возвращает false, если пользователь отказал в разрешении: флаг в профиле
   // в этом случае не ставим.
   async enable() {
      set({ isBusy: true });

      try {
         const token = await requestWebPushToken();

         set({ permission: getWebPushPermission() });

         if (!token) {
            return false;
         }

         await savePushTokenApi(token);
         await updateCustomerProfile({ push_enabled: true });

         set({ isEnabled: true, token });

         return true;
      } finally {
         set({ isBusy: false });
      }
   },

   async disable() {
      set({ isBusy: true });

      try {
         // Токены на всех устройствах удаляет сам бэк по этому флагу.
         await updateCustomerProfile({ push_enabled: false });
         await deleteWebPushToken();

         set({ isEnabled: false, token: '' });
      } finally {
         set({ isBusy: false });
      }
   },

   // Перед логаутом: иначе на общем компьютере пуши первого пользователя
   // продолжат приходить, когда за машиной сидит второй.
   async unbindCurrentDevice() {
      const { token } = get();

      if (!token) {
         return;
      }

      await deletePushTokenApi(token);
      await deleteWebPushToken();

      set({ token: '' });
   },
}));
