import { useSessionStore } from '../model/session.store';
// useSessionStore — глобальное состояние
import { clearAllHistoryStores, hydrateAllHistoryStores } from './history-storage';
// clearAllHistoryStores, hydrateAllHistoryStores — из history-storage

import './route-history.storage';
//  — из route-history.storage
import './search-history.storage';
//  — из search-history.storage
import './tnved-history.storage';
//  — из tnved-history.storage

let unsubscribeFromSession = null;

/**
 * Очищает истории пользователя.
 *
 * @returns {void}
 */
export function clearUserHistory() {
   clearAllHistoryStores();
}

export async function hydrateUserHistory() {
   await hydrateAllHistoryStores();

   if (unsubscribeFromSession) {
      return;
   }

   unsubscribeFromSession = useSessionStore.subscribe((state, previousState) => {
      if (state.userId !== previousState.userId) {
         void hydrateAllHistoryStores();
      }
   });
}
