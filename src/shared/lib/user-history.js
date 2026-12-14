import { useSessionStore } from '../model/session.store';
import { clearAllHistoryStores, hydrateAllHistoryStores } from './history-storage';

import './route-history.storage';
import './search-history.storage';
import './tnved-history.storage';

let unsubscribeFromSession = null;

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
