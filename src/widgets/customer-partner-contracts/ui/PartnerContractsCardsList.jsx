import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { useTranslation } from 'react-i18next';
// react-i18next: useTranslation — перевод подписей интерфейса
import { Box, Stack, Typography } from '@mui/material';
// MUI: Box, Stack, Typography — готовые элементы вёрстки

import { PartnerContractCard } from './PartnerContractCard';
// PartnerContractCard — дочерний компонент
import { getPartnerContractId } from '../model/partner-contracts.helpers';
// getPartnerContractId — из partner-contracts.helpers

/**
 * Список карточек договоров партнёра.
 *
 * @param {object} props
 * @param {Array} props.contracts
 * @param {Function} props.onOpenDetails
 * @returns {JSX.Element}
 */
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
