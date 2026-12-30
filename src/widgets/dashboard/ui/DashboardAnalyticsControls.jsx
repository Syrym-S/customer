import { useState } from 'react';
// React: useState — локальное состояние, эффекты и мемоизация компонента
import { useTranslation } from 'react-i18next';
// react-i18next: useTranslation — перевод подписей интерфейса
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import {
   alpha,
   Badge,
   Box,
   Button,
   Collapse,
   Divider,
   Drawer,
   IconButton,
   Stack,
   Tooltip,
   Typography,
   useMediaQuery,
   useTheme,
} from '@mui/material';
// MUI: alpha, Badge, Box, Button, Collapse, Divider, Drawer, IconButton, Stack, Tooltip,
//    Typography, useMediaQuery, useTheme — готовые элементы вёрстки
import TuneRoundedIcon from '@mui/icons-material/TuneRounded';
// Иконка TuneRounded из набора MUI
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
// Иконка CloseRounded из набора MUI

import { useStoredState } from '../../../shared/lib/useStoredState';
// useStoredState — хук с логикой этого экрана
import { DashboardAnalyticsGroupBySelector } from './DashboardAnalyticsGroupBySelector';
// DashboardAnalyticsGroupBySelector — дочерний компонент
import { DashboardAnalyticsPreviousToggle } from './DashboardAnalyticsPreviousToggle';
// DashboardAnalyticsPreviousToggle — дочерний компонент
import {
   DashboardStatsViewToggle,
   STATS_VIEW_MODE_COUNT,
} from './DashboardStatsViewToggle';
// DashboardStatsViewToggle, STATS_VIEW_MODE_COUNT — из DashboardStatsViewToggle

const PANEL_STORAGE_KEY = 'customer_dashboard_analytics_filters_open';

/**
 * Элементы управления аналитики дашборда.
 *
 * @param {*} value
 * @returns {boolean}
 */
function isBoolean(value) {
   return typeof value === 'boolean';
}

/**
 * Элементы управления аналитики дашборда.
 *
 * @param {object} props
 * @param {React.ReactNode} [props.children]
 * @param {boolean} props.previousEnabled
 * @param {Function} props.onPreviousEnabledChange
 * @param {string} [props.groupBy]
 * @param {Array} props.groupByOptions
 * @param {Function} props.onGroupByChange
 * @param {string} props.viewMode
 * @param {Function} props.onViewModeChange
 * @returns {JSX.Element}
 */
export function DashboardAnalyticsControls({
   children,
   previousEnabled,
   onPreviousEnabledChange,
   groupBy,
   groupByOptions,
   onGroupByChange,
   viewMode,
   onViewModeChange,
}) {
   const { t } = useTranslation();

   const theme = useTheme();
   const isCompact = useMediaQuery(theme.breakpoints.down('sm'));

   const [isDesktopPanelOpen, setIsDesktopPanelOpen] = useStoredState(
      PANEL_STORAGE_KEY,
      false,
      isBoolean,
   );
   const [isMobilePanelOpen, setIsMobilePanelOpen] = useState(false);

   const isPanelOpen = isCompact ? isMobilePanelOpen : isDesktopPanelOpen;

   const isDefaultGroupBy =
      groupByOptions.length <= 1 || groupBy === groupByOptions[0]?.value;

   const activeCount =
      Number(previousEnabled) +
      Number(!isDefaultGroupBy) +
      Number(viewMode !== STATS_VIEW_MODE_COUNT);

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

   function handleReset() {
      onPreviousEnabledChange(false);
      onViewModeChange(STATS_VIEW_MODE_COUNT);

      if (groupByOptions[0]) {
         onGroupByChange(groupByOptions[0].value);
      }
   }

   function renderPanelContent() {
      return (
         <Stack spacing={1.5} sx={{ alignItems: 'flex-start' }}>
            <DashboardAnalyticsPreviousToggle
               checked={previousEnabled}
               onChange={onPreviousEnabledChange}
            />

            <Stack
               direction="row"
               spacing={1.5}
               sx={{ alignItems: 'center', flexWrap: 'wrap', rowGap: 1.5 }}
            >
               <DashboardAnalyticsGroupBySelector
                  value={groupBy}
                  options={groupByOptions}
                  onChange={onGroupByChange}
               />

               <DashboardStatsViewToggle value={viewMode} onChange={onViewModeChange} />
            </Stack>
         </Stack>
      );
   }

   return (
      <>
         <Stack
            direction="row"
            spacing={1.5}
            sx={{
               alignItems: 'center',
               width: { xs: '100%', sm: 'auto' },
               justifyContent: { xs: 'space-between', sm: 'flex-start' },
            }}
         >
            {children}

            <Tooltip title={t('common.filters.title')}>
               <Badge
                  badgeContent={activeCount}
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
                        height: 32,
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

         {!isCompact && (
            <Box sx={{ width: '100%' }}>
               <Collapse in={isPanelOpen} unmountOnExit>
                  <Box
                     sx={(panelTheme) => ({
                        px: 2,
                        py: 1.5,
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: `${panelTheme.radius.md}px`,
                        backgroundColor: alpha(panelTheme.palette.divider, 0.2),
                     })}
                  >
                     {renderPanelContent()}
                  </Box>
               </Collapse>
            </Box>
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
                  {activeCount > 0 && (
                     <Button onClick={handleReset} color="inherit" fullWidth>
                        {t('common.filters.resetAll')}
                     </Button>
                  )}

                  <Button onClick={handleClosePanel} variant="contained" fullWidth>
                     {t('common.filters.apply')}
                  </Button>
               </Stack>
            </Drawer>
         )}
      </>
   );
}

DashboardAnalyticsControls.propTypes = {
   children: PropTypes.node,
   previousEnabled: PropTypes.bool.isRequired,
   onPreviousEnabledChange: PropTypes.func.isRequired,
   groupBy: PropTypes.string,
   groupByOptions: PropTypes.array.isRequired,
   onGroupByChange: PropTypes.func.isRequired,
   viewMode: PropTypes.string.isRequired,
   onViewModeChange: PropTypes.func.isRequired,
};
