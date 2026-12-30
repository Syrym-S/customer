import { useSearchParams } from 'react-router-dom';
// react-router-dom: useSearchParams — навигация и параметры маршрута

import { TendersList } from '../../widgets/customer-tenders/ui/TendersList';
// TendersList — дочерний компонент
import { TendersProvider } from '../../widgets/customer-tenders/model/TendersProviders';
// TendersProvider — из TendersProviders
import { TenderDetailsRouteSync } from '../../widgets/customer-tenders/ui/tender-details/TenderDetailsRouteSync';
// TenderDetailsRouteSync — дочерний компонент
import { parseTendersUrlParams } from '../../widgets/customer-tenders/model/tenders-url-params';
// parseTendersUrlParams — из tenders-url-params
import { PageContainer } from '../../shared/ui/PageContainer';
// PageContainer — дочерний компонент

/**
 * Страница тендера.
 * @returns {JSX.Element}
 */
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
