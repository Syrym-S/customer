import { openExternalLink } from '../../../shared/lib/external-link';
// openExternalLink — из external-link
import {
   NOTIFICATION_LINK_EXTERNAL,
   NOTIFICATION_LINK_IN_APP,
   resolveNotificationLinkTarget,
} from '../lib/notification-link';
// NOTIFICATION_LINK_EXTERNAL, NOTIFICATION_LINK_IN_APP, resolveNotificationLinkTarget — из
//    notification-link
import { useNotificationNavigationStore } from './notification-navigation.store';
// useNotificationNavigationStore — глобальное состояние

/**
 * Вспомогательная функция: link уведомления to navigate.
 *
 * @param {object} options
 * @returns {boolean}
 */
export function navigateToNotificationLink({ link, navigate }) {
   const target = resolveNotificationLinkTarget(link);

   if (target.kind === NOTIFICATION_LINK_IN_APP) {
      navigate(target.path);

      return true;
   }

   if (target.kind === NOTIFICATION_LINK_EXTERNAL) {
      openExternalLink(target.url);

      return true;
   }

   return false;
}

/**
 * Вспомогательная функция: navigation link уведомления request.
 *
 * @param {*} link
 * @returns {void}
 */
export function requestNotificationLinkNavigation(link) {
   if (!link) {
      return;
   }

   useNotificationNavigationStore.getState().setPendingLink(link);
}
