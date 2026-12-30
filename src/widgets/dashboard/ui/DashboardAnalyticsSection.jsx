import { useEffect, useMemo, useState } from 'react';
// React: useEffect, useMemo, useState — локальное состояние, эффекты и мемоизация
//    компонента
import i18n from '../../../shared/i18n';
// i18n — вспомогательная функция модуля
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import { Alert, Box, Button, Typography } from '@mui/material';
// MUI: Alert, Box, Button, Typography — готовые элементы вёрстки

import { useLeadsAnalytics } from '../model/useLeadsAnalytics';
// useLeadsAnalytics — хук с логикой этого экрана
import {
   ANALYTICS_PERIODS,
   CUSTOM_ANALYTICS_PERIOD,
   DEFAULT_ANALYTICS_PERIOD,
   getGroupByOptions,
} from '../model/analytics.config';
// ANALYTICS_PERIODS, CUSTOM_ANALYTICS_PERIOD, DEFAULT_ANALYTICS_PERIOD, getGroupByOptions
//    — из analytics.config
import { isCustomAnalyticsPeriod } from '../model/analytics.helpers';
// isCustomAnalyticsPeriod — из analytics.helpers
import { formatStatsRange, formatStatsRangeShort, toIsoDateOnly } from '../model/stats.helpers';
// formatStatsRange, formatStatsRangeShort, toIsoDateOnly — из stats.helpers
import { DashboardAnalyticsPeriodSelector } from './DashboardAnalyticsPeriodSelector';
// DashboardAnalyticsPeriodSelector — дочерний компонент
import { DashboardAnalyticsControls } from './DashboardAnalyticsControls';
// DashboardAnalyticsControls — дочерний компонент
import { DashboardAnalyticsCurrencyCards } from './DashboardAnalyticsCurrencyCards';
// DashboardAnalyticsCurrencyCards — дочерний компонент
import { DashboardAnalyticsChart } from './DashboardAnalyticsChart';
// DashboardAnalyticsChart — дочерний компонент
import { DashboardAnalyticsLeadsTable } from './DashboardAnalyticsLeadsTable';
// DashboardAnalyticsLeadsTable — дочерний компонент
import { STATS_VIEW_MODE_COUNT } from './DashboardStatsViewToggle';
// STATS_VIEW_MODE_COUNT — из DashboardStatsViewToggle
import { DashboardSectionLink } from './DashboardSectionLink';
// DashboardSectionLink — дочерний компонент
import { leadsScopes } from '../../customer-leads/model/leads-scope.constants';
// leadsScopes — из leads-scope.constants
import { buildLeadsPath } from '../../customer-leads/model/leads-url-params';
// buildLeadsPath — из leads-url-params

const PER_PAGE = 10;

const ALL_LEADS_PATH = buildLeadsPath({ scope: leadsScopes.ALL });

/**
 * Возвращает подписи периода.
 *
 * @param {*} value
 * @returns {*}
 */
function getPeriodLabel(value) {
   if (isCustomAnalyticsPeriod(value)) {
      return formatStatsRangeShort(value.from, value.to);
   }

   const period = ANALYTICS_PERIODS.find((item) => item.value === value);

   return period ? i18n.t(period.labelKey) : '';
}

/**
 * Секция аналитики дашборда.
 * @returns {JSX.Element}
 */
export function DashboardAnalyticsSection() {
   const { t } = useTranslation();

   const [period, setPeriod] = useState(DEFAULT_ANALYTICS_PERIOD);
   const [groupBy, setGroupBy] = useState(null);
   const [previousEnabled, setPreviousEnabled] = useState(false);
   const [viewMode, setViewMode] = useState(STATS_VIEW_MODE_COUNT);
   const [page, setPage] = useState(1);
   const [selectedCurrency, setSelectedCurrency] = useState(null);

   const isCustom = isCustomAnalyticsPeriod(period);

   const groupByOptions = useMemo(
      () => getGroupByOptions(isCustom ? CUSTOM_ANALYTICS_PERIOD : period, isCustom ? period : null),
      [period, isCustom],
   );

   useEffect(() => {
      const values = groupByOptions.map((option) => option.value);

      if (!values.includes(groupBy)) {
         setGroupBy(values[0] ?? null);
      }
   }, [groupByOptions, groupBy]);

   useEffect(() => {
      setPage(1);
   }, [period, groupBy]);

   const { data, isLoading, error, retry } = useLeadsAnalytics({
      period: isCustom ? undefined : period,
      from: isCustom ? period.from : undefined,
      to: isCustom ? period.to : undefined,
      groupBy,
      page,
      perPage: PER_PAGE,
   });

   useEffect(() => {
      if (!data?.currencies?.length) {
         return;
      }

      if (!data.currencies.some((currency) => currency.currency === selectedCurrency)) {
         setSelectedCurrency(data.currencies[0].currency);
      }
   }, [data, selectedCurrency]);

   const fallbackRange = {
      from: toIsoDateOnly(data?.from),
      to: toIsoDateOnly(data?.to),
   };

   return (
      <Box component="section" sx={{ mb: 2 }} aria-busy={isLoading}>
         <Box
            sx={{
               display: 'flex',
               alignItems: 'center',
               justifyContent: 'space-between',
               flexWrap: 'wrap',
               gap: 1,
               mb: 1.5,
            }}
         >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, minWidth: 0 }}>
               <Typography variant="h6">{t("common.fields.shipments")}</Typography>

               <DashboardSectionLink to={ALL_LEADS_PATH} />
            </Box>

            <DashboardAnalyticsControls
               previousEnabled={previousEnabled}
               onPreviousEnabledChange={setPreviousEnabled}
               groupBy={groupBy}
               groupByOptions={groupByOptions}
               onGroupByChange={setGroupBy}
               viewMode={viewMode}
               onViewModeChange={setViewMode}
            >
               <DashboardAnalyticsPeriodSelector
                  value={period}
                  periods={ANALYTICS_PERIODS}
                  fallbackRange={fallbackRange}
                  label={getPeriodLabel(period)}
                  tooltip={formatStatsRange(data?.from, data?.to)}
                  ariaLabel={t("dashboard.stats.shipmentsPeriod")}
                  onChange={setPeriod}
               />
            </DashboardAnalyticsControls>
         </Box>

         {error && (
            <Alert
               severity="error"
               sx={{ mb: 1.5 }}
               action={
                  <Button color="inherit" size="small" onClick={retry}>
                     {t("common.actions.retry")}
                  </Button>
               }
            >
               {error}
            </Alert>
         )}

         <DashboardAnalyticsCurrencyCards
            currencies={data?.currencies ?? []}
            previous={previousEnabled ? data?.previous ?? null : null}
            viewMode={viewMode}
            loading={isLoading && !data}
         />

         {data && !isLoading && (
            <DashboardAnalyticsChart
               currencies={data.currencies}
               selectedCurrency={selectedCurrency}
               onSelectCurrency={setSelectedCurrency}
               viewMode={viewMode}
            />
         )}

         <Box sx={{ mt: 2 }}>
            <DashboardAnalyticsLeadsTable
               rows={data?.leads?.results ?? []}
               count={data?.leads?.count ?? 0}
               page={data?.leads?.page ?? page}
               perPage={data?.leads?.perPage ?? PER_PAGE}
               loading={isLoading}
               onPageChange={setPage}
            />
         </Box>
      </Box>
   );
}
