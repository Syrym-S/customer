import { useContext } from 'react';
// React: useContext — локальное состояние, эффекты и мемоизация компонента

import { AdvertisementsContext } from './AdvertisementsContext';
// AdvertisementsContext — дочерний компонент

/**
 * @returns {object}
 */
export function useAdvertisementsContext() {
   const context = useContext(AdvertisementsContext);

   if (!context) {
      throw new Error(
         'useAdvertisementsContext must be used inside AdvertisementsProvider',
      );
   }

   return context;
}
