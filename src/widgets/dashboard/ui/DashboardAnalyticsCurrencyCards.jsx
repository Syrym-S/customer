import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import { Box, Paper, Skeleton, Typography } from '@mui/material';
// MUI: Box, Paper, Skeleton, Typography — готовые элементы вёрстки

import { formatAmount } from '../../../shared/helpers/currency-format.helpers';
// formatAmount — из currency-format.helpers
import { calcDeltaValue } from '../model/analytics.helpers';
// calcDeltaValue — из analytics.helpers
import { STATS_VIEW_MODE_SUM } from './DashboardStatsViewToggle';
// STATS_VIEW_MODE_SUM — из DashboardStatsViewToggle
import { DashboardAnalyticsDelta } from './DashboardAnalyticsDelta';
// DashboardAnalyticsDelta — дочерний компонент

/**
 * Компонент карточек валюты аналитики дашборда.
 *
 * @param {object} props
 * @param {object[]} props.currencies
 * @param {object} [props.previous]
 * @param {string} props.viewMode
 * @param {boolean} [props.loading]
 * @returns {JSX.Element}
 */
export function DashboardAnalyticsCurrencyCards({ currencies, previous, viewMode, loading }) {
   const { t } = useTranslation();

   if (loading) {
      return (
         <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            {[0, 1].map((key) => (
               <Skeleton key={key} variant="rounded" width={180} height={92} />
            ))}
         </Box>
      );
   }

   if (!currencies.length) {
      return (
         <Typography color="text.disabled" sx={{ fontSize: 14 }}>
            {t("dashboard.analytics.emptyPeriod")}
         </Typography>
      );
   }

   return (
      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
         {currencies.map((currency) => {
            const previousCurrency = previous?.currencies?.find(
               (item) => item.currency === currency.currency,
            );
            const isSumMode = viewMode === STATS_VIEW_MODE_SUM;
            const value = isSumMode ? currency.sum : currency.count;
            const previousValue = isSumMode ? previousCurrency?.sum : previousCurrency?.count;
            const delta = previous ? calcDeltaValue(value, previousValue) : null;

            return (
               <Paper key={currency.currency} variant="outlined" sx={{ p: 2, minWidth: 180 }}>
                  <Typography color="text.secondary" sx={{ fontSize: 13, fontWeight: 500 }}>
                     {currency.currency}
                  </Typography>

                  <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.75, mt: 0.5 }}>
                     <Typography
                        sx={(theme) => ({
                           ...theme.typography.tabularNums,
                           fontSize: 26,
                           fontWeight: 700,
                        })}
                     >
                        {formatAmount(value)}
                     </Typography>

                     {isSumMode ? null : (
                        <Typography color="text.secondary" sx={{ fontSize: 13 }}>
                           {t("dashboard.analytics.trips")}
                        </Typography>
                     )}

                     <DashboardAnalyticsDelta delta={delta} />
                  </Box>

                  {currency.emergencyCount > 0 && (
                     <Typography color="warning.main" sx={{ fontSize: 12, mt: 0.5 }}>
                        {t("dashboard.analytics.emergencyCount", { count: currency.emergencyCount })}
                     </Typography>
                  )}
               </Paper>
            );
         })}
      </Box>
   );
}

DashboardAnalyticsCurrencyCards.propTypes = {
   currencies: PropTypes.arrayOf(
      PropTypes.shape({
         currency: PropTypes.string.isRequired,
         count: PropTypes.number,
         sum: PropTypes.number,
         emergencyCount: PropTypes.number,
      }),
   ).isRequired,
   previous: PropTypes.shape({
      currencies: PropTypes.array,
   }),
   viewMode: PropTypes.string.isRequired,
   loading: PropTypes.bool,
};
