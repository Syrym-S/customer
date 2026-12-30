import { useContext } from 'react';
// React: useContext — локальное состояние, эффекты и мемоизация компонента

import { LeadsContext } from './LeadsContext';
// LeadsContext — дочерний компонент

/**
 * @returns {object}
 */
export function useLeadsContext() {
   const context = useContext(LeadsContext);

   if (!context) {
      throw new Error('useLeadsContext must be used inside LeadsProvider');
   }

   return context;
}
