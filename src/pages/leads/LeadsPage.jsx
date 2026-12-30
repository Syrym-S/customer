import { useSearchParams } from 'react-router-dom';
// react-router-dom: useSearchParams — навигация и параметры маршрута

import { CustomerMap } from '../../widgets/customer-map/ui/CustomerMap';
// CustomerMap — дочерний компонент
import { CustomerToolbar } from '../../widgets/customer-toolbar/CustomerToolbar';
// CustomerToolbar — дочерний компонент
import { LeadsList } from '../../widgets/customer-leads/ui/LeadsList';
// LeadsList — дочерний компонент
import { LeadsProvider } from '../../widgets/customer-leads/model/LeadsProvider';
// LeadsProvider — дочерний компонент
import { LeadDetailsRouteSync } from '../../widgets/customer-leads/ui/lead-details/LeadDetailsRouteSync';
// LeadDetailsRouteSync — дочерний компонент
import { parseLeadsUrlParams } from '../../widgets/customer-leads/model/leads-url-params';
// parseLeadsUrlParams — из leads-url-params
import { PageContainer } from '../../shared/ui/PageContainer';
// PageContainer — дочерний компонент

/**
 * Страница заказов.
 * @returns {JSX.Element}
 */
export function LeadsPage() {
   const [searchParams] = useSearchParams();

   const { scope, status } = parseLeadsUrlParams(searchParams);

   return (
      <LeadsProvider
         key={`${scope}:${status}`}
         initialScope={scope}
         initialStatus={status}
      >
         <LeadDetailsRouteSync />

         <PageContainer>
               <CustomerMap />
               <CustomerToolbar />
               <LeadsList />
         </PageContainer>
      </LeadsProvider>
   );
}
