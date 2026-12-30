import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { useTranslation } from 'react-i18next';
// react-i18next: useTranslation — перевод подписей интерфейса
import { Paper, Stack, Typography } from '@mui/material';
// MUI: Paper, Stack, Typography — готовые элементы вёрстки
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';
// Иконка ErrorOutlineRounded из набора MUI

import {
   GEO_TRACKING_NOTICES,
   getGeoTrackingNoticeColor,
   getGeoTrackingNoticeLabelKey,
} from '../../customer-leads/model/geo-tracking.helpers';
// GEO_TRACKING_NOTICES, getGeoTrackingNoticeColor, getGeoTrackingNoticeLabelKey — из
//    geo-tracking.helpers

/**
 * Компонент трекинга геотрекинга.
 *
 * @param {object} props
 * @param {object} [props.notice]
 * @returns {JSX.Element}
 */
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
