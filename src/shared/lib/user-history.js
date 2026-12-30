import { clearAllHistoryStores } from './history-storage';
// clearAllHistoryStores — из history-storage

import './route-history.storage';
//  — из route-history.storage
import './search-history.storage';
//  — из search-history.storage
import './tnved-history.storage';
//  — из tnved-history.storage

/**
 * @returns {void}
 */
export function clearUserHistory() {
   clearAllHistoryStores();
}
