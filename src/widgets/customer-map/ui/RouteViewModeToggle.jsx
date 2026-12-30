import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { useTranslation } from 'react-i18next';
// react-i18next: useTranslation — перевод подписей интерфейса
import { Box, Paper, ToggleButton, ToggleButtonGroup, Tooltip } from '@mui/material';
// MUI: Box, Paper, ToggleButton, ToggleButtonGroup, Tooltip — готовые элементы вёрстки
import AltRouteIcon from '@mui/icons-material/AltRoute';
// Иконка AltRoute из набора MUI
import TimelineIcon from '@mui/icons-material/Timeline';
// Иконка Timeline из набора MUI
import RouteIcon from '@mui/icons-material/Route';
// Иконка Route из набора MUI
import {
   ROUTE_VIEW_MODES,
   ROUTE_VIEW_MODE_ALL,
   ROUTE_VIEW_MODE_PASSED,
   ROUTE_VIEW_MODE_PLANNED,
} from '../model/route-view-mode';
// ROUTE_VIEW_MODES, ROUTE_VIEW_MODE_ALL, ROUTE_VIEW_MODE_PASSED, ROUTE_VIEW_MODE_PLANNED —
//    из route-view-mode

const MODE_ICONS = {
   [ROUTE_VIEW_MODE_ALL]: AltRouteIcon,
   [ROUTE_VIEW_MODE_PASSED]: TimelineIcon,
   [ROUTE_VIEW_MODE_PLANNED]: RouteIcon,
};

const MODE_LABEL_KEYS = {
   [ROUTE_VIEW_MODE_ALL]: 'map.routeView.all',
   [ROUTE_VIEW_MODE_PASSED]: 'map.routeView.passed',
   [ROUTE_VIEW_MODE_PLANNED]: 'map.routeView.planned',
};

/**
 * Переключатель маршрута.
 *
 * @param {object} props
 * @param {object} props.value
 * @param {Function} props.onChange
 * @param {object[]} [props.disabledModes=[]]
 * @returns {JSX.Element}
 */
export function RouteViewModeToggle({ value, onChange, disabledModes = [] }) {
   const { t } = useTranslation();

   function handleChange(_event, nextValue) {
      if (nextValue) {
         onChange(nextValue);
      }
   }

   return (
      <Paper
         elevation={3}
         sx={{
            position: 'absolute',
            top: 10,
            right: 10,
            zIndex: 600,
            borderRadius: 1.5,
            overflow: 'hidden',
            pointerEvents: 'auto',
         }}
      >
         <ToggleButtonGroup
            value={value}
            exclusive
            size='small'
            onChange={handleChange}
            aria-label={t('map.routeView.label')}
         >
            {ROUTE_VIEW_MODES.map((mode) => {
               const ModeIcon = MODE_ICONS[mode];
               const label = t(MODE_LABEL_KEYS[mode]);
               const isDisabled = disabledModes.includes(mode);

               const modeButton = (
                  <ToggleButton
                     value={mode}
                     aria-label={label}
                     disabled={isDisabled}
                     sx={{
                        border: 'none',
                        px: 1,
                        py: 0.75,
                        lineHeight: 1,
                     }}
                  >
                     <ModeIcon fontSize='small' />
                  </ToggleButton>
               );

               return (
                  <Tooltip key={mode} title={label} placement='bottom'>
                     {isDisabled ? (
                        <Box sx={{ display: 'inline-flex' }}>{modeButton}</Box>
                     ) : (
                        modeButton
                     )}
                  </Tooltip>
               );
            })}
         </ToggleButtonGroup>
      </Paper>
   );
}

RouteViewModeToggle.propTypes = {
   value: PropTypes.oneOf(ROUTE_VIEW_MODES).isRequired,
   onChange: PropTypes.func.isRequired,
   disabledModes: PropTypes.arrayOf(PropTypes.oneOf(ROUTE_VIEW_MODES)),
};
