import { PartnerContractsProvider } from '../../widgets/customer-partner-contracts/model/PartnerContractsProvider';
import { PartnerContractDetailsRouteSync } from '../../widgets/customer-partner-contracts/ui/PartnerContractDetailsRouteSync';
import { PartnerContractsList } from '../../widgets/customer-partner-contracts/ui/PartnerContractsList';

export function PartnerContractsPage() {
   return (
      <PartnerContractsProvider>
         <PartnerContractDetailsRouteSync />

         <PartnerContractsList />
      </PartnerContractsProvider>
   );
}
