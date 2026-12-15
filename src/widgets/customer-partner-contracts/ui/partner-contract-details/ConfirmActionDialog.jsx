import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import {
   Button,
   DialogActions,
   DialogContent,
   DialogContentText,
   DialogTitle,
} from '@mui/material';

import { AppDialog } from '../../../../shared/ui/AppDialog';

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
