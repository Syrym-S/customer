import { useCallback, useEffect, useState } from 'react';
// React: useCallback, useEffect, useState — локальное состояние, эффекты и мемоизация
//    компонента
import i18n from '../../../shared/i18n';
// i18n — вспомогательная функция модуля

import {
   fetchMyManufacturers,
   searchManufacturers,
} from '../api/manufacturers.repository';
// fetchMyManufacturers, searchManufacturers — запросы к API
import { normalizeManufacturersResponse } from './manufacturers.helpers';
// normalizeManufacturersResponse — из manufacturers.helpers

/**
 * @returns {{ manufacturers: import('./manufacturers.helpers.js').object[], isLoading: boolean, error: string, reloadManufacturers: () => Promise<void> }}
 */
export function useMyManufacturers() {
   const [manufacturers, setManufacturers] = useState([]);
   const [isLoading, setIsLoading] = useState(false);
   const [error, setError] = useState('');

   const loadManufacturers = useCallback(async () => {
      try {
         setIsLoading(true);
         setError('');

         const response = await fetchMyManufacturers();

         setManufacturers(normalizeManufacturersResponse(response));
      } catch (requestError) {
         setError(
            requestError.response?.data?.message ||
               requestError.message ||
               i18n.t("manufacturers.loadFailed"),
         );
      } finally {
         setIsLoading(false);
      }
   }, []);

   useEffect(() => {
      loadManufacturers();
   }, [loadManufacturers]);

   return {
      manufacturers,
      isLoading,
      error,
      reloadManufacturers: loadManufacturers,
   };
}

const SEARCH_DEBOUNCE_MS = 450;

/**
 * @param {string} query
 * @returns {{ results: import('./manufacturers.helpers.js').object[], isLoading: boolean, error: string }}
 */
export function useManufacturersSearch(query) {
   const [results, setResults] = useState([]);
   const [isLoading, setIsLoading] = useState(false);
   const [error, setError] = useState('');

   useEffect(() => {
      const normalizedQuery = String(query ?? '').trim();

      if (!normalizedQuery) {
         setResults([]);
         setError('');
         setIsLoading(false);

         return undefined;
      }

      let isCancelled = false;

      const timeoutId = window.setTimeout(async () => {
         try {
            setIsLoading(true);
            setError('');

            const response = await searchManufacturers(normalizedQuery);

            if (!isCancelled) {
               setResults(normalizeManufacturersResponse(response));
            }
         } catch (requestError) {
            if (!isCancelled) {
               setResults([]);
               setError(
                  requestError.response?.data?.message ||
                     requestError.message ||
                     i18n.t("manufacturers.searchFailed"),
               );
            }
         } finally {
            if (!isCancelled) {
               setIsLoading(false);
            }
         }
      }, SEARCH_DEBOUNCE_MS);

      return () => {
         isCancelled = true;
         window.clearTimeout(timeoutId);
      };
   }, [query]);

   return { results, isLoading, error };
}
