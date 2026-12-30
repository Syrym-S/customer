import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { useTranslation } from 'react-i18next';
// react-i18next: useTranslation — перевод подписей интерфейса
import {
   Button,
   DialogActions,
   DialogContent,
   DialogContentText,
   DialogTitle,
} from '@mui/material';
// MUI: Button, DialogActions, DialogContent, DialogContentText, DialogTitle — готовые
//    элементы вёрстки

import { AppDialog } from '../../../../shared/ui/AppDialog';
// AppDialog — дочерний компонент

/**
 * Диалоговое окно подтверждения действия.
 *
 * @param {object} props
 * @param {boolean} props.open
 * @param {string} props.title
 * @param {string} props.question
 * @param {string} [props.confirmLabel]
 * @param {string} [props.confirmColor='primary']
 * @param {boolean} [props.busy]
 * @param {Function} props.onClose
 * @param {Function} props.onConfirm
 * @returns {JSX.Element}
 */
export function ConfirmActionDialog({
   open,
   title,
   question,
   confirmLabel,
   confirmColor = 'primary',
   busy,
   onClose,
   onConfirm,
}) {
   const { t } = useTranslation();

   return (
      <AppDialog
         open={open}
         onClose={busy ? undefined : onClose}
         maxWidth="xs"
         fullWidth
      >
         <DialogTitle>{title}</DialogTitle>

         <DialogContent>
            <DialogContentText sx={{ fontSize: 14 }}>{question}</DialogContentText>
         </DialogContent>

         <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={onClose} disabled={busy}>
               {t('common.actions.cancel')}
            </Button>

            <Button
               variant="contained"
               color={confirmColor}
               onClick={onConfirm}
               disabled={busy}
            >
               {confirmLabel || t('common.actions.confirm')}
            </Button>
         </DialogActions>
      </AppDialog>
   );
}

ConfirmActionDialog.propTypes = {
   open: PropTypes.bool.isRequired,
   title: PropTypes.string.isRequired,
   question: PropTypes.string.isRequired,
   confirmLabel: PropTypes.string,
   confirmColor: PropTypes.string,
   busy: PropTypes.bool,
   onClose: PropTypes.func.isRequired,
   onConfirm: PropTypes.func.isRequired,
};
