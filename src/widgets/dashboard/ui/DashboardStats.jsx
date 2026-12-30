import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import { useState } from 'react';
// React: useState — локальное состояние, эффекты и мемоизация компонента
import { Alert, Box, Button, Typography } from '@mui/material';
// MUI: Alert, Box, Button, Typography — готовые элементы вёрстки

import { useDashboardStats } from '../model/useDashboardStats';
// useDashboardStats — хук с логикой этого экрана
import {
   formatStatsRange,
   formatStatsRangeShort,
   isCustomStatsPeriod,
   toIsoDateOnly,
} from '../model/stats.helpers';
// formatStatsRange, formatStatsRangeShort, isCustomStatsPeriod, toIsoDateOnly — из
//    stats.helpers
import {
   DEFAULT_STATS_PERIOD,
   STATS_PERIODS,
} from '../model/stats.config';
// DEFAULT_STATS_PERIOD, STATS_PERIODS — из stats.config
import { useCustomerStatsConfig } from '../model/useCustomerStatsConfig';
// useCustomerStatsConfig — хук с логикой этого экрана
import { DashboardStatsGroup } from './DashboardStatsGroup';
// DashboardStatsGroup — дочерний компонент
import { DashboardStatsPeriodSelector } from './DashboardStatsPeriodSelector';
// DashboardStatsPeriodSelector — дочерний компонент
import {
   DashboardStatsViewToggle,
   STATS_VIEW_MODE_COUNT,
} from './DashboardStatsViewToggle';
// DashboardStatsViewToggle, STATS_VIEW_MODE_COUNT — из DashboardStatsViewToggle

const DEFAULT_PERIODS = {
   factoringsPeriod: DEFAULT_STATS_PERIOD,
};

/**
 * Возвращает подписи периода.
 *
 * @param {*} value
 * @param {*} t
 * @returns {*}
 */
function getPeriodLabel(value, t) {
   if (isCustomStatsPeriod(value)) {
      return formatStatsRangeShort(value.from, value.to);
   }

   const period = STATS_PERIODS.find((item) => item.value === value);

   return period ? t(period.labelKey) : '';
}

/**
 * Компонент статистики дашборда.
 *
 * @param {object} props
 * @param {object} [props.config]
 * @returns {JSX.Element}
 */
export function DashboardStats({ config }) {
   const { t } = useTranslation();

   const defaultConfig = useCustomerStatsConfig();
   const resolvedConfig = config ?? defaultConfig;

   const [periods, setPeriods] = useState(DEFAULT_PERIODS);
   const [viewMode, setViewMode] = useState(STATS_VIEW_MODE_COUNT);

   const { data, isLoading, isRefreshing, refreshingSections, error, retry } =
      useDashboardStats(periods, resolvedConfig);

   const showGroups = Boolean(data) || isLoading;

   // Группа может остаться одна (см. applyFeatureFlags в stats.config.js) —
   // тогда разбиение на две колонки оставило бы половину строки пустой.
   const hasTwoGroupColumns = resolvedConfig.groups.length > 1;

   function handlePeriodChange(sectionKey, value) {
      setPeriods((current) => ({ ...current, [sectionKey]: value }));
   }

   function renderPeriodSelector(card) {
      if (!card.periodSelectorLabelKey) {
         return null;
      }

      const value = periods[card.sectionKey];
      const section = data?.[card.sectionKey];

      return (
         <DashboardStatsPeriodSelector
            value={value}
            fallbackRange={{
               from: toIsoDateOnly(section?.from),
               to: toIsoDateOnly(section?.to),
            }}
            label={getPeriodLabel(value, t)}
            tooltip={formatStatsRange(section?.from, section?.to)}
            ariaLabel={t(card.periodSelectorLabelKey)}
            onChange={(nextValue) => handlePeriodChange(card.sectionKey, nextValue)}
         />
      );
   }

   return (
      <Box component="section" sx={{ mb: 2 }} aria-busy={isLoading || isRefreshing}>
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
            <Typography variant="h6">{t("dashboard.stats.title")}</Typography>

            <DashboardStatsViewToggle value={viewMode} onChange={setViewMode} />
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

         {showGroups && (
            <Box
               sx={{
                  display: 'grid',
                  gap: 2,
                  gridTemplateColumns: {
                     xs: 'minmax(0, 1fr)',
                     lg: hasTwoGroupColumns
                        ? 'minmax(0, 2fr) minmax(0, 3fr)'
                        : 'minmax(0, 1fr)',
                  },
                  opacity: error ? 0.5 : 1,
                  transition: 'opacity 0.2s ease',
               }}
            >
               {resolvedConfig.groups.map((group) => (
                  <DashboardStatsGroup
                     key={group.id}
                     group={group}
                     data={data}
                     loading={isLoading && !data}
                     viewMode={viewMode}
                     refreshingSections={refreshingSections}
                     renderCardAction={renderPeriodSelector}
                  />
               ))}
            </Box>
         )}
      </Box>
   );
}

DashboardStats.propTypes = {
   config: PropTypes.shape({
      groups: PropTypes.array.isRequired,
   }),
};
