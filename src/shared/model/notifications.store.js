import { create } from 'zustand';
// zustand: create — глобальное хранилище состояния
import i18n from '../i18n';
// i18n — вспомогательная функция модуля
import {
   getNotificationMessageText,
   getNotificationThemeText,
} from '../../widgets/customer-notifications/lib/notification-texts';
// getNotificationMessageText, getNotificationThemeText — из notification-texts

export const REALTIME_NOTIFICATION_TOAST_OPEN_EVENT =
   'realtime-notification-toast:open';

/**
 * Создаёт идентификатора уведомления.
 *
 * @returns {string}
 */
function createNotificationId() {
   return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

/**
 * Логирует уведомления.
 *
 * @param {*} notification
 * @returns {void}
 */
function logNotification(notification) {
   const logPayload = {
      title: notification.title,
      message: notification.message,
      meta: notification.meta,
   };

   if (notification.type === 'error') {
      console.error('[notification:error]', logPayload);
      return;
   }

   if (notification.type === 'warning') {
      console.warn('[notification:warning]', logPayload);
      return;
   }
}

/**
 * Хранилище всплывающих уведомлений (тостов).
 */
export const useNotificationsStore = create((set) => ({
   notifications: [],

   addNotification: ({
      type = 'success',
      title = '',
      message,
      meta = null,
      autoCloseMs = 5000,
   }) => {
      const notification = {
         id: createNotificationId(),
         type,
         title,
         message,
         meta,
         autoCloseMs,
         createdAt: Date.now(),
      };

      logNotification(notification);

      set((state) => ({
         notifications: [notification, ...state.notifications],
      }));

      return notification.id;
   },

   removeNotification: (id) => {
      set((state) => ({
         notifications: state.notifications.filter(
            (notification) => notification.id !== id,
         ),
      }));
   },

   clearNotifications: () => {
      set({ notifications: [] });
   },
}));

/**
 * @param {string} message
 * @param {object} [meta]
 * @returns {string}
 */
export function notifyError(message, meta) {
   return useNotificationsStore.getState().addNotification({
      type: 'error',
      message,
      meta,
   });
}

/**
 * @param {string} message
 * @param {object} [meta]
 * @returns {string}
 */
export function notifyWarning(message, meta) {
   return useNotificationsStore.getState().addNotification({
      type: 'warning',
      message,
      meta,
   });
}

/**
 * @param {string} message
 * @param {object} [meta]
 * @returns {string}
 */
export function notifySuccess(message, meta) {
   return useNotificationsStore.getState().addNotification({
      type: 'success',
      message,
      meta,
   });
}

/**
 * @param {object|null|undefined} notification
 * @returns {string|null}
 */
export function notifyRealtimeNotification(notification) {
   if (!notification?.message && !notification?.theme) {
      return null;
   }

   return useNotificationsStore.getState().addNotification({
      type: 'info',
      title:
         getNotificationThemeText(notification) ||
         i18n.t('notifications.newToast'),
      message:
         getNotificationMessageText(notification) ||
         i18n.t('notifications.newToastBody'),
      autoCloseMs: 8000,
      meta: {
         source: 'realtime-notification',
         notification,
      },
   });
}

/**
 * @returns {string|null}
 */
export function notifyEmailVerificationRequired() {
   const { notifications, addNotification } = useNotificationsStore.getState();

   const alreadyExists = notifications.some(
      (notification) => notification.meta?.source === 'email-verification',
   );

   if (alreadyExists) {
      return null;
   }

   return addNotification({
      type: 'warning',
      title: i18n.t('verification.emailNotConfirmed'),
      message:
         i18n.t('verification.banner'),
      autoCloseMs: 0,
      meta: {
         source: 'email-verification',
      },
   });
}

/**
 * @returns {void}
 */
export function removeEmailVerificationNotification() {
   const { notifications, removeNotification } =
      useNotificationsStore.getState();

   const notification = notifications.find(
      (item) => item.meta?.source === 'email-verification',
   );

   if (notification) {
      removeNotification(notification.id);
   }
}
