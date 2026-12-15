import { useContext } from 'react';

import { PartnerContractsContext } from './PartnerContractsContext';

export function usePartnerContractsContext() {
   const context = useContext(PartnerContractsContext);

   if (!context) {
      throw new Error(
         'usePartnerContractsContext must be used inside PartnerContractsProvider',
      );
   }

   return context;
}
