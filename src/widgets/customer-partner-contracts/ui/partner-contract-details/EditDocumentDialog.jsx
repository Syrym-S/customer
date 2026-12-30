import { useEffect, useState } from 'react';
// React: useEffect, useState — локальное состояние, эффекты и мемоизация компонента
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { useTranslation } from 'react-i18next';
// react-i18next: useTranslation — перевод подписей интерфейса
import {
   Alert,
   Button,
   DialogActions,
   DialogContent,
   DialogTitle,
   Stack,
   Typography,
} from '@mui/material';
// MUI: Alert, Button, DialogActions, DialogContent, DialogTitle, Stack, Typography —
//    готовые элементы вёрстки
import FileUploadOutlinedIcon from '@mui/icons-material/FileUploadOutlined';
// Иконка FileUploadOutlined из набора MUI

import { AppDialog } from '../../../../shared/ui/AppDialog';
// AppDialog — дочерний компонент
import { DialogCloseButton } from '../../../../shared/ui/DialogCloseButton';
// DialogCloseButton — дочерний компонент
import {
   PARTNER_CONTRACT_FILE_ACCEPT,
   PARTNER_CONTRACT_FILE_MAX_SIZE_MB,
   formatFileSize,
   isPartnerContractSignable,
   validatePartnerContractFile,
} from '../../model/partner-contracts.helpers';
// PARTNER_CONTRACT_FILE_ACCEPT, PARTNER_CONTRACT_FILE_MAX_SIZE_MB, formatFileSize,
//    isPartnerContractSignable, validatePartnerContractFile — из partner-contracts.helpers

/**
 * Диалоговое окно документа.
 *
 * @param {object} props
 * @param {boolean} props.open
 * @param {object} [props.contract]
 * @param {boolean} [props.busy]
 * @param {string} [props.error]
 * @param {Function} props.onClose
 * @param {Function} props.onSave
 * @returns {JSX.Element}
 */
export function EditDocumentDialog({ open, contract, busy, error, onClose, onSave }) {
   const { t } = useTranslation();

   const [file, setFile] = useState(null);
   const [fileError, setFileError] = useState('');

   useEffect(() => {
      if (open) {
         setFile(null);
         setFileError('');
      }
   }, [open]);

   function handleFileSelected(event) {
      const selectedFile = event.target.files?.[0];

      event.target.value = '';

      if (!selectedFile) {
         return;
      }

      const validationError = validatePartnerContractFile(selectedFile);

      if (validationError) {
         setFileError(validationError);
         setFile(null);
         return;
      }

      setFileError('');
      setFile(selectedFile);
   }

   function handleClose() {
      if (document.activeElement instanceof HTMLElement) {
         document.activeElement.blur();
      }

      onClose();
   }

   async function handleSave() {
      const validationError = validatePartnerContractFile(file);

      if (validationError) {
         setFileError(validationError);
         return;
      }

      const succeeded = await onSave({ file });

      if (succeeded) {
         setFile(null);
      }
   }

   return (
      <AppDialog
         open={open}
         onClose={busy ? undefined : handleClose}
         maxWidth="xs"
         fullWidth
      >
         <DialogCloseButton onClick={handleClose} disabled={busy} />

         <DialogTitle sx={{ pr: 7 }}>{t('partnerContracts.edit.title')}</DialogTitle>

         <DialogContent>
            <Stack spacing={2}>
               <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
                  {file
                     ? `${file.name} · ${formatFileSize(file.size)}`
                     : t('partnerContracts.edit.hint')}
               </Typography>

               <Button
                  variant="outlined"
                  component="label"
                  startIcon={<FileUploadOutlinedIcon />}
                  disabled={busy}
                  sx={{ alignSelf: 'flex-start' }}
               >
                  {t('partnerContracts.upload.selectFile')}

                  <input
                     type="file"
                     hidden
                     accept={PARTNER_CONTRACT_FILE_ACCEPT}
                     onChange={handleFileSelected}
                  />
               </Button>

               {(fileError || error) && (
                  <Alert severity="error">{fileError || error}</Alert>
               )}

               {file && (
                  <Alert severity="warning">
                     {t(
                        isPartnerContractSignable(contract)
                           ? 'partnerContracts.resend.questionWithFileSignable'
                           : 'partnerContracts.resend.questionWithFile',
                        { name: file.name },
                     )}
                  </Alert>
               )}

               <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
                  {t('partnerContracts.upload.limits', {
                     size: PARTNER_CONTRACT_FILE_MAX_SIZE_MB,
                  })}
               </Typography>
            </Stack>
         </DialogContent>

         <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button
               variant="contained"
               onClick={handleSave}
               disabled={busy || !file}
            >
               {busy ? t('common.actions.saving') : t('common.actions.save')}
            </Button>
         </DialogActions>
      </AppDialog>
   );
}

EditDocumentDialog.propTypes = {
   open: PropTypes.bool.isRequired,
   contract: PropTypes.object,
   busy: PropTypes.bool,
   error: PropTypes.string,
   onClose: PropTypes.func.isRequired,
   onSave: PropTypes.func.isRequired,
};
