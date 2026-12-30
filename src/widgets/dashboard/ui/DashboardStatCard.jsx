import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { Box, Paper, Skeleton, Typography } from '@mui/material';
// MUI: Box, Paper, Skeleton, Typography — готовые элементы вёрстки

import { DashboardSectionLink } from './DashboardSectionLink';
// DashboardSectionLink — дочерний компонент

import { useTranslation } from 'react-i18next';
// react-i18next: useTranslation — перевод подписей интерфейса
import { formatAmount } from '../../../shared/helpers/currency-format.helpers';
// formatAmount — из currency-format.helpers
import { STATS_VIEW_MODE_SUM } from './DashboardStatsViewToggle';
// STATS_VIEW_MODE_SUM — из DashboardStatsViewToggle
import { DashboardStatCurrencies } from './DashboardStatCurrencies';
// DashboardStatCurrencies — дочерний компонент

const CARD_HEIGHT = 156;
const HEADER_HEIGHT = 40;
const LABEL_LINE_HEIGHT = 20;
const LABEL_MAX_LINES = 2;

/**
 * Карточка показателя дашборда.
 *
 * @param {object} props
 * @param {string} props.label
 * @param {string} props.unitKey
 * @param {object} [props.section]
 * @param {boolean} [props.showSums]
 * @param {string} [props.viewMode]
 * @param {boolean} [props.loading]
 * @param {boolean} [props.refreshing]
 * @param {React.ReactNode} [props.action]
 * @param {string} [props.linkTo]
 * @param {string} [props.linkLabel]
 * @param {object} [props.sx]
 * @returns {JSX.Element}
 */
export function DashboardStatCard({
   label,
   unitKey,
   section,
   showSums,
   viewMode,
   loading,
   refreshing,
   action,
   linkTo,
   linkLabel,
   sx,
}) {
   const { t } = useTranslation();

   const count = section?.count ?? 0;
   const currencies = section?.currencies ?? [];

   const primaryCurrency = showSums && viewMode === STATS_VIEW_MODE_SUM
      ? currencies[0]
      : null;

   const headlineValue = primaryCurrency ? primaryCurrency.sum : count;
   const headlineCaption = primaryCurrency
      ? primaryCurrency.currency
      : t(unitKey, { count });

   return (
      <Paper
         variant="outlined"
         aria-busy={refreshing}
         sx={{
            height: CARD_HEIGHT,
            p: 2,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minWidth: 0,
            opacity: refreshing ? 0.5 : 1,
            pointerEvents: refreshing ? 'none' : 'auto',
            transition: 'opacity 0.2s ease',
            ...sx,
         }}
      >
         <Box sx={{ minWidth: 0 }}>
            <Box
               sx={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: 1,
                  minHeight: HEADER_HEIGHT,
                  minWidth: 0,
               }}
            >
               <Typography
                  color="text.secondary"
                  sx={{
                     fontSize: 14,
                     fontWeight: 600,
                     lineHeight: `${LABEL_LINE_HEIGHT}px`,
                     display: '-webkit-box',
                     WebkitBoxOrient: 'vertical',
                     WebkitLineClamp: LABEL_MAX_LINES,
                     overflow: 'hidden',
                     overflowWrap: 'anywhere',
                     minWidth: 0,
                  }}
                  title={label}
               >
                  {label}
               </Typography>

               {action}
            </Box>

            {loading ? (
               <Skeleton
                  variant="rounded"
                  width={72}
                  height={32}
                  sx={{ mt: 0.75 }}
               />
            ) : (
               <Box
                  sx={{
                     display: 'flex',
                     alignItems: 'baseline',
                     gap: 0.75,
                     mt: 0.5,
                     minWidth: 0,
                  }}
               >
                  <Typography
                     sx={(theme) => ({
                        ...theme.typography.tabularNums,
                        fontSize: 30,
                        fontWeight: 700,
                        lineHeight: '38px',
                        letterSpacing: '-0.02em',
                     })}
                  >
                     {formatAmount(headlineValue)}
                  </Typography>

                  <Typography
                     noWrap
                     color="text.secondary"
                     sx={{ fontSize: 13, minWidth: 0 }}
                  >
                     {headlineCaption}
                  </Typography>
               </Box>
            )}
         </Box>

         <Box
            sx={{
               display: 'flex',
               alignItems: 'flex-end',
               justifyContent: 'space-between',
               gap: 1,
               minHeight: 40,
            }}
         >
            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
               {showSums &&
                  (loading ? (
                     <>
                        <Skeleton variant="text" width="70%" height={20} />
                        <Skeleton variant="text" width="50%" height={20} />
                     </>
                  ) : (
                     <DashboardStatCurrencies currencies={currencies} />
                  ))}
            </Box>

            {linkTo && (
               <DashboardSectionLink
                  to={linkTo}
                  label={linkLabel}
                  variant="fab"
               />
            )}
         </Box>
      </Paper>
   );
}

DashboardStatCard.propTypes = {
   label: PropTypes.string.isRequired,
   unitKey: PropTypes.string.isRequired,
   section: PropTypes.shape({
      count: PropTypes.number,
      currencies: PropTypes.array,
   }),
   showSums: PropTypes.bool,
   viewMode: PropTypes.string,
   loading: PropTypes.bool,
   refreshing: PropTypes.bool,
   action: PropTypes.node,
   linkTo: PropTypes.string,
   linkLabel: PropTypes.string,
   sx: PropTypes.object,
};
