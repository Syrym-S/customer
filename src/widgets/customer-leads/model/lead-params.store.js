import { useEffect } from 'react';
// React: useEffect — локальное состояние, эффекты и мемоизация компонента
import { create } from 'zustand';
// zustand: create — глобальное хранилище состояния

import { fetchLeadParams } from '../api/lead-params.repository';
// fetchLeadParams — запросы к API

const emptyOptions = {
   loadingType: [],
   packagingType: [],
   compositionType: [],
   transportType: [],
};

/**
 * Хранилище справочников заявки: типы погрузки, упаковки, состава и транспорта.
 */
export const useLeadParamsStore = create((set, get) => ({
   options: emptyOptions,
   status: 'idle',

   ensureLeadParamsLoaded() {
      const { status } = get();

      if (status === 'loading' || status === 'loaded') {
         return;
      }

      set({ status: 'loading' });

      fetchLeadParams()
         .then((options) => {
            set({ options, status: 'loaded' });
         })
         .catch((error) => {
            console.error('Не удалось загрузить параметры заявки:', error);
            set({ options: emptyOptions, status: 'error' });
         });
   },
}));

// Fetches the four option lists once per session (cached in the store) and
// keeps the consuming component subscribed to them.
/**
 * @returns {import('../api/lead-params.api.js').object}
 */
export function useLeadParamsOptions() {
   const options = useLeadParamsStore((state) => state.options);
   const ensureLeadParamsLoaded = useLeadParamsStore(
      (state) => state.ensureLeadParamsLoaded,
   );

   useEffect(() => {
      ensureLeadParamsLoaded();
   }, [ensureLeadParamsLoaded]);

   return options;
}
