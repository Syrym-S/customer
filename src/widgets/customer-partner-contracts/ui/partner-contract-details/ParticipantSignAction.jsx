import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { Box, Button, Typography } from '@mui/material';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import DrawOutlinedIcon from '@mui/icons-material/DrawOutlined';

import {
   formatDateTime,
   isParticipantSigned,
} from '../../model/partner-contracts.helpers';

export function ParticipantSignAction({ participant, signUrl }) {
   const { t } = useTranslation();

   if (isParticipantSigned(participant)) {
      return (
         <Box
            sx={(theme) => ({
               display: 'flex',
               alignItems: 'center',
               gap: 1,
               mt: 0.5,
               px: 1.5,
               py: 1,
               borderRadius: `${theme.radius.md}px`,
               border: '1px solid',
               borderColor: 'success.light',
               backgroundColor: 'rgba(46, 125, 50, 0.06)',
               color: 'success.dark',
            })}
         >
            <CheckCircleOutlinedIcon sx={{ fontSize: 18 }} />

            <Typography sx={{ fontSize: 13, fontWeight: 600 }}>
               {participant.action_at
                  ? t('partnerContracts.sign.signedAt', {
                       date: formatDateTime(participant.action_at),
                    })
                  : t('partnerContracts.sign.signed')}
            </Typography>
         </Box>
      );
   }

   if (!signUrl) {
      return (
         <Typography sx={{ fontSize: 12.5, color: 'text.secondary', mt: 0.5 }}>
            {t('partnerContracts.sign.unavailable')}
         </Typography>
      );
   }

   return (
      <Box sx={{ pt: 0.5 }}>
         <Button
            fullWidth
            component="a"
            href={signUrl}
            target="_blank"
            rel="noopener noreferrer"
            variant="contained"
            size="small"
            startIcon={<DrawOutlinedIcon />}
         >
            {t('partnerContracts.sign.action')}
         </Button>
      </Box>
   );
}

ParticipantSignAction.propTypes = {
   participant: PropTypes.object,
   signUrl: PropTypes.string,
};
