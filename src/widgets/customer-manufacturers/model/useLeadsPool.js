import { useCallback, useEffect, useState } from 'react';
// React: useCallback, useEffect, useState — локальное состояние, эффекты и мемоизация
//    компонента
import i18n from '../../../shared/i18n';
// i18n — вспомогательная функция модуля

import { fetchCustomerLeads } from '../../customer-leads/api/leads.repository';
// fetchCustomerLeads — запросы к API
import { mapLeadsResponseFromApi } from '../../customer-leads/model/lead.adapter';
// mapLeadsResponseFromApi — приведение ответа API к модели
import { withLeadManufacturers } from '../api/manufacturers.repository';
// withLeadManufacturers — запросы к API
import { LEADS_POOL_LIMIT } from './manufacturers.helpers';
// LEADS_POOL_LIMIT — из manufacturers.helpers

/**
 * @param {string|number} [manufacturerId]
 * @returns {{ leads: object[], isLoading: boolean, error: string, reloadLeads: () => Promise<void> }}
 */
export function useLeadsPool(manufacturerId = '') {
   const [leads, setLeads] = useState([]);
   const [isLoading, setIsLoading] = useState(false);
   const [error, setError] = useState('');

   const loadLeads = useCallback(async () => {
      try {
         setIsLoading(true);
         setError('');

         const response = await fetchCustomerLeads({
            page: 1,
            perPage: LEADS_POOL_LIMIT,
            manufacturerId,
         });

         const mappedResponse = mapLeadsResponseFromApi(response);

         setLeads(withLeadManufacturers(mappedResponse.leads));
      } catch (requestError) {
         setError(
            requestError.response?.data?.message ||
               requestError.message ||
               i18n.t("manufacturers.shipments.loadFailed"),
         );
      } finally {
         setIsLoading(false);
      }
   }, [manufacturerId]);

   useEffect(() => {
      loadLeads();
   }, [loadLeads]);

   return { leads, isLoading, error, reloadLeads: loadLeads };
}
