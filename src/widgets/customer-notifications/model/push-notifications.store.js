import { create } from 'zustand';
// zustand: create — глобальное хранилище состояния

import i18n, { getCurrentLanguage } from '../../../shared/i18n';
// i18n, getCurrentLanguage — из i18n

import { deletePushTokenApi, savePushTokenApi } from '../api/push.api';
// deletePushTokenApi, savePushTokenApi — запросы к API
import {
   fetchCustomerProfile,
   updateCustomerProfile,
} from '../../../features/profile-edit/profile.api';
// fetchCustomerProfile, updateCustomerProfile — запросы к API
import { isNative } from '../../../shared/config/platform';
// isNative — из platform
import {
   deleteWebPushToken,
   getPushPermission,
   isPushPermissionRequestable,
   isWebPushSupported,
   refreshWebPushToken,
   requestPushPermission,
   requestWebPushToken,
   subscribeNativeTokenRefresh,
} from '../../../services/firebase';
// deleteWebPushToken, getPushPermission, isPushPermissionRequestable, isWebPushSupported,
//    refreshWebPushToken, requestPushPermission, requestWebPushToken,
//    subscribeNativeTokenRefresh — из firebase

let initPromise = null;
let registeredLanguage = null;
let removeLanguageListener = null;
let removeTokenListener = null;

/**
 * Вспомогательная функция: listener языка detach.
 *
 * @returns {void}
 */
function detachLanguageListener() {
   if (!removeLanguageListener) {
      return;
   }

   removeLanguageListener();
   removeLanguageListener = null;
}

/**
 * Вспомогательная функция: listener token detach.
 *
 * @returns {void}
 */
function detachTokenListener() {
   if (!removeTokenListener) {
      return;
   }

   removeTokenListener();
   removeTokenListener = null;
}

/**
 * Вспомогательная функция: listener token attach.
 *
 * @returns {void}
 */
function attachTokenListener() {
   if (removeTokenListener) {
      return;
   }

   removeTokenListener = subscribeNativeTokenRefresh(async (token) => {
      if (!token || token === usePushNotificationsStore.getState().token) {
         return;
      }

      try {
         await savePushTokenApi(token);

         registeredLanguage = getCurrentLanguage();
         attachLanguageListener();

         usePushNotificationsStore.setState({ token });
      } catch (error) {
         console.error('Push token registration failed', error);
      }
   });
}

/**
 * Вспомогательная функция: listener языка attach.
 *
 * @returns {void}
 */
function attachLanguageListener() {
   if (removeLanguageListener) {
      return;
   }

   async function handleLanguageChanged(language) {
      const { isEnabled, token } = usePushNotificationsStore.getState();

      if (!isEnabled || !token || language === registeredLanguage) {
         return;
      }

      try {
         await savePushTokenApi(token);
         registeredLanguage = language;
      } catch (error) {
         console.error('Push token re-registration failed', error);
      }
   }

   i18n.on('languageChanged', handleLanguageChanged);

   removeLanguageListener = () => {
      i18n.off('languageChanged', handleLanguageChanged);
   };
}

// Флаг может не прийти вовсе: в мобильном приложении это значит «по умолчанию
// включено», иначе первый запуск после установки остался бы без пушей.
/**
 * Читает enabled push.
 *
 * @param {*} profile
 * @returns {*}
 */
function readPushEnabled(profile) {
   const value = profile?.push_enabled ?? profile?.data?.push_enabled;

   if (value === undefined || value === null || value === '') {
      return isNative;
   }

   return value === true || value === 1 || value === '1' || value === 'true';
}

/**
 * Вспомогательная функция: token register.
 *
 * @returns {Promise<void>}
 */
async function registerToken() {
   attachTokenListener();

   const token = await refreshWebPushToken();

   if (!token) {
      return;
   }

   console.info('Push FCM token:', token);

   await savePushTokenApi(token);

   registeredLanguage = getCurrentLanguage();
   attachLanguageListener();

   usePushNotificationsStore.setState({ token });
}

/**
 * Определяет push init.
 *
 * @returns {Promise<void>}
 */
async function resolveInitPush() {
   const isSupported = await isWebPushSupported();

   usePushNotificationsStore.setState({
      isSupported,
      permission: await getPushPermission(),
   });

   if (!isSupported) {
      return;
   }

   const profile = await fetchCustomerProfile();
   const isEnabled = readPushEnabled(profile);

   usePushNotificationsStore.setState({ isEnabled });

   if (!isEnabled) {
      return;
   }

   let { permission } = usePushNotificationsStore.getState();

   // В вебе системный запрос показывается только по клику в настройках, на
   // нативе это обычное runtime-разрешение и его просят на старте.
   if (permission !== 'granted' && isPushPermissionRequestable()) {
      permission = await requestPushPermission();

      usePushNotificationsStore.setState({ permission });
   }

   if (permission !== 'granted') {
      return;
   }

   await registerToken();
}

/**
 * Хранилище подписки на push-уведомления: поддержка браузером, разрешение, токен устройства.
 */
export const usePushNotificationsStore = create((set, get) => ({
   isSupported: false,
   permission: 'default',
   isEnabled: false,
   token: '',
   isBusy: false,

   // Состояние галочки складывается из трёх независимых источников: поддержка
   // платформой, выданное разрешение и флаг в профиле. Разъехаться они могут
   // легко — например, пользователь включил пуши на другом устройстве.
   init() {
      if (!initPromise) {
         initPromise = resolveInitPush().catch((error) => {
            console.error('Push failed to initialize', error);

            initPromise = null;
         });
      }

      return initPromise;
   },

   // Возвращает false, если пользователь отказал в разрешении: флаг в профиле
   // в этом случае не ставим.
   async enable() {
      set({ isBusy: true });

      try {
         attachTokenListener();

         const token = await requestWebPushToken();

         set({ permission: await getPushPermission() });

         if (!token) {
            return false;
         }

         await savePushTokenApi(token);
         await updateCustomerProfile({ push_enabled: true });

         registeredLanguage = getCurrentLanguage();
         attachLanguageListener();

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

         detachTokenListener();
         detachLanguageListener();
         registeredLanguage = null;
         initPromise = null;

         set({ isEnabled: false, token: '' });
      } finally {
         set({ isBusy: false });
      }
   },

   // Перед логаутом: иначе на общем устройстве пуши первого пользователя
   // продолжат приходить, когда за ним сидит второй.
   async unbindCurrentDevice() {
      const token = get().token || (await refreshWebPushToken());

      detachTokenListener();
      detachLanguageListener();
      registeredLanguage = null;
      initPromise = null;

      if (!token) {
         return;
      }

      await deletePushTokenApi(token);
      await deleteWebPushToken();

      set({ token: '' });
   },
}));
