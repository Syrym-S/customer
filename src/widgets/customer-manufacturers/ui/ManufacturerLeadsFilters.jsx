import { useEffect, useMemo, useState } from 'react';
// React: useEffect, useMemo, useState — локальное состояние, эффекты и мемоизация
//    компонента
import { useTranslation } from 'react-i18next';
// react-i18next: useTranslation — перевод подписей интерфейса
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import {
   alpha,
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
   Tooltip,
   Typography,
   useMediaQuery,
   useTheme,
} from '@mui/material';
// MUI: alpha, Badge, Box, Button, Chip, Collapse, Divider, Drawer, FormControl,
//    IconButton, InputLabel, MenuItem, Select, Stack, Tooltip, Typography, useMediaQuery,
//    useTheme — готовые элементы вёрстки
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
import { getLeadStatusFilterOptions } from '../../customer-leads/model/lead.helpers';
// getLeadStatusFilterOptions — из lead.helpers
import {
   MANUFACTURER_LINK_FILTERS,
   getManufacturerId,
   getManufacturerName,
} from '../model/manufacturers.helpers';
// MANUFACTURER_LINK_FILTERS, getManufacturerId, getManufacturerName — из
//    manufacturers.helpers

const PANEL_STORAGE_KEY = 'customer_manufacturer_leads_filters_open';

const STACKED_CONTROLS_QUERY = '(max-width: 850px)';

const LINK_STATE_LABEL_KEYS = {
   [MANUFACTURER_LINK_FILTERS.ATTACHED]: 'manufacturers.filters.withManufacturer',
   [MANUFACTURER_LINK_FILTERS.FREE]: 'manufacturers.filters.withoutManufacturer',
};

/**
 * Фильтры заказов производителя.
 *
 * @param {*} value
 * @returns {boolean}
 */
function isBoolean(value) {
   return typeof value === 'boolean';
}

/**
 * Фильтры заказов производителя.
 *
 * @param {object} props
 * @param {string} props.search
 * @param {Function} props.onSearchChange
 * @param {string} props.statusValue
 * @param {string} props.allStatusesValue
 * @param {Function} props.onStatusChange
 * @param {string} props.manufacturerFilter
 * @param {string} props.allManufacturersValue
 * @param {Array} props.manufacturerOptions
 * @param {Function} props.onManufacturerFilterChange
 * @param {string} props.linkState
 * @param {Function} props.onLinkStateChange
 * @param {Function} props.onResetFilters
 * @param {number} props.resultsCount
 * @returns {JSX.Element}
 */
export function ManufacturerLeadsFilters({
   search,
   onSearchChange,
   statusValue,
   allStatusesValue,
   onStatusChange,
   manufacturerFilter,
   allManufacturersValue,
   manufacturerOptions,
   onManufacturerFilterChange,
   linkState,
   onLinkStateChange,
   onResetFilters,
   resultsCount,
}) {
   const { t } = useTranslation();

   const theme = useTheme();
   const isCompact = useMediaQuery(theme.breakpoints.down('sm'));
   const isStackedControls = useMediaQuery(STACKED_CONTROLS_QUERY);

   const [isDesktopPanelOpen, setIsDesktopPanelOpen] = useStoredState(
      PANEL_STORAGE_KEY,
      false,
      isBoolean,
   );
   const [isMobilePanelOpen, setIsMobilePanelOpen] = useState(false);
   const [hasAutoOpenedPanel, setHasAutoOpenedPanel] = useState(false);

   const isPanelOpen = isCompact ? isMobilePanelOpen : isDesktopPanelOpen;

   const statusFilterOptions = useMemo(() => getLeadStatusFilterOptions(), []);

   const isStatusFilterActive = statusValue !== allStatusesValue;
   const isManufacturerFilterActive = manufacturerFilter !== allManufacturersValue;
   const isLinkStateFilterActive = linkState !== MANUFACTURER_LINK_FILTERS.ALL;

   const filtersCount =
      Number(isStatusFilterActive) +
      Number(isManufacturerFilterActive) +
      Number(isLinkStateFilterActive);

   const visibleFiltersCount = filtersCount + (search ? 1 : 0);

   const statusFilterLabel =
      statusFilterOptions.find((option) => option.value === statusValue)?.label || '';

   const manufacturerFilterLabel = getManufacturerName(
      manufacturerOptions.find(
         (manufacturer) => getManufacturerId(manufacturer) === manufacturerFilter,
      ),
   );

   const linkStateFilterLabel = LINK_STATE_LABEL_KEYS[linkState]
      ? t(LINK_STATE_LABEL_KEYS[linkState])
      : '';

   useEffect(() => {
      if (isCompact || hasAutoOpenedPanel || filtersCount === 0) {
         return;
      }

      setHasAutoOpenedPanel(true);
      setIsDesktopPanelOpen(true);
   }, [isCompact, hasAutoOpenedPanel, filtersCount, setIsDesktopPanelOpen]);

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

   function handleClearStatus() {
      onStatusChange(allStatusesValue);
   }

   function handleClearManufacturer() {
      onManufacturerFilterChange(allManufacturersValue);
   }

   function handleClearLinkState() {
      onLinkStateChange(MANUFACTURER_LINK_FILTERS.ALL);
   }

   function renderPanelContent() {
      return (
         <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={1.5}
            sx={{ alignItems: { xs: 'stretch', md: 'center' } }}
         >
            <FormControl size="small" fullWidth={isCompact} sx={{ minWidth: 180 }}>
               <InputLabel id="manufacturer-leads-status-label">
                  {t('common.fields.status')}
               </InputLabel>

               <Select
                  labelId="manufacturer-leads-status-label"
                  label={t('common.fields.status')}
                  value={statusValue}
                  onChange={(event) => onStatusChange(event.target.value)}
               >
                  <MenuItem value={allStatusesValue}>
                     {t('enums.leadStatusFilter.all')}
                  </MenuItem>

                  {statusFilterOptions.map((option) => (
                     <MenuItem key={option.value} value={option.value}>
                        {option.label}
                     </MenuItem>
                  ))}
               </Select>
            </FormControl>

            <FormControl size="small" fullWidth={isCompact} sx={{ minWidth: 220 }}>
               <InputLabel id="manufacturer-leads-manufacturer-label">
                  {t('common.fields.manufacturer')}
               </InputLabel>

               <Select
                  labelId="manufacturer-leads-manufacturer-label"
                  label={t('common.fields.manufacturer')}
                  value={manufacturerFilter}
                  onChange={(event) => onManufacturerFilterChange(event.target.value)}
               >
                  <MenuItem value={allManufacturersValue}>
                     {t('manufacturers.filters.allManufacturers')}
                  </MenuItem>

                  {manufacturerOptions.map((manufacturer) => (
                     <MenuItem
                        key={getManufacturerId(manufacturer)}
                        value={getManufacturerId(manufacturer)}
                     >
                        {getManufacturerName(manufacturer)}
                     </MenuItem>
                  ))}
               </Select>
            </FormControl>

            <FormControl size="small" fullWidth={isCompact} sx={{ minWidth: 180 }}>
               <InputLabel id="manufacturer-leads-link-state-label">
                  {t('manufacturers.filters.linkColumn')}
               </InputLabel>

               <Select
                  labelId="manufacturer-leads-link-state-label"
                  label={t('manufacturers.filters.linkColumn')}
                  value={linkState}
                  onChange={(event) => onLinkStateChange(event.target.value)}
               >
                  <MenuItem value={MANUFACTURER_LINK_FILTERS.ALL}>
                     {t('manufacturers.filters.all')}
                  </MenuItem>

                  <MenuItem value={MANUFACTURER_LINK_FILTERS.ATTACHED}>
                     {t('manufacturers.filters.withManufacturer')}
                  </MenuItem>

                  <MenuItem value={MANUFACTURER_LINK_FILTERS.FREE}>
                     {t('manufacturers.filters.withoutManufacturer')}
                  </MenuItem>
               </Select>
            </FormControl>
         </Stack>
      );
   }

   return (
      <Stack spacing={1.5}>
         <Stack
            direction={isStackedControls ? 'column' : 'row'}
            spacing={1.5}
            sx={{ alignItems: isStackedControls ? 'stretch' : 'flex-start' }}
         >
            <SearchHistoryField
               bucket={searchHistoryBuckets.MANUFACTURER_LEADS_SEARCH}
               value={search}
               onChange={onSearchChange}
               placeholder={t('manufacturers.shipments.searchFull')}
               sx={{ flexGrow: 1 }}
            />

            <Box sx={{ flexShrink: 0 }}>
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
            </Box>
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
               {isStatusFilterActive && (
                  <Chip
                     size="small"
                     variant="outlined"
                     label={`${t('common.fields.status')}: ${statusFilterLabel}`}
                     onDelete={handleClearStatus}
                  />
               )}

               {isManufacturerFilterActive && (
                  <Chip
                     size="small"
                     variant="outlined"
                     label={`${t('common.fields.manufacturer')}: ${manufacturerFilterLabel}`}
                     onDelete={handleClearManufacturer}
                  />
               )}

               {isLinkStateFilterActive && (
                  <Chip
                     size="small"
                     variant="outlined"
                     label={`${t('manufacturers.filters.linkColumn')}: ${linkStateFilterLabel}`}
                     onDelete={handleClearLinkState}
                  />
               )}

               {visibleFiltersCount > 1 && (
                  <Button
                     onClick={onResetFilters}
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
                     <Button onClick={onResetFilters} color="inherit" fullWidth>
                        {t('common.filters.resetAll')}
                     </Button>
                  )}

                  <Button onClick={handleClosePanel} variant="contained" fullWidth>
                     {`${t('common.filters.apply')} (${resultsCount})`}
                  </Button>
               </Stack>
            </Drawer>
         )}
      </Stack>
   );
}

ManufacturerLeadsFilters.propTypes = {
   search: PropTypes.string.isRequired,
   onSearchChange: PropTypes.func.isRequired,
   statusValue: PropTypes.string.isRequired,
   allStatusesValue: PropTypes.string.isRequired,
   onStatusChange: PropTypes.func.isRequired,
   manufacturerFilter: PropTypes.string.isRequired,
   allManufacturersValue: PropTypes.string.isRequired,
   manufacturerOptions: PropTypes.array.isRequired,
   onManufacturerFilterChange: PropTypes.func.isRequired,
   linkState: PropTypes.string.isRequired,
   onLinkStateChange: PropTypes.func.isRequired,
   onResetFilters: PropTypes.func.isRequired,
   resultsCount: PropTypes.number.isRequired,
};
