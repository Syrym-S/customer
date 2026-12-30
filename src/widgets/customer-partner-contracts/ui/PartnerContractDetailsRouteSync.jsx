import { useEffect, useRef } from 'react';
// React: useEffect, useRef — локальное состояние, эффекты и мемоизация компонента
import { useParams } from 'react-router-dom';
// react-router-dom: useParams — навигация и параметры маршрута

import { usePartnerContractsContext } from '../model/usePartnerContractsContext';
// usePartnerContractsContext — хук с логикой этого экрана

/**
 * Компонент маршрута подробностей договора партнёра.
 *
 * @param {string} pathname
 * @returns {*}
 */
function getContractIdFromPathname(pathname) {
   const match = String(pathname).match(
      /\/customer\/(?:contracts|agreements)\/([^/?#]+)/,
   );

   return match?.[1] ? decodeURIComponent(match[1]) : null;
}

/**
 * Компонент маршрута подробностей договора партнёра.
 * @returns {JSX.Element}
 */
export function PartnerContractDetailsRouteSync() {
   const { contractId: paramsContractId } = useParams();
   const { openContractDetails } = usePartnerContractsContext();

   const lastSyncedContractIdRef = useRef(null);

   const routeContractId =
      paramsContractId || getContractIdFromPathname(window.location.pathname);

   useEffect(() => {
      if (!routeContractId) {
         lastSyncedContractIdRef.current = null;
         return;
      }

      if (String(lastSyncedContractIdRef.current) === String(routeContractId)) {
         return;
      }

      lastSyncedContractIdRef.current = routeContractId;

      openContractDetails({ id: routeContractId });
   }, [routeContractId, openContractDetails]);

   return null;
}
