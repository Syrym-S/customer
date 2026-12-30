import { Box, Stack, Typography } from '@mui/material';
// MUI: Box, Stack, Typography — готовые элементы вёрстки
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { tenderPropType } from '../../model/tenders.prop-types';
// tenderPropType — из tenders.prop-types

import {
   getTimeLeft,
   getTenderStatusLabel,
   tenderStatusStyles,
} from '../../model/tender.helpers';
// getTimeLeft, getTenderStatusLabel, tenderStatusStyles — из tender.helpers
import { StatusDot } from '../../../../shared/ui/StatusDot';
// StatusDot — дочерний компонент

/**
 * Шапка подробностей тендера.
 *
 * @param {string|number} id
 * @returns {*}
 */
function getCompactId(id) {
   const normalizedId = String(id || '—');

   if (normalizedId.length <= 14) {
      return normalizedId;
   }

   return `${normalizedId.slice(0, 8)}…${normalizedId.slice(-4)}`;
}

/**
 * Шапка подробностей тендера.
 *
 * @param {object} props
 * @param {object} props.tender
 * @returns {JSX.Element}
 */
export function TenderDetailsHeader({ tender }) {
   const { t } = useTranslation();

   const shouldShowTimeLeft =
      tender.status !== 'closed' && tender.status !== 'cancelled';

   const tenderId = tender.id || '—';
   const compactTenderId = getCompactId(tenderId);
   const tenderName = String(tender.name || '').trim();
   const leadNum = tender.lead?.num ?? null;
   const orderNumLabel = leadNum
      ? `${t("common.fields.orderNum")} ${leadNum}`
      : '';

   return (
      <Box
         sx={{
            pl: {
               xs: 2,
               sm: 3,
            },
            pr: {
               xs: 6,
               sm: 7,
            },
            py: 2,
            borderBottom: '1px solid',
            borderColor: 'divider',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 2,
            flexWrap: 'wrap',
            minWidth: 0,
         }}
      >
         <Box sx={{ minWidth: 0 }}>
            <Typography variant='body2' color='text.secondary'>
               {t("tenders.titleSingular")}
            </Typography>

            <Typography
               variant='h6'
               fontWeight={600}
               title={tenderName || `#${tenderId}`}
               sx={{
                  maxWidth: {
                     xs: 220,
                     sm: 360,
                     md: 'none',
                  },
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  fontSize: {
                     xs: 17,
                     sm: 20,
                  },
               }}
            >
               {tenderName || `#${compactTenderId}`}
            </Typography>

            <Stack
               direction='row'
               spacing={0.75}
               useFlexGap
               sx={{ flexWrap: 'wrap', alignItems: 'center', rowGap: 0.25 }}
            >
               {tenderName && (
                  <Typography
                     variant='body2'
                     color='text.secondary'
                     title={`#${tenderId}`}
                  >
                     #{compactTenderId}
                  </Typography>
               )}

               {tenderName && orderNumLabel && (
                  <Typography variant='body2' color='text.secondary'>
                     ·
                  </Typography>
               )}

               {orderNumLabel && (
                  <Typography variant='body2' color='text.secondary'>
                     {orderNumLabel}
                  </Typography>
               )}
            </Stack>

            <StatusDot
               label={getTenderStatusLabel(tender.status) || tender.status}
               color={
                  (tenderStatusStyles[tender.status] ||
                     tenderStatusStyles.new).color
               }
               sx={{ mt: 1 }}
            />
         </Box>

         {shouldShowTimeLeft && (
            <Stack
               direction='row'
               spacing={1}
               useFlexGap
               sx={{
                  flexWrap: 'wrap',
                  justifyContent: {
                     xs: 'flex-start',
                     sm: 'flex-end',
                  },
               }}
            >
               <TimeLeftBadge
                  value={getTimeLeft(tender.endDateTime, tender.status)}
               />
            </Stack>
         )}
      </Box>
   );
}

/**
 * Бейдж остатка времени.
 *
 * @param {object} props
 * @param {React.ReactNode} [props.value]
 * @returns {JSX.Element}
 */
function TimeLeftBadge({ value }) {
   const { t } = useTranslation();

   return (
      <Box
         sx={{
            px: 1.25,
            py: 0.45,
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 999,
            backgroundColor: 'grey.50',
            display: 'flex',
            alignItems: 'center',
            gap: 0.75,
         }}
      >
         <Typography
            sx={{
               fontSize: 11,
               lineHeight: 1.2,
               color: 'text.secondary',
            }}
         >
            {t("common.fields.timeLeft")}
         </Typography>

         <Typography
            sx={{
               fontSize: 12,
               lineHeight: 1.2,
               fontWeight: 600,
               color: 'text.primary',
            }}
         >
            {value || t("common.empty.notSpecifiedN")}
         </Typography>
      </Box>
   );
}

TenderDetailsHeader.propTypes = {
   tender: tenderPropType.isRequired,
};

TimeLeftBadge.propTypes = {
   value: PropTypes.node,
};
