import { useSearchParams } from 'react-router-dom';

import { TendersList } from '../../widgets/customer-tenders/ui/TendersList';
import { TendersProvider } from '../../widgets/customer-tenders/model/TendersProviders';
import { TenderDetailsRouteSync } from '../../widgets/customer-tenders/ui/tender-details/TenderDetailsRouteSync';
import { parseTendersUrlParams } from '../../widgets/customer-tenders/model/tenders-url-params';
import { PageContainer } from '../../shared/ui/PageContainer';

export function TenderPage() {
   const [searchParams] = useSearchParams();

   const { status } = parseTendersUrlParams(searchParams);

   return (
      <TendersProvider key={status} initialStatus={status}>
         <TenderDetailsRouteSync />

         <PageContainer>
               <TendersList />
         </PageContainer>
      </TendersProvider>
   );
}
