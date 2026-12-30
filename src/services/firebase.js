import { initializeApp } from 'firebase/app';
// Firebase: initializeApp — инициализация приложения
import {
   deleteToken,
   getMessaging,
   getToken,
   isSupported,
} from 'firebase/messaging';
// Firebase Messaging: deleteToken, getMessaging, getToken, isSupported — push-уведомления

import { appBasename } from '../shared/api/api-client';
// appBasename — из api-client
import { getPlatform, isNative } from '../shared/config/platform';
// getPlatform, isNative — из platform
import { FirebaseMessaging } from '@capacitor-firebase/messaging';
// @capacitor-firebase/messaging: FirebaseMessaging

import { addPluginListener } from '../shared/lib/capacitor-plugin';
// addPluginListener — из capacitor-plugin

// Те же значения, что в public/firebase-messaging-sw.js: воркер не может
// читать их отсюда, поэтому конфиг продублирован. Менять вместе.
const app = initializeApp({
   apiKey: 'AIzaSyBOstfMi_fwSXZ7f5ULud-QY2hKBh9j54A',
   projectId: 'logistics-d2ca7',
   messagingSenderId: '102491456805',
   appId: '1:102491456805:web:ddd19352a0949d106586cc',
});

// Публичная половина пары, приватная лежит у Firebase — в бандле это не секрет.
// Не перегенерировать: все выданные токены разом станут недействительными.
const VAPID_KEY =
   'BMLmHZeZgTgmG1QoPe0xnvQXPwwJ43fRfhD41Gpz4kjMqNWA6m8ssi6u5TgrE6MFQe1sswhE-yMjsvqT--ucYEs';

// У каждого контура свой воркер: иначе прод и staging в одном браузере делят
// одну регистрацию, а с ней и один FCM-токен.
const SERVICE_WORKER_SCOPE = appBasename === '/' ? '/' : `${appBasename}/`;
const SERVICE_WORKER_URL = `${SERVICE_WORKER_SCOPE}firebase-messaging-sw.js`;

// Vite проверяет Firebase-конфигурацию каждой платформы при сборке.
const nativePushConfigured = {
   android: import.meta.env.VITE_ANDROID_PUSH_CONFIGURED !== false,
   ios: import.meta.env.VITE_IOS_PUSH_CONFIGURED !== false,
};

export const PUSH_CHANNEL_ID = 'customer-notifications';

const NOTIFICATION_CHANNEL = {
   id: PUSH_CHANNEL_ID,
   name: 'Уведомления',
   importance: 5,
   visibility: 1,
   vibration: true,
};

/**
 * Создаёт channel уведомления.
 *
 * @returns {Promise<void>}
 */
async function createNotificationChannel() {
   if (getPlatform() !== 'android') {
      return;
   }

   try {
      await FirebaseMessaging.createChannel(NOTIFICATION_CHANNEL);
   } catch (error) {
      console.error('Push failed to create notification channel', error);
   }
}

/**
 * Приводит к единому виду разрешения native.
 *
 * @param {*} status
 * @returns {*}
 */
function normalizeNativePermission(status) {
   if (status === 'granted' || status === 'denied') {
      return status;
   }

   return 'default';
}

let pendingPermissionRequest = null;

/**
 * Проверяет requestable разрешения push.
 *
 * @returns {*}
 */
export function isPushPermissionRequestable() {
   return isNative;
}

/**
 * Вспомогательная функция: разрешения push request.
 *
 * @returns {*}
 */
export function requestPushPermission() {
   if (!pendingPermissionRequest) {
      pendingPermissionRequest = resolvePushPermissionRequest().finally(() => {
         pendingPermissionRequest = null;
      });
   }

   return pendingPermissionRequest;
}

/**
 * Определяет request разрешения push.
 *
 * @returns {Promise<*>}
 */
async function resolvePushPermissionRequest() {
   if (!isNative) {
      if (!('Notification' in window)) {
         return 'denied';
      }

      if (Notification.permission !== 'default') {
         return Notification.permission;
      }

      return Notification.requestPermission();
   }

   const current = await getNativeRawPermission();

   if (current !== 'prompt' && current !== 'prompt-with-rationale') {
      return normalizeNativePermission(current);
   }

   try {
      const result = await FirebaseMessaging.requestPermissions();

      return normalizeNativePermission(result?.receive);
   } catch (error) {
      console.error('Push failed to request permission', error);

      return 'denied';
   }
}

/**
 * Возвращает разрешения raw native.
 *
 * @returns {Promise<*>}
 */
async function getNativeRawPermission() {
   try {
      const result = await FirebaseMessaging.checkPermissions();

      return result?.receive || 'denied';
   } catch (error) {
      console.error('Push failed to check permission', error);

      return 'denied';
   }
}

/**
 * Возвращает разрешения native.
 *
 * @returns {Promise<*>}
 */
async function getNativePermission() {
   try {
      const result = await FirebaseMessaging.checkPermissions();

      return normalizeNativePermission(result?.receive);
   } catch (error) {
      console.error('Push failed to check permission', error);

      return 'denied';
   }
}

/**
 * Вспомогательная функция: refresh token native subscribe.
 *
 * @param {Function} handler
 * @returns {*}
 */
export function subscribeNativeTokenRefresh(handler) {
   if (!isNative) {
      return () => {};
   }

   return addPluginListener(FirebaseMessaging, 'tokenReceived', (event) => {
      handler(event?.token || null);
   });
}

/**
 * Вспомогательная функция: token native register.
 *
 * @returns {Promise<*>}
 */
async function registerNativeToken() {
   await createNotificationChannel();

   try {
      const result = await FirebaseMessaging.getToken();

      return result?.token || null;
   } catch (error) {
      console.error('Push failed to get token, waiting for tokenReceived', error);

      return null;
   }
}

export async function isWebPushSupported() {
   if (isNative) {
      const platform = getPlatform();
      const isConfigured = nativePushConfigured[platform] === true;

      if (!isConfigured) {
         console.warn(`Push disabled: Firebase configuration missing for ${platform} at build time`);
      }

      return isConfigured;
   }

   return (
      'serviceWorker' in navigator &&
      'Notification' in window &&
      (await isSupported())
   );
}

/**
 * Возвращает разрешения push веб.
 *
 * @returns {string}
 */
export function getWebPushPermission() {
   if (isNative) {
      return 'default';
   }

   return 'Notification' in window ? Notification.permission : 'denied';
}

export async function getPushPermission() {
   if (isNative) {
      return getNativePermission();
   }

   return getWebPushPermission();
}

// Для галочки в настройках: показывает системный запрос разрешения. Вызывать
// только по клику пользователя — отказ необратим, второй раз браузер не спросит.
export async function requestWebPushToken() {
   if (!(await isWebPushSupported())) {
      return null;
   }

   if ((await requestPushPermission()) !== 'granted') {
      return null;
   }

   if (isNative) {
      return registerNativeToken();
   }

   return retrieveToken();
}

// Для старта приложения: молча переполучает токен, если разрешение уже выдано.
// Токен может смениться сам (очистка данных сайта, ротация подписки), поэтому
// его проверяют на каждом запуске и перезаписывают на бэке.
export async function refreshWebPushToken() {
   if ((await getPushPermission()) !== 'granted') {
      return null;
   }

   if (!(await isWebPushSupported())) {
      return null;
   }

   if (isNative) {
      return registerNativeToken();
   }

   return retrieveToken();
}

export async function deleteWebPushToken() {
   if (!(await isWebPushSupported())) {
      return;
   }

   if (isNative) {
      try {
         await FirebaseMessaging.deleteToken();
      } catch (error) {
         console.error('Push failed to delete token', error);
      }

      return;
   }

   await deleteToken(getMessaging(app));
}

/**
 * Вспомогательная функция: token retrieve.
 *
 * @returns {Promise<*>}
 */
async function retrieveToken() {
   const registration = await navigator.serviceWorker.register(
      SERVICE_WORKER_URL,
      { scope: SERVICE_WORKER_SCOPE },
   );

   return getToken(getMessaging(app), {
      vapidKey: VAPID_KEY,
      serviceWorkerRegistration: registration,
   });
}
