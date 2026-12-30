import { PageContainer } from '../../shared/ui/PageContainer';
// PageContainer — дочерний компонент
import { AdvertisementsProvider } from '../../widgets/customer-advertisements/model/AdvertisementsProvider';
// AdvertisementsProvider — дочерний компонент
import { AdvertisementsList } from '../../widgets/customer-advertisements/ui/AdvertisementsList';
// AdvertisementsList — дочерний компонент

/**
 * Страница объявлений.
 * @returns {JSX.Element}
 */
export function AdvertisementsPage() {
   return (
      <AdvertisementsProvider>
         <PageContainer>
            <AdvertisementsList />
         </PageContainer>
      </AdvertisementsProvider>
   );
}
