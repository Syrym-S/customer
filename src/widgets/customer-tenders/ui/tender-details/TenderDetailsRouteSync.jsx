import { useEffect, useRef } from 'react';
// React: useEffect, useRef — локальное состояние, эффекты и мемоизация компонента
import { useParams } from 'react-router-dom';
// react-router-dom: useParams — навигация и параметры маршрута
import { useTendersContext } from '../../model/useTendersContext';
// useTendersContext — хук с логикой этого экрана

/**
 * Возвращает pathname from идентификатора тендера.
 *
 * @param {string} pathname
 * @returns {*}
 */
function getTenderIdFromPathname(pathname) {
   const match = String(pathname).match(/\/customer\/tenders\/([^/?#]+)/);

   return match?.[1] ? decodeURIComponent(match[1]) : null;
}

/**
 * Компонент маршрута подробностей тендера.
 * @returns {JSX.Element}
 */
export function TenderDetailsRouteSync() {
   const { tenderId: paramsTenderId } = useParams();
   const { openTenderDetails } = useTendersContext();

   const lastSyncedTenderIdRef = useRef(null);

   const routeTenderId =
      paramsTenderId || getTenderIdFromPathname(window.location.pathname);

   useEffect(() => {
      if (!routeTenderId) {
         lastSyncedTenderIdRef.current = null;
         return;
      }

      if (String(lastSyncedTenderIdRef.current) === String(routeTenderId)) {
         return;
      }

      lastSyncedTenderIdRef.current = routeTenderId;

      openTenderDetails({
         id: routeTenderId,
         isRoutePlaceholder: true,
      });
   }, [routeTenderId, openTenderDetails]);

   return null;
}