import { useEffect, useMemo, useState } from 'react';
// React: useEffect, useMemo, useState — локальное состояние, эффекты и мемоизация
//    компонента
import { useTranslation } from 'react-i18next';
// react-i18next: useTranslation — перевод подписей интерфейса
import {
   alpha,
   Alert,
   Badge,
   Box,
   Button,
   Chip,
   Collapse,
   Divider,
   Drawer,
   FormControl,
   IconButton,
   InputLabel,
   MenuItem,
   Select,
   Stack,
   TextField,
   ToggleButton,
   ToggleButtonGroup,
   Tooltip,
   Typography,
   useMediaQuery,
   useTheme,
} from '@mui/material';
// MUI: alpha, Alert, Badge, Box, Button, Chip, Collapse, Divider, Drawer, FormControl,
//    IconButton, InputLabel, MenuItem, Select, Stack, TextField, ToggleButton,
//    ToggleButtonGroup, Tooltip, Typography, useMediaQuery, useTheme — готовые элементы
//    вёрстки
import TuneRoundedIcon from '@mui/icons-material/TuneRounded';
// Иконка TuneRounded из набора MUI
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
// Иконка CloseRounded из набора MUI

import { SearchHistoryField } from '../../../shared/ui/SearchHistoryField';
// SearchHistoryField — дочерний компонент
import { searchHistoryBuckets } from '../../../shared/lib/search-history.storage';
// searchHistoryBuckets — из search-history.storage
import { useStoredState } from '../../../shared/lib/useStoredState';
// useStoredState — хук с логикой этого экрана
import { useLeadsContext } from '../model/useLeadsContext';
// useLeadsContext — хук с логикой этого экрана
import {
   getActiveLeadStatusFilterOptions,
   getLeadStatusFilterOptions,
   isArchivedLeadStatus,
} from '../model/lead.helpers';
// getActiveLeadStatusFilterOptions, getLeadStatusFilterOptions, isArchivedLeadStatus — из
//    lead.helpers
import { leadsScopes } from '../model/leads-scope.constants';
// leadsScopes — из leads-scope.constants
import {
   ALL_STATUSES_VALUE,
   getLeadsFiltersCount,
   getPeriodFilterLabel,
   getPeriodPresetRange,
   isNumericSearchQuery,
   leadsPeriodPresetOptions,
   leadsPeriodPresets,
   resolvePeriodPreset,
} from '../model/leads-filter.helpers';
// ALL_STATUSES_VALUE, getLeadsFiltersCount, getPeriodFilterLabel, getPeriodPresetRange,
//    isNumericSearchQuery, leadsPeriodPresetOptions, leadsPeriodPresets,
//    resolvePeriodPreset — из leads-filter.helpers

const PANEL_STORAGE_KEY = 'customer_leads_filters_open';

const STACKED_CONTROLS_QUERY = '(max-width: 850px)';

/**
 * Проверяет boolean.
 *
 * @param {*} value
 * @returns {boolean}
 */
function isBoolean(value) {
   return typeof value === 'boolean';
}

/**
 * Фильтры заказов.
 * @returns {JSX.Element}
 */
export function LeadsFilters() {
   const { t } = useTranslation();

   const theme = useTheme();
   const isCompact = useMediaQuery(theme.breakpoints.down('sm'));
   const isStackedControls = useMediaQuery(STACKED_CONTROLS_QUERY);

   const {
      count,
      status,
      setStatusFilter,
      scope,
      setScopeFilter,
      search,
      setSearch,
      num,
      setNum,
      dateFrom,
      setDateFrom,
      dateTo,
      setDateTo,
      isDateRangeValid,
      resetFilters,
   } = useLeadsContext();

   const [isDesktopPanelOpen, setIsDesktopPanelOpen] = useStoredState(
      PANEL_STORAGE_KEY,
      false,
      isBoolean,
   );
   const [isMobilePanelOpen, setIsMobilePanelOpen] = useState(false);

   const isPanelOpen = isCompact ? isMobilePanelOpen : isDesktopPanelOpen;
   const [selectedStatusValue, setSelectedStatusValue] = useState(
      status || ALL_STATUSES_VALUE,
   );
   const [hasAutoOpenedPanel, setHasAutoOpenedPanel] = useState(false);
   const [isCustomPeriodSelected, setIsCustomPeriodSelected] = useState(false);

   const statusFilterOptions = useMemo(
      () =>
         scope === leadsScopes.ACTIVE
            ? getActiveLeadStatusFilterOptions()
            : getLeadStatusFilterOptions(),
      [scope],
   );

   const filtersCount = getLeadsFiltersCount({ status, dateFrom, dateTo });

   const query = num || search;
   const isNumQuery = isNumericSearchQuery(query);

   const activePeriodPreset = isCustomPeriodSelected
      ? leadsPeriodPresets.CUSTOM
      : resolvePeriodPreset(dateFrom, dateTo);
   const isCustomPeriod = activePeriodPreset === leadsPeriodPresets.CUSTOM;

   const statusFilterLabel =
      statusFilterOptions.find((option) => option.value === status)?.label || '';
   const periodFilterLabel = getPeriodFilterLabel(
      dateFrom,
      dateTo,
      isCustomPeriodSelected,
   );

   const visibleFiltersCount = filtersCount + (query ? 1 : 0);

   useEffect(() => {
      if (isCompact || hasAutoOpenedPanel || filtersCount === 0) {
         return;
      }

      setHasAutoOpenedPanel(true);
      setIsDesktopPanelOpen(true);
   }, [isCompact, hasAutoOpenedPanel, filtersCount, setIsDesktopPanelOpen]);

   function handleQueryChange(nextQuery) {
      if (isNumericSearchQuery(nextQuery)) {
         if (search) {
            setSearch('');
         }

         setNum(nextQuery);

         return;
      }

      if (num) {
         setNum('');
      }

      setSearch(nextQuery);
   }

   function handleScopeChange(_, nextScope) {
      if (!nextScope) {
         return;
      }

      setIsCustomPeriodSelected(false);

      if (
         nextScope === leadsScopes.ACTIVE &&
         isArchivedLeadStatus(selectedStatusValue)
      ) {
         setSelectedStatusValue(ALL_STATUSES_VALUE);
         setStatusFilter('');
      }

      setScopeFilter(nextScope);
   }

   function handleStatusFilterChange(event) {
      const nextValue = event.target.value;

      setSelectedStatusValue(nextValue);
      setStatusFilter(nextValue === ALL_STATUSES_VALUE ? '' : nextValue);
   }

   function handleClearStatus() {
      setSelectedStatusValue(ALL_STATUSES_VALUE);
      setStatusFilter('');
   }

   function handlePeriodPresetChange(_, nextPreset) {
      if (!nextPreset) {
         handleClearPeriod();

         return;
      }

      if (nextPreset === leadsPeriodPresets.CUSTOM) {
         setIsCustomPeriodSelected(true);

         return;
      }

      setIsCustomPeriodSelected(false);

      const range = getPeriodPresetRange(nextPreset);

      setDateFrom(range.dateFrom);
      setDateTo(range.dateTo);
   }

   function handleClearPeriod() {
      setIsCustomPeriodSelected(false);
      setDateFrom('');
      setDateTo('');
   }

   function handleResetAll() {
      resetFilters();
      handleClearStatus();
      setIsCustomPeriodSelected(false);
   }

   function handleTogglePanel() {
      if (isCompact) {
         setIsMobilePanelOpen((prevIsOpen) => !prevIsOpen);

         return;
      }

      setIsDesktopPanelOpen((prevIsOpen) => !prevIsOpen);
   }

   function handleClosePanel() {
      if (isCompact) {
         setIsMobilePanelOpen(false);

         return;
      }

      setIsDesktopPanelOpen(false);
   }

   function renderPanelContent() {
      return (
         <Stack spacing={2.5}>
            <FormControl size="small" fullWidth={isCompact} sx={{ maxWidth: { sm: 260 } }}>
               <InputLabel id="leads-status-filter-label">
                  {t('common.fields.status')}
               </InputLabel>

               <Select
                  labelId="leads-status-filter-label"
                  label={t('common.fields.status')}
                  value={selectedStatusValue}
                  onChange={handleStatusFilterChange}
               >
                  <MenuItem value={ALL_STATUSES_VALUE}>
                     {t('enums.leadStatusFilter.all')}
                  </MenuItem>

                  {statusFilterOptions.map((option) => (
                     <MenuItem key={option.value} value={option.value}>
                        {option.label}
                     </MenuItem>
                  ))}
               </Select>
            </FormControl>

            <Box>
               <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: 'block', mb: 1 }}
               >
                  {t('common.period.label')}
               </Typography>

               <ToggleButtonGroup
                  value={activePeriodPreset || null}
                  exclusive
                  onChange={handlePeriodPresetChange}
                  size="small"
                  color="primary"
                  aria-label={t('common.period.toggle')}
                  sx={{
                     flexWrap: 'wrap',
                     '& .MuiToggleButton-root': {
                        px: 1.75,
                        whiteSpace: 'nowrap',
                        color: alpha(theme.palette.text.primary, 0.78),
                     },
                  }}
               >
                  {leadsPeriodPresetOptions.map((option) => (
                     <ToggleButton key={option.value} value={option.value}>
                        {t(option.labelKey)}
                     </ToggleButton>
                  ))}
               </ToggleButtonGroup>

               <Collapse in={isCustomPeriod} unmountOnExit>
                  <Stack
                     direction={{ xs: 'column', sm: 'row' }}
                     spacing={1.5}
                     sx={{ mt: 2 }}
                  >
                     <TextField
                        label={t('common.fields.dateFrom')}
                        type="date"
                        value={dateFrom}
                        onChange={(event) => setDateFrom(event.target.value)}
                        size="small"
                        sx={{ width: { xs: '100%', sm: 180 } }}
                        slotProps={{
                           inputLabel: { shrink: true },
                           htmlInput: { max: dateTo || undefined },
                        }}
                     />

                     <TextField
                        label={t('common.fields.dateTo')}
                        type="date"
                        value={dateTo}
                        onChange={(event) => setDateTo(event.target.value)}
                        size="small"
                        sx={{ width: { xs: '100%', sm: 180 } }}
                        slotProps={{
                           inputLabel: { shrink: true },
                           htmlInput: { min: dateFrom || undefined },
                        }}
                     />
                  </Stack>
               </Collapse>

               {!isDateRangeValid && (
                  <Alert severity="warning" sx={{ mt: 1.5 }}>
                     {t('common.validation.dateOrder')}
                  </Alert>
               )}
            </Box>
         </Stack>
      );
   }

   return (
      <Stack spacing={1.5}>
         <Stack
            direction={isStackedControls ? 'column' : 'row'}
            spacing={1.5}
            sx={{
               alignItems: isStackedControls ? 'stretch' : 'flex-start',
            }}
         >
            <SearchHistoryField
               bucket={searchHistoryBuckets.LEADS_SEARCH}
               value={query}
               onChange={handleQueryChange}
               placeholder={t('common.search.byDirectionOrNum')}
               helperText={isNumQuery ? t('common.search.numHint') : undefined}
               sx={{ flexGrow: 1 }}
            />

            <Stack direction="row" spacing={1} sx={{ flexShrink: 0 }}>
               <ToggleButtonGroup
                  value={scope}
                  exclusive
                  onChange={handleScopeChange}
                  size="small"
                  color="primary"
                  aria-label={t('leads.scope.toggle')}
                  sx={{
                     flexGrow: isStackedControls ? 1 : 0,
                     '& .MuiToggleButton-root': {
                        px: 2,
                        whiteSpace: 'nowrap',
                        color: alpha(theme.palette.text.primary, 0.78),
                     },
                  }}
               >
                  <ToggleButton value={leadsScopes.ALL}>
                     {t('leads.scope.all')}
                  </ToggleButton>

                  <ToggleButton value={leadsScopes.ACTIVE}>
                     {t('leads.scope.active')}
                  </ToggleButton>
               </ToggleButtonGroup>

               <Tooltip title={t('common.filters.title')}>
                  <Badge
                     badgeContent={filtersCount}
                     color="primary"
                     overlap="circular"
                     sx={(badgeTheme) => ({
                        '& .MuiBadge-badge': {
                           fontWeight: 700,
                           ...(isPanelOpen
                              ? {
                                   backgroundColor: badgeTheme.palette.background.paper,
                                   color: badgeTheme.palette.primary.main,
                                   border: `1.5px solid ${badgeTheme.palette.primary.main}`,
                                }
                              : {}),
                        },
                     })}
                  >
                     <Button
                        onClick={handleTogglePanel}
                        size="small"
                        variant={isPanelOpen ? 'contained' : 'outlined'}
                        color={isPanelOpen ? 'primary' : 'inherit'}
                        aria-expanded={isPanelOpen}
                        aria-label={t('common.filters.toggle')}
                        startIcon={<TuneRoundedIcon fontSize="small" />}
                        sx={(buttonTheme) => ({
                           height: 40,
                           whiteSpace: 'nowrap',
                           ...(isPanelOpen
                              ? {}
                              : {
                                   color: buttonTheme.palette.text.secondary,
                                   borderColor: buttonTheme.palette.divider,
                                }),
                           '& .MuiButton-startIcon': {
                              mr: { xs: 0, sm: 1 },
                              ml: 0,
                           },
                        })}
                     >
                        <Box
                           component="span"
                           sx={{ display: { xs: 'none', sm: 'inline' } }}
                        >
                           {t('common.filters.title')}
                        </Box>
                     </Button>
                  </Badge>
               </Tooltip>
            </Stack>
         </Stack>

         {!isCompact && (
            <Collapse in={isPanelOpen} unmountOnExit>
               <Box
                  sx={(panelTheme) => ({
                     p: 2,
                     border: '1px solid',
                     borderColor: 'divider',
                     borderRadius: `${panelTheme.radius.md}px`,
                     backgroundColor: alpha(panelTheme.palette.divider, 0.2),
                  })}
               >
                  {renderPanelContent()}
               </Box>
            </Collapse>
         )}

         {filtersCount > 0 && (
            <Stack
               direction="row"
               spacing={1}
               sx={{ flexWrap: 'wrap', rowGap: 1, alignItems: 'center' }}
            >
               {status && (
                  <Chip
                     size="small"
                     variant="outlined"
                     label={`${t('common.fields.status')}: ${statusFilterLabel}`}
                     onDelete={handleClearStatus}
                  />
               )}

               {periodFilterLabel && (
                  <Chip
                     size="small"
                     variant="outlined"
                     label={periodFilterLabel}
                     onDelete={handleClearPeriod}
                  />
               )}

               {visibleFiltersCount > 1 && (
                  <Button
                     onClick={handleResetAll}
                     size="small"
                     color="inherit"
                     sx={(resetTheme) => ({
                        whiteSpace: 'nowrap',
                        color: resetTheme.palette.text.secondary,
                     })}
                  >
                     {t('common.filters.resetAll')}
                  </Button>
               )}
            </Stack>
         )}

         {isCompact && (
            <Drawer
               anchor="bottom"
               open={isPanelOpen}
               onClose={handleClosePanel}
               slotProps={{
                  paper: {
                     sx: (drawerTheme) => ({
                        px: 2,
                        pt: 2,
                        pb: 2.5,
                        maxHeight: '80vh',
                        borderTopLeftRadius: `${drawerTheme.radius.lg}px`,
                        borderTopRightRadius: `${drawerTheme.radius.lg}px`,
                     }),
                  },
               }}
            >
               <Stack
                  direction="row"
                  sx={{
                     alignItems: 'center',
                     justifyContent: 'space-between',
                     mb: 2,
                  }}
               >
                  <Typography variant="subtitle1">
                     {t('common.filters.title')}
                  </Typography>

                  <IconButton
                     onClick={handleClosePanel}
                     size="small"
                     aria-label={t('common.actions.close')}
                  >
                     <CloseRoundedIcon fontSize="small" />
                  </IconButton>
               </Stack>

               {renderPanelContent()}

               <Divider sx={{ my: 2 }} />

               <Stack spacing={1}>
                  {filtersCount > 0 && (
                     <Button onClick={handleResetAll} color="inherit" fullWidth>
                        {t('common.filters.resetAll')}
                     </Button>
                  )}

                  <Button
                     onClick={handleClosePanel}
                     variant="contained"
                     fullWidth
                  >
                     {`${t('common.filters.apply')} (${count})`}
                  </Button>
               </Stack>
            </Drawer>
         )}
      </Stack>
   );
}
