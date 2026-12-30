import { useEffect } from 'react';
// React: useEffect — локальное состояние, эффекты и мемоизация компонента
import { useParams } from 'react-router-dom';
// react-router-dom: useParams — навигация и параметры маршрута

import { mapLeadFromApi } from '../../model/lead.adapter';
// mapLeadFromApi — приведение ответа API к модели
import { useLeadsContext } from '../../model/useLeadsContext';
// useLeadsContext — хук с логикой этого экрана

/**
 * Возвращает pathname from идентификатора заказа.
 *
 * @param {string} pathname
 * @returns {*}
 */
function getLeadIdFromPathname(pathname) {
   const match = String(pathname).match(/\/customer\/leads\/([^/?#]+)/);

   return match?.[1] ? decodeURIComponent(match[1]) : null;
}

/**
 * Компонент маршрута подробностей заказа.
 * @returns {JSX.Element}
 */
export function LeadDetailsRouteSync() {
   const { leadId: paramsLeadId } = useParams();
   const { setOpenLead } = useLeadsContext();
   const routeLeadId =
      paramsLeadId || getLeadIdFromPathname(window.location.pathname);

   useEffect(() => {
      if (!routeLeadId) {
         return;
      }

      setOpenLead((prevOpenLead) => {
         if (String(prevOpenLead?.id) === String(routeLeadId)) {
            return prevOpenLead;
         }

         return {
            ...mapLeadFromApi({ id: routeLeadId }),
            isRoutePlaceholder: true,
         };
      });
   }, [routeLeadId, setOpenLead]);

   return null;
}
