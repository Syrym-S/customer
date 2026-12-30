import { useMemo } from 'react';
// React: useMemo — локальное состояние, эффекты и мемоизация компонента

import { useFeatureFlagsStore } from '../../../shared/model/feature-flags.store';
// useFeatureFlagsStore — глобальное состояние
import { createCustomerStatsConfig } from './stats.config';
// createCustomerStatsConfig — из stats.config

/**
 * Вспомогательная функция: config статистики заказчика use.
 *
 * @returns {*}
 */
export function useCustomerStatsConfig() {
   const isFactoringEnabled = useFeatureFlagsStore((state) => state.factoring);
   const isTenderEnabled = useFeatureFlagsStore((state) => state.tender);

   return useMemo(
      () => createCustomerStatsConfig({ isFactoringEnabled, isTenderEnabled }),
      [isFactoringEnabled, isTenderEnabled],
   );
}
