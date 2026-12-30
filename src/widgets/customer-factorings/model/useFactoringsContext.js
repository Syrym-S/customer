import { useContext } from 'react';
// React: useContext — локальное состояние, эффекты и мемоизация компонента

import { FactoringsContext } from './FactoringsContext';
// FactoringsContext — дочерний компонент

/**
 * @returns {object}
 */
export function useFactoringsContext() {
    const context = useContext(FactoringsContext);

    if (!context) {
        throw new Error(
            'useFactoringsContext must be used within FactoringsProvider',
        );
    }

    return context;
}
