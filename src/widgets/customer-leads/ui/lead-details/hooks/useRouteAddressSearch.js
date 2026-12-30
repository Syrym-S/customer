import { useEffect, useState } from 'react';
// React: useEffect, useState — локальное состояние, эффекты и мемоизация компонента
import { searchGeocode } from '../../../../../features/create-lead/api/geocoding.api';
// searchGeocode — запросы к API

/**
 * @param {{ inputValue: string, currentValue?: unknown }} input
 * @returns {{ options: object[], setOptions: (options: object[]) => void, isLoading: boolean }}
 */
export function useRouteAddressSearch({ inputValue, currentValue }) {
   const [options, setOptions] = useState([]);
   const [isLoading, setIsLoading] = useState(false);

   useEffect(() => {
      const query = inputValue.trim();

      if (query.length < 2 || query === currentValue) {
         setOptions([]);
         return;
      }

      const controller = new AbortController();

      const timeoutId = setTimeout(async () => {
         try {
            setIsLoading(true);

            const result = await searchGeocode(query, {
               signal: controller.signal,
            });

            setOptions(result);
         } catch (error) {
            if (error.name !== 'AbortError') {
               console.error(error);
               setOptions([]);
            }
         } finally {
            setIsLoading(false);
         }
      }, 300);

      return () => {
         controller.abort();
         clearTimeout(timeoutId);
      };
   }, [inputValue, currentValue]);

   return {
      options,
      setOptions,
      isLoading,
   };
}
