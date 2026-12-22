import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { Box, Stack, Typography } from '@mui/material';

import { PartnerContractCard } from './PartnerContractCard';
import { getPartnerContractId } from '../model/partner-contracts.helpers';

export function PartnerContractsCardsList({ contracts, onOpenDetails }) {
   const { t } = useTranslation();

   if (contracts.length === 0) {
      return (
         <Box
            sx={{
               py: 5,
               px: 2,
               textAlign: 'center',
            }}
         >
            <Typography color="text.secondary">
               {t('partnerContracts.empty')}
            </Typography>
         </Box>
      );
   }

   return (
      <Stack
         spacing={2}
         sx={{
            maxWidth: 880,
            mx: 'auto',
         }}
      >
         {contracts.map((contract, index) => (
            <PartnerContractCard
               key={getPartnerContractId(contract, index)}
               contract={contract}
               onOpenDetails={onOpenDetails}
            />
         ))}
      </Stack>
   );
}

PartnerContractsCardsList.propTypes = {
   contracts: PropTypes.array.isRequired,
   onOpenDetails: PropTypes.func.isRequired,
};
