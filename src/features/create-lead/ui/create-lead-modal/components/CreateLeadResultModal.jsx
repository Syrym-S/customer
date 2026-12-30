import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import {
   Box,
   Button,
   DialogActions,
   DialogContent,
   Typography,
} from '@mui/material';
// MUI: Box, Button, DialogActions, DialogContent, Typography — готовые элементы вёрстки
import { AppDialog } from '../../../../../shared/ui/AppDialog';
// AppDialog — дочерний компонент

const modalStyles = {
   success: {
      borderColor: '#66bb6a',
      backgroundColor: '#f1f8e9',
      titleColor: '#2e7d32',
   },
   error: {
      borderColor: '#ef5350',
      backgroundColor: '#ffebee',
      titleColor: '#c62828',
   },
};

/**
 * Модальное окно заказа.
 *
 * @param {object} props
 * @param {boolean} props.open
 * @param {'success'|'error'} [props.type]
 * @param {string} props.title
 * @param {string} props.message
 * @param {Function} props.onClose
 * @returns {JSX.Element}
 */
export function CreateLeadResultModal({ open, type, title, message, onClose }) {
   const { t } = useTranslation();

   const styles = modalStyles[type] ?? modalStyles.success;

   return (
      <AppDialog
         open={open}
         onClose={onClose}
         maxWidth='xs'
         fullWidth
         slotProps={{
            paper: {
               sx: {
                  borderRadius: 4,
                  border: '2px solid',
                  borderColor: styles.borderColor,
                  backgroundColor: styles.backgroundColor,
               },
            },
         }}
      >
         <DialogContent>
            <Box
               sx={{
                  textAlign: 'center',
                  py: 2,
               }}
            >
               <Typography
                  variant='h6'
                  sx={{
                     color: styles.titleColor,
                     fontWeight: 700,
                     mb: 1,
                  }}
               >
                  {title}
               </Typography>

               <Typography color='text.secondary'>{message}</Typography>
            </Box>
         </DialogContent>

         <DialogActions
            sx={{
               justifyContent: 'center',
               pb: 2.5,
            }}
         >
            <Button
               variant='contained'
               onClick={onClose}
               color={type === 'error' ? 'error' : 'success'}
            >
               {t("common.actions.gotIt")}
            </Button>
         </DialogActions>
      </AppDialog>
   );
}

CreateLeadResultModal.propTypes = {
   open: PropTypes.bool.isRequired,
   type: PropTypes.oneOf(['success', 'error']),
   title: PropTypes.string.isRequired,
   message: PropTypes.string.isRequired,
   onClose: PropTypes.func.isRequired,
};
