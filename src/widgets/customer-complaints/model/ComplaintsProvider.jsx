import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import { useCallback, useEffect, useMemo, useState } from 'react';
// React: useCallback, useEffect, useMemo, useState — локальное состояние, эффекты и
//    мемоизация компонента

import { fetchComplaints } from '../api/complaints.api';
// fetchComplaints — запросы к API
import { ComplaintsContext } from './ComplaintsContext';
// ComplaintsContext — дочерний компонент

/**
 * Провайдер контекста претензий.
 *
 * @param {object} props
 * @param {React.ReactNode} props.children
 * @returns {JSX.Element}
 */
export function ComplaintsProvider({ children }) {
   const { t } = useTranslation();

   const [complaints, setComplaints] = useState([]);
   const [openComplaint, setOpenComplaint] = useState(null);

   const [isLoading, setIsLoading] = useState(false);
   const [error, setError] = useState(null);

   const loadComplaints = useCallback(async ({ withLoader = true } = {}) => {
      try {
         if (withLoader) {
            setIsLoading(true);
         }

         setError(null);

         const response = await fetchComplaints();

         setComplaints(Array.isArray(response.results) ? response.results : []);
      } catch (requestError) {
         setError(requestError.message || t("complaints.loadFailed"));
      } finally {
         if (withLoader) {
            setIsLoading(false);
         }
      }
   }, [t]);

   useEffect(() => {
      loadComplaints({ withLoader: true });
   }, [loadComplaints]);

   const value = useMemo(
      () => ({
         complaints,
         openComplaint,
         setOpenComplaint,

         isLoading,
         error,

         reloadComplaints: loadComplaints,
      }),
      [complaints, openComplaint, isLoading, error, loadComplaints],
   );

   return (
      <ComplaintsContext.Provider value={value}>
         {children}
      </ComplaintsContext.Provider>
   );
}

ComplaintsProvider.propTypes = {
   children: PropTypes.node.isRequired,
};
