import { PageContainer } from '../../shared/ui/PageContainer';
// PageContainer — дочерний компонент
import { ComplaintsProvider } from '../../widgets/customer-complaints/model/ComplaintsProvider';
// ComplaintsProvider — дочерний компонент
import { ComplaintDetailsRouteSync } from '../../widgets/customer-complaints/ui/ComplaintDetailsRouteSync';
// ComplaintDetailsRouteSync — дочерний компонент
import { ComplaintsList } from '../../widgets/customer-complaints/ui/ComplaintsList';
// ComplaintsList — дочерний компонент

/**
 * Страница претензий.
 * @returns {JSX.Element}
 */
export function ComplaintsPage() {
   return (
      <ComplaintsProvider>
         <ComplaintDetailsRouteSync />

         <PageContainer>
            <ComplaintsList />
         </PageContainer>
      </ComplaintsProvider>
   );
}
