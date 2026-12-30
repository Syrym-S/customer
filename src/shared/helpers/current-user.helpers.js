import { getSessionUserId } from '../model/session.store';
// getSessionUserId — глобальное состояние

/**
 * Возвращает идентификатора пользователя current.
 *
 * @returns {*}
 */
export function getCurrentUserId() {
   const sessionUserId = getSessionUserId();

   if (sessionUserId != null) {
      return sessionUserId;
   }

   const appData = window?.APP_DATA || {};

   return appData.user_id ?? appData.userId ?? null;
}
