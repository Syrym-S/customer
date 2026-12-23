import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { Box, Chip, Divider, Stack, Typography } from '@mui/material';

import { StatusDot } from '../../../../shared/ui/StatusDot';
import { CopyableContact } from '../../../../shared/ui/CopyableContact';
import { formatPhoneInput } from '../../../../shared/helpers/phone-format.helpers';
import { paletteKeyToColorPath } from '../../../../shared/helpers/status-color.helpers';
import {
   formatDateTime,
   getParticipantAddress,
   getParticipantBin,
   getParticipantFio,
   getParticipantName,
   getParticipantPhone,
   getParticipantRoleLabel,
   getParticipantStatusColor,
   getParticipantStatusLabel,
   isParticipantMe,
   isParticipantOwner,
} from '../../model/partner-contracts.helpers';

function RequisiteRow({ label, value }) {
   return (
      <Box
         sx={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: 1.5,
         }}
      >
         <Typography sx={{ fontSize: 12.5, color: 'text.secondary' }}>
            {label}
         </Typography>

         <Typography
            component="div"
            sx={{
               fontSize: 12.5,
               fontWeight: 500,
               textAlign: 'end',
               overflowWrap: 'anywhere',
            }}
         >
            {value}
         </Typography>
      </Box>
   );
}

RequisiteRow.propTypes = {
   label: PropTypes.string.isRequired,
   value: PropTypes.node.isRequired,
};

export function ParticipantCard({ participant, actions, signable }) {
   const { t } = useTranslation();

   const isMe = isParticipantMe(participant);
   const isOwner = isParticipantOwner(participant);

   const bin = getParticipantBin(participant);
   const fio = getParticipantFio(participant);
   const phone = getParticipantPhone(participant);
   const address = getParticipantAddress(participant);

   const hasRequisites = Boolean(
      bin || fio || phone || participant.email || address || participant.action_at,
   );

   return (
      <Box
         sx={(theme) => ({
            border: '1px solid',
            borderColor: isMe ? 'primary.light' : 'divider',
            borderRadius: `${theme.radius.lg}px`,
            backgroundColor: isMe ? 'rgba(24, 87, 196, 0.04)' : 'background.paper',
            p: 2,
         })}
      >
         <Stack spacing={1.5}>
            <Box
               sx={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: 1,
                  flexWrap: 'wrap',
               }}
            >
               <Box sx={{ minWidth: 0 }}>
                  <Typography
                     sx={{
                        fontSize: 14.5,
                        fontWeight: 600,
                        lineHeight: 1.3,
                        overflowWrap: 'anywhere',
                     }}
                  >
                     {getParticipantName(participant)}
                  </Typography>

                  <Typography sx={{ fontSize: 12, color: 'text.secondary', mt: 0.25 }}>
                     {getParticipantRoleLabel(participant)}
                  </Typography>
               </Box>

               {isOwner && (
                  <Chip
                     label={t('partnerContracts.participants.owner')}
                     size="small"
                     variant="outlined"
                     sx={{ flexShrink: 0, fontWeight: 600 }}
                  />
               )}
            </Box>

            <StatusDot
               label={getParticipantStatusLabel(participant, { signable })}
               color={paletteKeyToColorPath(getParticipantStatusColor(participant))}
            />

            {hasRequisites && (
               <>
                  <Divider />

                  <Stack spacing={0.75}>
                     {bin && (
                        <RequisiteRow
                           label={t('common.fields.bin')}
                           value={bin}
                        />
                     )}

                     {fio && (
                        <RequisiteRow
                           label={t('common.fields.fullName')}
                           value={fio}
                        />
                     )}

                     {phone && (
                        <RequisiteRow
                           label={t('common.fields.phone')}
                           value={
                              <CopyableContact
                                 type="phone"
                                 value={
                                    formatPhoneInput(phone).display || phone
                                 }
                              />
                           }
                        />
                     )}

                     {participant.email && (
                        <RequisiteRow
                           label={t('common.fields.email')}
                           value={
                              <CopyableContact type="email" value={participant.email} />
                           }
                        />
                     )}

                     {address && (
                        <RequisiteRow
                           label={t('common.fields.companyAddress')}
                           value={address}
                        />
                     )}

                     {participant.action_at && (
                        <RequisiteRow
                           label={
                              signable
                                 ? t('partnerContracts.sign.actionAt')
                                 : t('partnerContracts.participants.actionAt')
                           }
                           value={formatDateTime(participant.action_at)}
                        />
                     )}
                  </Stack>
               </>
            )}

            {actions}
         </Stack>
      </Box>
   );
}

ParticipantCard.propTypes = {
   participant: PropTypes.object.isRequired,
   actions: PropTypes.node,
   signable: PropTypes.bool,
};
