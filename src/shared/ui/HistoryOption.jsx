import { Box, IconButton } from '@mui/material';
// MUI: Box, IconButton — готовые элементы вёрстки
import ClearRoundedIcon from '@mui/icons-material/ClearRounded';
// Иконка ClearRounded из набора MUI
import HistoryRoundedIcon from '@mui/icons-material/HistoryRounded';
// Иконка HistoryRounded из набора MUI
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { useTranslation } from 'react-i18next';
// react-i18next: useTranslation — перевод подписей интерфейса

/**
 * Компонент истории.
 *
 * @param {object} props
 * @param {object} props.optionProps
 * @param {React.ReactNode} props.label
 * @param {Function} props.onRemove
 * @returns {JSX.Element}
 */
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
