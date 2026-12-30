import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { useTranslation } from 'react-i18next';
// react-i18next: useTranslation — перевод подписей интерфейса
import { Alert, Box, Button, Stack, Typography } from '@mui/material';
// MUI: Alert, Box, Button, Stack, Typography — готовые элементы вёрстки
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
// Иконка DeleteOutlined из набора MUI

import { ParticipantCard } from './ParticipantCard';
// ParticipantCard — дочерний компонент
import { CounterpartyPicker } from './CounterpartyPicker';
// CounterpartyPicker — дочерний компонент
import {
   getCounterpartyBin,
   getCounterpartyId,
   getCounterpartyName,
} from '../../model/partner-contract-draft.helpers';
// getCounterpartyBin, getCounterpartyId, getCounterpartyName — из
//    partner-contract-draft.helpers
import { PARTNER_CONTRACT_MAX_COUNTERPARTIES } from '../../model/partner-contracts.helpers';
// PARTNER_CONTRACT_MAX_COUNTERPARTIES — из partner-contracts.helpers

/**
 * Колонка участников.
 *
 * @param {object} props
 * @param {Array} props.counterparties
 * @param {boolean} [props.disabled]
 * @param {Function} props.onSelect
 * @param {Function} props.onRemove
 * @returns {JSX.Element}
 */
export function CreateParticipantsColumn({
   counterparties,
   disabled,
   onSelect,
   onRemove,
}) {
   const { t } = useTranslation();

   const selectedIds = counterparties.map(getCounterpartyId);

   return (
      <Stack spacing={2}>
         <Stack spacing={0.25}>
            <Typography sx={{ fontSize: 15, fontWeight: 600 }}>
               {t('common.fields.participants')}
            </Typography>

            <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
               {t('partnerContracts.create.participantsHint')}
            </Typography>
         </Stack>

         {counterparties.length === 0 && (
            <Alert severity="info">
               {t('partnerContracts.counterparties.required')}
            </Alert>
         )}

         {counterparties.map((counterparty) => (
            <ParticipantCard
               key={getCounterpartyId(counterparty)}
               participant={{
                  company_name: getCounterpartyName(counterparty),
                  company_bin: getCounterpartyBin(counterparty),
                  role: 'forwarder',
                  owner: false,
                  is_me: false,
                  status: null,
               }}
               actions={
                  <Box sx={{ pt: 0.5 }}>
                     <Button
                        fullWidth
                        size="small"
                        color="error"
                        variant="outlined"
                        startIcon={<DeleteOutlinedIcon />}
                        disabled={disabled}
                        onClick={() => onRemove(getCounterpartyId(counterparty))}
                     >
                        {t('common.actions.remove')}
                     </Button>
                  </Box>
               }
            />
         ))}

         {counterparties.length < PARTNER_CONTRACT_MAX_COUNTERPARTIES && (
            <CounterpartyPicker
               selectedIds={selectedIds}
               disabled={disabled}
               onSelect={onSelect}
            />
         )}
      </Stack>
   );
}

CreateParticipantsColumn.propTypes = {
   counterparties: PropTypes.array.isRequired,
   disabled: PropTypes.bool,
   onSelect: PropTypes.func.isRequired,
   onRemove: PropTypes.func.isRequired,
};
