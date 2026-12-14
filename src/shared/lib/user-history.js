import { clearAllHistoryStores } from './history-storage';

import './route-history.storage';
import './search-history.storage';
import './tnved-history.storage';

export function clearUserHistory() {
   clearAllHistoryStores();
}
