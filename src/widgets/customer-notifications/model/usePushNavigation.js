import { useEffect } from 'react';
// React: useEffect — локальное состояние, эффекты и мемоизация компонента

import { LocalNotifications } from '@capacitor/local-notifications';
// @capacitor/local-notifications: LocalNotifications
import { FirebaseMessaging } from '@capacitor-firebase/messaging';
// @capacitor-firebase/messaging: FirebaseMessaging

import i18n from '../../../shared/i18n';
// i18n — вспомогательная функция модуля
import { getPlatform, isNative } from '../../../shared/config/platform';
// getPlatform, isNative — из platform
import { addPluginListener } from '../../../shared/lib/capacitor-plugin';
// addPluginListener — из capacitor-plugin
import { publishNotificationDomainEvent } from '../../../shared/model/notification-domain-events';
// publishNotificationDomainEvent — из notification-domain-events
import { PUSH_CHANNEL_ID } from '../../../services/firebase';
// PUSH_CHANNEL_ID — из firebase
import {
   getNotificationMessageText,
   getNotificationThemeText,
} from '../lib/notification-texts';
// getNotificationMessageText, getNotificationThemeText — из notification-texts
import { requestNotificationLinkNavigation } from './notification-navigation';
// requestNotificationLinkNavigation — из notification-navigation

const PUSH_NAVIGATE_MESSAGE = 'push-navigate';
const FOREGROUND_NOTIFICATION_SMALL_ICON = 'ic_stat_notification';

let foregroundNotificationId = 0;

/**
 * Читает data push.
 *
 * @param {*} notification
 * @returns {*}
 */
function readPushData(notification) {
   return notification?.data || notification?.notification?.data || {};
}

/**
 * Читает link push.
 *
 * @param {*} data
 * @returns {*}
 */
function readPushLink(data) {
   return data.link || data.url || '';
}

/**
 * Вспомогательная функция: уведомления foreground show.
 *
 * @param {*} event
 * @returns {Promise<void>}
 */
async function showForegroundNotification(event) {
   if (getPlatform() !== 'android') {
      return;
   }

   const data = readPushData(event);

   const title = event?.title || data.title || data.theme || '';
   const body = event?.body || data.body || data.message || '';

   if (!title && !body) {
      return;
   }

   const translatable = {
      theme: title,
      message: body,
      type: data.type || '',
   };

   foregroundNotificationId += 1;

   try {
      await LocalNotifications.schedule({
         notifications: [
            {
               id: foregroundNotificationId,
               title:
                  getNotificationThemeText(translatable) ||
                  i18n.t('notifications.newToast'),
               body: getNotificationMessageText(translatable),
               channelId: PUSH_CHANNEL_ID,
               smallIcon: FOREGROUND_NOTIFICATION_SMALL_ICON,
               extra: { link: readPushLink(data) },
            },
         ],
      });
   } catch (error) {
      console.error('Push failed to show foreground notification', error);
   }
}

/**
 * Вспомогательная функция: navigation push use.
 *
 * @returns {*}
 */
export function usePushNavigation() {
   useEffect(() => {
      if (!isNative) {
         return undefined;
      }

      const removeAction = addPluginListener(
         FirebaseMessaging,
         'notificationActionPerformed',
         (event) => {
            requestNotificationLinkNavigation(
               readPushLink(readPushData(event?.notification)),
            );
         },
      );

      const removeReceived = addPluginListener(
         FirebaseMessaging,
         'notificationReceived',
         (event) => {
            publishNotificationDomainEvent({
               type: readPushData(event?.notification).type,
            });

            showForegroundNotification(event?.notification);
         },
      );

      const removeLocalAction = addPluginListener(
         LocalNotifications,
         'localNotificationActionPerformed',
         (action) => {
            requestNotificationLinkNavigation(
               action?.notification?.extra?.link || '',
            );
         },
      );

      return () => {
         removeAction();
         removeReceived();
         removeLocalAction();
      };
   }, []);

   useEffect(() => {
      if (isNative || !('serviceWorker' in navigator)) {
         return undefined;
      }

      function handleMessage(event) {
         if (event.data?.type !== PUSH_NAVIGATE_MESSAGE || !event.data.url) {
            return;
         }

         requestNotificationLinkNavigation(event.data.url);
      }

      navigator.serviceWorker.addEventListener('message', handleMessage);

      return () => {
         navigator.serviceWorker.removeEventListener('message', handleMessage);
      };
   }, []);
}
