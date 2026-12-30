import { useState } from 'react';
// React: useState — локальное состояние, эффекты и мемоизация компонента
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { useTranslation } from 'react-i18next';
// react-i18next: useTranslation — перевод подписей интерфейса
import { Button, Stack } from '@mui/material';
// MUI: Button, Stack — готовые элементы вёрстки
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
// Иконка CheckCircleOutlined из набора MUI
import HighlightOffIcon from '@mui/icons-material/HighlightOff';
// Иконка HighlightOff из набора MUI

import { ConfirmActionDialog } from './ConfirmActionDialog';
// ConfirmActionDialog — дочерний компонент
import {
   PARTICIPANT_STATUS,
   PARTNER_CONTRACT_ACTION,
} from '../../model/partner-contracts.helpers';
// PARTICIPANT_STATUS, PARTNER_CONTRACT_ACTION — из partner-contracts.helpers

/**
 * Блок действий участника.
 *
 * @param {object} props
 * @param {string} [props.pendingAction]
 * @param {Function} props.onRespond
 * @returns {JSX.Element}
 */
export function ParticipantResponseActions({ pendingAction, onRespond }) {
   const { t } = useTranslation();

   const [decision, setDecision] = useState(null);

   const isDenying = pendingAction === PARTNER_CONTRACT_ACTION.DENY;
   const isAccepting = pendingAction === PARTNER_CONTRACT_ACTION.ACCEPT;
   const isBusy = Boolean(pendingAction);

   function handleOpen(nextDecision, event) {
      event?.currentTarget?.blur?.();
      setDecision(nextDecision);
   }

   function handleClose() {
      if (document.activeElement instanceof HTMLElement) {
         document.activeElement.blur();
      }

      setDecision(null);
   }

   async function handleConfirm() {
      const succeeded = await onRespond(decision);

      if (succeeded) {
         setDecision(null);
      }
   }

   const isRejectDecision = decision === PARTICIPANT_STATUS.DENIED;

   return (
      <>
         <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ pt: 0.5 }}>
            <Button
               fullWidth
               variant="contained"
               color="success"
               size="small"
               startIcon={<CheckCircleOutlinedIcon />}
               disabled={isBusy}
               onClick={(event) => handleOpen(PARTICIPANT_STATUS.ACCEPTED, event)}
            >
               {isAccepting
                  ? t('partnerContracts.respond.confirming')
                  : t('partnerContracts.respond.confirm')}
            </Button>

            <Button
               fullWidth
               variant="outlined"
               color="error"
               size="small"
               startIcon={<HighlightOffIcon />}
               disabled={isBusy}
               onClick={(event) => handleOpen(PARTICIPANT_STATUS.DENIED, event)}
            >
               {isDenying
                  ? t('partnerContracts.respond.rejecting')
                  : t('partnerContracts.respond.reject')}
            </Button>
         </Stack>

         <ConfirmActionDialog
            open={Boolean(decision)}
            busy={isBusy}
            title={
               isRejectDecision
                  ? t('partnerContracts.respond.rejectTitle')
                  : t('partnerContracts.respond.confirmTitle')
            }
            question={
               isRejectDecision
                  ? t('partnerContracts.respond.rejectQuestion')
                  : t('partnerContracts.respond.confirmQuestion')
            }
            confirmColor={isRejectDecision ? 'error' : 'success'}
            onClose={handleClose}
            onConfirm={handleConfirm}
         />
      </>
   );
}

ParticipantResponseActions.propTypes = {
   pendingAction: PropTypes.string,
   onRespond: PropTypes.func.isRequired,
};
