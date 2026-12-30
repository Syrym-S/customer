import { useContext } from 'react';
// React: useContext — локальное состояние, эффекты и мемоизация компонента

import { TendersContext } from './TendersContext';
// TendersContext — дочерний компонент

/**
 * @returns {object}
 */
export function useTendersContext() {
   const context = useContext(TendersContext);

   if (!context) {
      throw new Error('useTendersContext must be used within TendersProvider');
   }

   return context;
}
