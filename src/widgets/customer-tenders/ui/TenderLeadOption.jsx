import { alpha, Box, Tooltip, Typography, useTheme } from '@mui/material';
// MUI: alpha, Box, Tooltip, Typography, useTheme — готовые элементы вёрстки
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов

import { LeadStatusChip } from '../../dashboard/ui/DashboardLeadItem';
// LeadStatusChip — из DashboardLeadItem
import { getRouteStatusStyle } from '../../customer-map/model/route-status-style';
// getRouteStatusStyle — из route-status-style
import {
   getLeadOptionCargoLabel,
   getLeadOptionDateLabel,
   getLeadOptionNumberLabel,
   getLeadOptionPriceLabel,
   getLeadOptionRoute,
   getStopsHint,
} from '../model/tender-lead-option.helpers';
// getLeadOptionCargoLabel, getLeadOptionDateLabel, getLeadOptionNumberLabel,
//    getLeadOptionPriceLabel, getLeadOptionRoute, getStopsHint — из
//    tender-lead-option.helpers

const BADGE_SIZE = 22;

/**
 * Бейдж маршрута.
 *
 * @param {object} props
 * @param {string} props.letter
 * @param {string} props.color
 * @returns {JSX.Element}
 */
function RouteBadge({ letter, color }) {
   return (
      <Box
         sx={{
            width: BADGE_SIZE,
            height: BADGE_SIZE,
            borderRadius: '50%',
            backgroundColor: color,
            color: 'common.white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 12,
            fontWeight: 700,
            lineHeight: 1,
            flexShrink: 0,
         }}
      >
         {letter}
      </Box>
   );
}

RouteBadge.propTypes = {
   letter: PropTypes.string.isRequired,
   color: PropTypes.string.isRequired,
};

/**
 * Компонент маршрута.
 *
 * @param {object} props
 * @param {object} props.line
 * @returns {JSX.Element}
 */
function RouteAddress({ line }) {
   const { t } = useTranslation();

   return (
      <Tooltip
         title={line.full}
         placement="top-start"
         enterDelay={500}
         disableInteractive
      >
         <Typography
            noWrap
            sx={{
               fontSize: 13,
               lineHeight: `${BADGE_SIZE}px`,
               minWidth: 0,
            }}
         >
            {line.text || t("common.empty.notSpecifiedN")}
         </Typography>
      </Tooltip>
   );
}

RouteAddress.propTypes = {
   line: PropTypes.shape({
      text: PropTypes.string,
      full: PropTypes.string,
   }).isRequired,
};

/**
 * Компонент заказа тендера.
 *
 * @param {object} props
 * @param {object} props.option
 * @returns {JSX.Element}
 */
export function TenderLeadOption({ option }) {
   const { t } = useTranslation();

   const theme = useTheme();

   const color = getRouteStatusStyle(option.status, theme).color;
   const [fromLine, toLine] = getLeadOptionRoute(option);
   const numberLabel = getLeadOptionNumberLabel(option);
   const cargoLabel = getLeadOptionCargoLabel(option);
   const priceLabel = getLeadOptionPriceLabel(option);
   const dateLabel = getLeadOptionDateLabel(option);
   const stopsHint = getStopsHint(option.waypointsCount);

   return (
      <Box
         sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 0.75,
            width: '100%',
            minWidth: 0,
         }}
      >
         <Box
            sx={{
               display: 'flex',
               alignItems: 'center',
               gap: 1.5,
               minWidth: 0,
            }}
         >
            <Typography
               noWrap
               sx={{ fontSize: 14, fontWeight: 700, minWidth: 0, flex: 1 }}
            >
               {numberLabel}

               {cargoLabel && (
                  <Box
                     component="span"
                     sx={{ fontWeight: 500, color: 'text.secondary' }}
                  >
                     {numberLabel ? ' · ' : ''}
                     {cargoLabel}
                  </Box>
               )}
            </Typography>

            <Box
               sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  flexShrink: 0,
               }}
            >
               {dateLabel && (
                  <Typography
                     noWrap
                     color="text.secondary"
                     sx={{ fontSize: 12 }}
                  >
                     {dateLabel}
                  </Typography>
               )}

               {option.status && <LeadStatusChip lead={option} />}

               {priceLabel && (
                  <Typography noWrap sx={{ fontSize: 13, fontWeight: 600 }}>
                     {priceLabel}
                  </Typography>
               )}
            </Box>
         </Box>

         <Box
            sx={{
               display: 'grid',
               gridTemplateColumns: `${BADGE_SIZE}px minmax(0, 1fr)`,
               columnGap: 1.25,
            }}
         >
            <RouteBadge letter={t("route.markerA")} color={color} />
            <RouteAddress line={fromLine} />

            <Box sx={{ display: 'flex', justifyContent: 'center' }}>
               <Box
                  sx={{
                     width: 0,
                     borderLeft: '2px dotted',
                     borderColor: alpha(color, 0.6),
                     minHeight: stopsHint ? 18 : 8,
                  }}
               />
            </Box>

            <Typography
               noWrap
               color="text.secondary"
               sx={{ fontSize: 12, lineHeight: '18px', minWidth: 0 }}
            >
               {stopsHint}
            </Typography>

            <RouteBadge letter={t("route.markerB")} color={color} />
            <RouteAddress line={toLine} />
         </Box>
      </Box>
   );
}

TenderLeadOption.propTypes = {
   option: PropTypes.shape({
      status: PropTypes.string,
      num: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
      shortId: PropTypes.string,
      cargo: PropTypes.string,
      cargoNames: PropTypes.arrayOf(PropTypes.string),
      from: PropTypes.string,
      to: PropTypes.string,
      fromCity: PropTypes.string,
      toCity: PropTypes.string,
      price: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
      waypointsCount: PropTypes.number,
      pointSchedules: PropTypes.array,
   }).isRequired,
};
