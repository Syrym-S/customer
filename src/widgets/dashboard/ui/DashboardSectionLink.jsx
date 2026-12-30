import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { Fab, IconButton } from '@mui/material';
// MUI: Fab, IconButton — готовые элементы вёрстки
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
// Иконка ArrowForwardRounded из набора MUI
import { Link as RouterLink } from 'react-router-dom';
// react-router-dom: Link — навигация и параметры маршрута
import { useTranslation } from 'react-i18next';
// react-i18next: useTranslation — перевод подписей интерфейса

/**
 * Вспомогательная функция: sx arrow.
 *
 * @returns {void}
 */
const arrowSx = (theme) => ({
   transform: theme.direction === 'rtl' ? 'scaleX(-1)' : 'none',
});

/**
 * Компонент дашборда.
 *
 * @param {object} props
 * @param {string} props.to
 * @param {string} [props.label]
 * @param {'icon'|'fab'} [props.variant='icon']
 * @returns {JSX.Element}
 */
export function DashboardSectionLink({ to, label, variant = 'icon' }) {
   const { t } = useTranslation();

   const title = label || t('common.actions.goTo');

   if (variant === 'fab') {
      return (
         <Fab
            component={RouterLink}
            to={to}
            color="primary"
            size="small"
            aria-label={title}
            title={title}
            sx={(theme) => ({
               flexShrink: 0,
               borderRadius: 1.5,
               border: `1px solid ${theme.palette.primary.main}`,
               backgroundColor: 'rgba(33, 150, 243, 0.1)',
               color: theme.palette.primary.main,
               boxShadow: 'none',
               transition: theme.transitions.create([
                  'background-color',
                  'border-color',
                  'box-shadow',
                  'color',
               ]),
               '&:hover': {
                  backgroundColor: theme.palette.primary.main,
                  borderColor: theme.palette.primary.main,
                  color: theme.palette.primary.contrastText,
               },
               '&:active': {
                  boxShadow: 'none',
               },
            })}
         >
            <ArrowForwardRoundedIcon fontSize="small" sx={arrowSx} />
         </Fab>
      );
   }

   return (
      <IconButton
         component={RouterLink}
         to={to}
         size="small"
         aria-label={title}
         title={title}
         sx={{ color: 'text.secondary', flexShrink: 0 }}
      >
         <ArrowForwardRoundedIcon fontSize="small" sx={arrowSx} />
      </IconButton>
   );
}

DashboardSectionLink.propTypes = {
   to: PropTypes.string.isRequired,
   label: PropTypes.string,
   variant: PropTypes.oneOf(['icon', 'fab']),
};
