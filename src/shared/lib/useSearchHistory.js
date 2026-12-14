import { useCallback, useState } from 'react';

import {
   pushSearchHistoryEntry,
   readSearchHistory,
   removeSearchHistoryEntry,
} from './search-history.storage';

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
