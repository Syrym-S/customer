import { useCallback, useEffect, useRef, useState } from 'react';
// React: useCallback, useEffect, useRef, useState — локальное состояние, эффекты и
//    мемоизация компонента

import {
   notificationDomainEventNames,
   subscribeToNotificationDomainEvent,
} from '../../../shared/model/notification-domain-events';
// notificationDomainEventNames, subscribeToNotificationDomainEvent — из
//    notification-domain-events
import { customerStatsConfig } from './stats.config';
// customerStatsConfig — из stats.config
import { isSameStatsPeriod } from './stats.helpers';
// isSameStatsPeriod — из stats.helpers

const REFETCH_DEBOUNCE_MS = 400;
import i18n from '../../../shared/i18n';
// i18n — вспомогательная функция модуля

const LOAD_ERROR_KEY = 'dashboard.stats.loadFailed';

const REFRESH_EVENT_NAMES = [
   notificationDomainEventNames.leadsChanged,
   notificationDomainEventNames.tendersChanged,
   notificationDomainEventNames.factoringsChanged,
   notificationDomainEventNames.shippingChanged,
];

const IDLE_REFRESHING_SECTIONS = {
   factoringsPeriod: false,
};

/**
 * @param {{ factoringsPeriod?: string|{ from: string, to: string } }} periods
 * @param {typeof customerStatsConfig} [config]
 * @returns {{ data: import('./stats.adapter.js').object|null, isLoading: boolean, isRefreshing: boolean, refreshingSections: Record<string, boolean>, error: string|null, retry: () => void }}
 */
export function useDashboardStats(
   { factoringsPeriod },
   config = customerStatsConfig,
) {
   const [data, setData] = useState(null);
   const [isLoading, setIsLoading] = useState(true);
   const [refreshingSections, setRefreshingSections] = useState(
      IDLE_REFRESHING_SECTIONS,
   );
   const [error, setError] = useState(null);

   const requestIdRef = useRef(0);
   const hasDataRef = useRef(false);
   const loadedPeriodsRef = useRef(null);

   const loadStats = useCallback(
      async ({ silent = false } = {}) => {
         requestIdRef.current += 1;
         const requestId = requestIdRef.current;

         if (!silent) {
            setError(null);

            if (hasDataRef.current) {
               const loadedPeriods = loadedPeriodsRef.current;

               setRefreshingSections((current) => ({
                  factoringsPeriod:
                     current.factoringsPeriod ||
                     !isSameStatsPeriod(
                        loadedPeriods?.factoringsPeriod,
                        factoringsPeriod,
                     ),
               }));
            } else {
               setIsLoading(true);
            }
         }

         try {
            const response = await config.fetchStats({ factoringsPeriod });

            if (requestId !== requestIdRef.current) {
               return;
            }

            hasDataRef.current = true;
            loadedPeriodsRef.current = { factoringsPeriod };
            setData(config.mapResponse(response));
            setError(null);
         } catch {
            if (requestId !== requestIdRef.current) {
               return;
            }

            if (!silent) {
               setError(i18n.t(LOAD_ERROR_KEY));
            }
         } finally {
            if (requestId === requestIdRef.current) {
               setIsLoading(false);
               setRefreshingSections(IDLE_REFRESHING_SECTIONS);
            }
         }
      },
      [factoringsPeriod, config],
   );

   const retry = useCallback(() => {
      loadStats();
   }, [loadStats]);

   useEffect(() => {
      loadStats();

      return () => {
         requestIdRef.current += 1;
      };
   }, [loadStats]);

   useEffect(() => {
      let timeoutId = null;

      function scheduleSilentReload() {
         window.clearTimeout(timeoutId);
         timeoutId = window.setTimeout(() => {
            loadStats({ silent: true });
         }, REFETCH_DEBOUNCE_MS);
      }

      const unsubscribers = REFRESH_EVENT_NAMES.map((eventName) =>
         subscribeToNotificationDomainEvent(eventName, scheduleSilentReload),
      );

      return () => {
         window.clearTimeout(timeoutId);
         unsubscribers.forEach((unsubscribe) => unsubscribe());
      };
   }, [loadStats]);

   const isRefreshing = refreshingSections.factoringsPeriod;

   return { data, isLoading, isRefreshing, refreshingSections, error, retry };
}
