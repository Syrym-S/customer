import { Box, IconButton } from '@mui/material';
import ClearRoundedIcon from '@mui/icons-material/ClearRounded';
import HistoryRoundedIcon from '@mui/icons-material/HistoryRounded';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';

export function HistoryOption({ optionProps, label, onRemove }) {
   const { t } = useTranslation();

   const restOptionProps = { ...optionProps };

   delete restOptionProps.key;

   return (
      <Box
         component="li"
         {...restOptionProps}
         sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
         }}
      >
         <HistoryRoundedIcon fontSize="small" color="disabled" />

         <Box
            sx={{
               flex: 1,
               minWidth: 0,
               overflow: 'hidden',
               textOverflow: 'ellipsis',
               whiteSpace: 'nowrap',
            }}
         >
            {label}
         </Box>

         <IconButton
            size="small"
            aria-label={t('common.search.removeFromHistory')}
            title={t('common.search.removeFromHistory')}
            onMouseDown={(event) => event.preventDefault()}
            onClick={(event) => {
               event.stopPropagation();
               onRemove();
            }}
         >
            <ClearRoundedIcon fontSize="inherit" />
         </IconButton>
      </Box>
   );
}

HistoryOption.propTypes = {
   optionProps: PropTypes.object.isRequired,
   label: PropTypes.node.isRequired,
   onRemove: PropTypes.func.isRequired,
};
