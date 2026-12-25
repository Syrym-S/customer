import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { Paper, Stack, Typography } from '@mui/material';
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';

import {
   GEO_TRACKING_NOTICES,
   getGeoTrackingNoticeColor,
   getGeoTrackingNoticeLabelKey,
} from '../../customer-leads/model/geo-tracking.helpers';

export function GeoTrackingNotice({ notice }) {
   const { t } = useTranslation();

   const labelKey = getGeoTrackingNoticeLabelKey(notice);

   if (!labelKey) {
      return null;
   }

   const noticeColor = getGeoTrackingNoticeColor(notice);

   return (
      <Paper
         elevation={3}
         sx={{
            position: 'absolute',
            right: 10,
            bottom: 28,
            zIndex: 600,
            maxWidth: 'calc(100% - 20px)',
            px: 1,
            py: 0.5,
            borderRadius: 1.5,
            pointerEvents: 'auto',
         }}
      >
         <Stack direction='row' spacing={0.75} sx={{ alignItems: 'center' }}>
            <Typography
               color={`${noticeColor}.main`}
               sx={{
                  fontSize: 12,
                  fontWeight: 500,
                  lineHeight: 1.3,
               }}
            >
               {t(labelKey)}
            </Typography>

            <ErrorOutlineRoundedIcon
               color={noticeColor}
               sx={{ fontSize: 18, flexShrink: 0 }}
            />
         </Stack>
      </Paper>
   );
}

GeoTrackingNotice.propTypes = {
   notice: PropTypes.oneOf(GEO_TRACKING_NOTICES),
};
