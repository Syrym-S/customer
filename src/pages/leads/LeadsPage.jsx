import { useSearchParams } from 'react-router-dom';

import { CustomerMap } from '../../widgets/customer-map/ui/CustomerMap';
import { CustomerToolbar } from '../../widgets/customer-toolbar/CustomerToolbar';
import { LeadsList } from '../../widgets/customer-leads/ui/LeadsList';
import { LeadsProvider } from '../../widgets/customer-leads/model/LeadsProvider';
import { LeadDetailsRouteSync } from '../../widgets/customer-leads/ui/lead-details/LeadDetailsRouteSync';
import { parseLeadsUrlParams } from '../../widgets/customer-leads/model/leads-url-params';
import { PageContainer } from '../../shared/ui/PageContainer';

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
