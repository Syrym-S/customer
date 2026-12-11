import PropTypes from 'prop-types';
import { Fab, IconButton } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const arrowSx = (theme) => ({
   transform: theme.direction === 'rtl' ? 'scaleX(-1)' : 'none',
});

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
