import { useState } from 'react';
// React: useState — локальное состояние, эффекты и мемоизация компонента
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { useTranslation } from 'react-i18next';
// react-i18next: useTranslation — перевод подписей интерфейса
import { Alert, Button, Skeleton, Stack, Typography } from '@mui/material';
// MUI: Alert, Button, Skeleton, Stack, Typography — готовые элементы вёрстки
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
// Иконка LogoutOutlined из набора MUI

import { ParticipantCard } from './ParticipantCard';
// ParticipantCard — дочерний компонент
import { ParticipantResponseActions } from './ParticipantResponseActions';
// ParticipantResponseActions — дочерний компонент
import { ParticipantSignAction } from './ParticipantSignAction';
// ParticipantSignAction — дочерний компонент
import { ConfirmActionDialog } from './ConfirmActionDialog';
// ConfirmActionDialog — дочерний компонент
import {
   PARTNER_CONTRACT_ACTION,
   PARTNER_CONTRACT_STATUS,
   canLeavePartnerContract,
   canRespondToPartnerContract,
   canSignPartnerContract,
   getCurrentParticipant,
   getOtherParticipants,
   getParticipantId,
   getPartnerContractSignUrl,
   getPartnerContractStatusKey,
   isPartnerContractSignable,
   isParticipantOwner,
} from '../../model/partner-contracts.helpers';
// PARTNER_CONTRACT_ACTION, PARTNER_CONTRACT_STATUS, canLeavePartnerContract,
//    canRespondToPartnerContract, canSignPartnerContract, getCurrentParticipant,
//    getOtherParticipants, getParticipantId, getPartnerContractSignUrl,
//    getPartnerContractStatusKey, isPartnerContractSignable, isParticipantOwner — из
//    partner-contracts.helpers

/**
 * Компонент подписи группы.
 *
 * @param {object} props
 * @param {string} props.title
 * @param {string} [props.caption]
 * @returns {JSX.Element}
 */
function GroupLabel({ title, caption }) {
   return (
      <Stack spacing={0.25}>
         <Typography sx={{ fontSize: 15, fontWeight: 600 }}>{title}</Typography>

         {caption && (
            <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
               {caption}
            </Typography>
         )}
      </Stack>
   );
}

GroupLabel.propTypes = {
   title: PropTypes.string.isRequired,
   caption: PropTypes.string,
};

/**
 * Колонка участников.
 *
 * @param {object} props
 * @param {object} [props.contract]
 * @param {boolean} [props.loading]
 * @param {string} [props.pendingAction]
 * @param {string} [props.actionError]
 * @param {Function} props.onRespond
 * @param {Function} props.onLeave
 * @returns {JSX.Element}
 */
export function ParticipantsColumn({
   contract,
   loading,
   pendingAction,
   actionError,
   onRespond,
   onLeave,
}) {
   const { t } = useTranslation();

   const [isLeaveOpen, setIsLeaveOpen] = useState(false);

   const currentParticipant = getCurrentParticipant(contract);
   const otherParticipants = getOtherParticipants(contract);
   const statusKey = getPartnerContractStatusKey(contract);

   const isSignable = isPartnerContractSignable(contract);
   const signUrl = getPartnerContractSignUrl(contract);

   const canRespond = canRespondToPartnerContract(contract);
   const canSign = canSignPartnerContract(contract);
   const canLeave = canLeavePartnerContract(contract);
   const isBusy = Boolean(pendingAction);

   const isOwnerWaiting =
      !isSignable &&
      Boolean(currentParticipant) &&
      isParticipantOwner(currentParticipant) &&
      statusKey === PARTNER_CONTRACT_STATUS.PENDING;

   function handleCloseLeave() {
      if (document.activeElement instanceof HTMLElement) {
         document.activeElement.blur();
      }

      setIsLeaveOpen(false);
   }

   async function handleConfirmLeave() {
      const succeeded = await onLeave();

      if (succeeded) {
         setIsLeaveOpen(false);
      }
   }

   return (
      <Stack spacing={3}>
         {actionError && <Alert severity="error">{actionError}</Alert>}

         {isOwnerWaiting && (
            <Alert severity="info">{t('partnerContracts.participants.ownerNote')}</Alert>
         )}

         {isSignable && <Alert severity="info">{t('partnerContracts.sign.note')}</Alert>}

         {loading && !currentParticipant && otherParticipants.length === 0 && (
            <Stack spacing={2}>
               {Array.from({ length: 2 }, (_, index) => (
                  <Skeleton
                     key={index}
                     variant="rounded"
                     height={160}
                     sx={(theme) => ({ borderRadius: `${theme.radius.lg}px` })}
                  />
               ))}
            </Stack>
         )}

         {currentParticipant && (
            <Stack spacing={1.5}>
               <GroupLabel title={t('partnerContracts.participants.you')} />

               <ParticipantCard
                  participant={currentParticipant}
                  signable={isSignable}
                  actions={
                     canSign ? (
                        <ParticipantSignAction
                           participant={currentParticipant}
                           signUrl={signUrl}
                        />
                     ) : canRespond ? (
                        <ParticipantResponseActions
                           pendingAction={pendingAction}
                           onRespond={onRespond}
                        />
                     ) : null
                  }
               />
            </Stack>
         )}

         {otherParticipants.length > 0 && (
            <Stack spacing={1.5}>
               <GroupLabel
                  title={t('common.fields.participants')}
                  caption={t('partnerContracts.participants.subtitle', {
                     count: otherParticipants.length,
                  })}
               />

               {otherParticipants.map((participant, index) => (
                  <ParticipantCard
                     key={getParticipantId(participant, index)}
                     participant={participant}
                     signable={isSignable}
                  />
               ))}
            </Stack>
         )}

         {canLeave && (
            <Button
               size="small"
               color="error"
               variant="text"
               startIcon={<LogoutOutlinedIcon />}
               disabled={isBusy}
               onClick={(event) => {
                  event.currentTarget.blur();
                  setIsLeaveOpen(true);
               }}
               sx={{ alignSelf: 'flex-start' }}
            >
               {pendingAction === PARTNER_CONTRACT_ACTION.LEAVE
                  ? t('partnerContracts.leave.leaving')
                  : t('partnerContracts.leave.action')}
            </Button>
         )}

         <ConfirmActionDialog
            open={isLeaveOpen}
            busy={isBusy}
            title={t('partnerContracts.leave.title')}
            question={t('partnerContracts.leave.question')}
            confirmColor="error"
            onClose={handleCloseLeave}
            onConfirm={handleConfirmLeave}
         />
      </Stack>
   );
}

ParticipantsColumn.propTypes = {
   contract: PropTypes.object,
   loading: PropTypes.bool,
   pendingAction: PropTypes.string,
   actionError: PropTypes.string,
   onRespond: PropTypes.func.isRequired,
   onLeave: PropTypes.func.isRequired,
};
