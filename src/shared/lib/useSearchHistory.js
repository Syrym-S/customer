import { useCallback, useState } from 'react';
// React: useCallback, useState — локальное состояние, эффекты и мемоизация компонента

import {
   pushSearchHistoryEntry,
   readSearchHistory,
   removeSearchHistoryEntry,
} from './search-history.storage';
// pushSearchHistoryEntry, readSearchHistory, removeSearchHistoryEntry — из
//    search-history.storage

/**
 * @param {string} bucket
 * @returns {{ history: string[], refreshHistory: () => void, commitHistoryEntry: (query: string) => void, removeHistoryEntry: (query: string) => void }}
 */
export function useSearchHistory(bucket) {
   const [history, setHistory] = useState(() => readSearchHistory(bucket));

   const refreshHistory = useCallback(() => {
      setHistory(readSearchHistory(bucket));
   }, [bucket]);

   const commitHistoryEntry = useCallback(
      (query) => {
         setHistory(pushSearchHistoryEntry(bucket, query));
      },
      [bucket],
   );

   const removeHistoryEntry = useCallback(
      (query) => {
         setHistory(removeSearchHistoryEntry(bucket, query));
      },
      [bucket],
   );

   return {
      history,
      refreshHistory,
      commitHistoryEntry,
      removeHistoryEntry,
   };
}
