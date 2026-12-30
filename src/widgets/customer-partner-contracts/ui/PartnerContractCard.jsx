import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { useTranslation } from 'react-i18next';
// react-i18next: useTranslation — перевод подписей интерфейса
import { Box, Stack, Tooltip, Typography } from '@mui/material';
// MUI: Box, Stack, Tooltip, Typography — готовые элементы вёрстки
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
// Иконка DescriptionOutlined из набора MUI
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
// Иконка PersonOutlineRounded из набора MUI
import CallOutlinedIcon from '@mui/icons-material/CallOutlined';
// Иконка CallOutlined из набора MUI
import MailOutlineRoundedIcon from '@mui/icons-material/MailOutlineRounded';
// Иконка MailOutlineRounded из набора MUI

import { StatusDot } from '../../../shared/ui/StatusDot';
// StatusDot — дочерний компонент
import { CopyableContact } from '../../../shared/ui/CopyableContact';
// CopyableContact — дочерний компонент
import { formatPhoneInput } from '../../../shared/helpers/phone-format.helpers';
// formatPhoneInput — из phone-format.helpers
import { paletteKeyToColorPath } from '../../../shared/helpers/status-color.helpers';
// paletteKeyToColorPath — из status-color.helpers
import {
   formatDateTime,
   getOrderedParticipants,
   getParticipantFio,
   getParticipantId,
   getParticipantName,
   getParticipantPhone,
   getParticipantRoleLabel,
   getParticipantStatusColor,
   getParticipantStatusLabel,
   getPartnerContractFullName,
   getPartnerContractName,
   getPartnerContractStatusColor,
   getPartnerContractStatusLabel,
   isParticipantMe,
   isParticipantOwner,
   isPartnerContractActive,
} from '../model/partner-contracts.helpers';
// formatDateTime, getOrderedParticipants, getParticipantFio, getParticipantId,
//    getParticipantName, getParticipantPhone, getParticipantRoleLabel,
//    getParticipantStatusColor, getParticipantStatusLabel, getPartnerContractFullName,
//    getPartnerContractName, getPartnerContractStatusColor, getPartnerContractStatusLabel,
//    isParticipantMe, isParticipantOwner, isPartnerContractActive — из
//    partner-contracts.helpers

/**
 * Компонент участника.
 *
 * @param {object} props
 * @param {object} props.participant
 * @returns {JSX.Element}
 */
function ParticipantContacts({ participant }) {
   const { t } = useTranslation();

   const fio = getParticipantFio(participant);
   const phone = getParticipantPhone(participant);

   const rows = [
      {
         key: 'fio',
         label: t('common.fields.fullName'),
         icon: <PersonOutlineRoundedIcon sx={{ fontSize: 15 }} />,
         value: fio,
      },
      {
         key: 'phone',
         label: t('common.fields.phone'),
         icon: <CallOutlinedIcon sx={{ fontSize: 15 }} />,
         value: phone && (
            <CopyableContact
               type="phone"
               value={formatPhoneInput(phone).display || phone}
            />
         ),
      },
      {
         key: 'email',
         label: t('common.fields.email'),
         icon: <MailOutlineRoundedIcon sx={{ fontSize: 15 }} />,
         value: participant.email && (
            <CopyableContact type="email" value={participant.email} />
         ),
      },
   ].filter((row) => Boolean(row.value));

   if (!rows.length) {
      return null;
   }

   return (
      <Stack spacing={0.25} sx={{ mt: 0.5 }}>
         {rows.map((row) => (
            <Box
               key={row.key}
               sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.75,
                  flexWrap: 'wrap',
               }}
            >
               <Tooltip title={row.label} placement="top" arrow>
                  <Box
                     component="span"
                     aria-label={row.label}
                     sx={{
                        display: 'inline-flex',
                        flexShrink: 0,
                        color: 'text.secondary',
                     }}
                  >
                     {row.icon}
                  </Box>
               </Tooltip>

               <Typography
                  component="span"
                  sx={{
                     fontSize: 12,
                     fontWeight: 500,
                     minWidth: 0,
                     overflowWrap: 'anywhere',
                  }}
               >
                  {row.value}
               </Typography>
            </Box>
         ))}
      </Stack>
   );
}

ParticipantContacts.propTypes = {
   participant: PropTypes.object.isRequired,
};

/**
 * Карточка договора партнёра.
 *
 * @param {object} props
 * @param {object} props.contract
 * @param {Function} props.onOpenDetails
 * @returns {JSX.Element}
 */
export function PartnerContractCard({ contract, onOpenDetails }) {
   const { t } = useTranslation();

   const participants = getOrderedParticipants(contract);
   const isActive = isPartnerContractActive(contract);

   return (
      <Box
         onClick={() => onOpenDetails(contract)}
         role="button"
         tabIndex={0}
         onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
               event.preventDefault();
               onOpenDetails(contract);
            }
         }}
         sx={(theme) => ({
            p: {
               xs: 2,
               sm: 3,
            },
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: `${theme.radius.lg}px`,
            backgroundColor: 'background.paper',
            boxShadow: theme.customShadows.resting,
            transition: '0.2s ease',
            cursor: 'pointer',
            opacity: isActive ? 1 : 0.75,
            '&:hover': {
               borderColor: 'primary.light',
               boxShadow: theme.customShadows.hover,
            },
         })}
      >
         <Stack spacing={2}>
            <Box
               sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: 2,
                  flexWrap: 'wrap',
               }}
            >
               <Box sx={{ display: 'flex', gap: 1.5, minWidth: 0 }}>
                  <Box
                     sx={(theme) => ({
                        width: 40,
                        height: 40,
                        flexShrink: 0,
                        borderRadius: `${theme.radius.md}px`,
                        backgroundColor: 'rgba(24, 87, 196, 0.08)',
                        color: 'primary.main',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                     })}
                  >
                     <DescriptionOutlinedIcon fontSize="small" />
                  </Box>

                  <Box sx={{ minWidth: 0 }}>
                     <Typography
                        sx={{
                           lineHeight: 1.3,
                           fontSize: {
                              xs: '16px',
                              sm: '18px',
                           },
                           fontWeight: 600,
                           overflowWrap: 'anywhere',
                        }}
                     >
                        {getPartnerContractFullName(contract)}
                     </Typography>

                     <Typography
                        sx={{
                           mt: 0.5,
                           fontSize: 13,
                           color: 'text.secondary',
                           overflowWrap: 'anywhere',
                        }}
                     >
                        {`${getPartnerContractName(contract)} · ${t(
                           'partnerContracts.card.uploadedAt',
                           { date: formatDateTime(contract.created_at) },
                        )}`}
                     </Typography>
                  </Box>
               </Box>

               <StatusDot
                  label={getPartnerContractStatusLabel(contract)}
                  color={paletteKeyToColorPath(getPartnerContractStatusColor(contract))}
                  sx={{ flexShrink: 0 }}
               />
            </Box>

            <Box>
               <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  {t('partnerContracts.card.participants', {
                     count: participants.length,
                  })}
               </Typography>

               <Stack spacing={0.75}>
                  {participants.map((participant, index) => (
                     <Box
                        key={getParticipantId(participant, index)}
                        sx={{
                           display: 'flex',
                           alignItems: 'flex-start',
                           justifyContent: 'space-between',
                           gap: 1.5,
                           flexWrap: 'wrap',
                        }}
                     >
                        <Box sx={{ minWidth: 0 }}>
                           <Typography
                              sx={{
                                 fontSize: 13,
                                 fontWeight: 500,
                                 minWidth: 0,
                              }}
                           >
                              {getParticipantName(participant)}

                              <Typography
                                 component="span"
                                 sx={{
                                    fontSize: 12,
                                    color: 'text.secondary',
                                    ml: 0.75,
                                 }}
                              >
                                 {[
                                    getParticipantRoleLabel(participant),
                                    isParticipantMe(participant)
                                       ? t('partnerContracts.participants.you')
                                       : '',
                                    isParticipantOwner(participant)
                                       ? t('partnerContracts.participants.owner')
                                       : '',
                                 ]
                                    .filter(Boolean)
                                    .join(' · ')}
                              </Typography>
                           </Typography>

                           {!isParticipantMe(participant) && (
                              <ParticipantContacts participant={participant} />
                           )}
                        </Box>

                        <StatusDot
                           label={getParticipantStatusLabel(participant)}
                           color={paletteKeyToColorPath(
                              getParticipantStatusColor(participant),
                           )}
                        />
                     </Box>
                  ))}
               </Stack>
            </Box>

            {!isActive && (
               <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
                  {t('partnerContracts.card.closed')}
               </Typography>
            )}
         </Stack>
      </Box>
   );
}

PartnerContractCard.propTypes = {
   contract: PropTypes.object.isRequired,
   onOpenDetails: PropTypes.func.isRequired,
};
