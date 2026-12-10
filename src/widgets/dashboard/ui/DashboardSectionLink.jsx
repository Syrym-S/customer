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
            sx={{ flexShrink: 0 }}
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
