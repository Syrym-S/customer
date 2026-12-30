import { useContext } from 'react';
// React: useContext — локальное состояние, эффекты и мемоизация компонента

import { ComplaintsContext } from './ComplaintsContext';
// ComplaintsContext — дочерний компонент

/**
 * @returns {object}
 */
export function useComplaintsContext() {
   const context = useContext(ComplaintsContext);

   if (!context) {
      throw new Error(
         'useComplaintsContext must be used inside ComplaintsProvider',
      );
   }

   return context;
}
