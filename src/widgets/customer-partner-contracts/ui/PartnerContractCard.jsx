import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { Box, Stack, Typography } from '@mui/material';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';

import { StatusDot } from '../../../shared/ui/StatusDot';
import { paletteKeyToColorPath } from '../../../shared/helpers/status-color.helpers';
import {
   formatDateTime,
   getOrderedParticipants,
   getParticipantId,
   getParticipantName,
   getParticipantRoleLabel,
   getParticipantStatusColor,
   getParticipantStatusLabel,
   getPartnerContractName,
   getPartnerContractStatusColor,
   getPartnerContractStatusLabel,
   isParticipantMe,
   isParticipantOwner,
   isPartnerContractActive,
} from '../model/partner-contracts.helpers';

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
                        {getPartnerContractName(contract)}
                     </Typography>

                     <Typography
                        sx={{
                           mt: 0.5,
                           fontSize: 13,
                           color: 'text.secondary',
                        }}
                     >
                        {t('partnerContracts.card.uploadedAt', {
                           date: formatDateTime(contract.created_at),
                        })}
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
                           alignItems: 'center',
                           justifyContent: 'space-between',
                           gap: 1.5,
                           flexWrap: 'wrap',
                        }}
                     >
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
