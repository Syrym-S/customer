import { useContext } from 'react';
// React: useContext — локальное состояние, эффекты и мемоизация компонента

import { PartnerContractsContext } from './PartnerContractsContext';
// PartnerContractsContext — дочерний компонент

/**
 * @returns {object}
 */
export function usePartnerContractsContext() {
   const context = useContext(PartnerContractsContext);

   if (!context) {
      throw new Error(
         'usePartnerContractsContext must be used inside PartnerContractsProvider',
      );
   }

   return context;
}
