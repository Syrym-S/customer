import { PartnerContractsProvider } from '../../widgets/customer-partner-contracts/model/PartnerContractsProvider';
// PartnerContractsProvider — дочерний компонент
import { PartnerContractDetailsRouteSync } from '../../widgets/customer-partner-contracts/ui/PartnerContractDetailsRouteSync';
// PartnerContractDetailsRouteSync — дочерний компонент
import { PartnerContractsList } from '../../widgets/customer-partner-contracts/ui/PartnerContractsList';
// PartnerContractsList — дочерний компонент

/**
 * Страница договоров партнёра.
 * @returns {JSX.Element}
 */
export function PartnerContractsPage() {
   return (
      <PartnerContractsProvider>
         <PartnerContractDetailsRouteSync />

         <PartnerContractsList />
      </PartnerContractsProvider>
   );
}
