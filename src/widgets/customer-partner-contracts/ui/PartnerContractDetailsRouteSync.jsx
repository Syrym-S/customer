import { useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';

import { usePartnerContractsContext } from '../model/usePartnerContractsContext';

function getContractIdFromPathname(pathname) {
   const match = String(pathname).match(
      /\/customer\/(?:contracts|agreements)\/([^/?#]+)/,
   );

   return match?.[1] ? decodeURIComponent(match[1]) : null;
}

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
