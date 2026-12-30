import { useContext } from 'react';
// React: useContext — локальное состояние, эффекты и мемоизация компонента

import { LeadsContext } from './LeadsContext';
// LeadsContext — дочерний компонент

/**
 * @returns {object|null}
 */
export function useOptionalLeadsContext() {
   return useContext(LeadsContext);
}
