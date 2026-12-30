import { useEffect, useState } from 'react';
// React: useEffect, useState — локальное состояние, эффекты и мемоизация компонента
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { useTranslation } from 'react-i18next';
// react-i18next: useTranslation — перевод подписей интерфейса
import {
   Alert,
   Box,
   Button,
   Stack,
   Switch,
   TextField,
   Typography,
} from '@mui/material';
// MUI: Alert, Box, Button, Stack, Switch, TextField, Typography — готовые элементы вёрстки
import FileUploadOutlinedIcon from '@mui/icons-material/FileUploadOutlined';
// Иконка FileUploadOutlined из набора MUI

import { DocumentFrame, DocumentPlaceholder } from './DocumentFrame';
// DocumentFrame, DocumentPlaceholder — из DocumentFrame
import {
   PARTNER_CONTRACT_FILE_ACCEPT,
   PARTNER_CONTRACT_FILE_MAX_SIZE_MB,
   PARTNER_CONTRACT_TITLE_MAX_LENGTH,
   formatFileSize,
   validatePartnerContractFile,
} from '../../model/partner-contracts.helpers';
// PARTNER_CONTRACT_FILE_ACCEPT, PARTNER_CONTRACT_FILE_MAX_SIZE_MB,
//    PARTNER_CONTRACT_TITLE_MAX_LENGTH, formatFileSize, validatePartnerContractFile — из
//    partner-contracts.helpers

/**
 * Колонка документа.
 *
 * @param {object} props
 * @param {string} props.title
 * @param {string} [props.titleError]
 * @param {File} [props.file]
 * @param {boolean} [props.disabled]
 * @param {string} [props.fileError]
 * @param {boolean} [props.signWithEds]
 * @param {Function} props.onTitleChange
 * @param {Function} props.onFileChange
 * @param {Function} props.onSignWithEdsChange
 * @returns {JSX.Element}
 */
export function CreateDocumentColumn({
   title,
   titleError,
   file,
   disabled,
   fileError,
   signWithEds,
   onTitleChange,
   onFileChange,
   onSignWithEdsChange,
}) {
   const { t } = useTranslation();

   const [previewUrl, setPreviewUrl] = useState(null);
   const [localError, setLocalError] = useState('');

   useEffect(() => {
      if (!file) {
         setPreviewUrl(null);
         return undefined;
      }

      const url = URL.createObjectURL(file);

      setPreviewUrl(url);

      return () => {
         URL.revokeObjectURL(url);
      };
   }, [file]);

   function handleFileSelected(event) {
      const selectedFile = event.target.files?.[0];

      event.target.value = '';

      if (!selectedFile) {
         return;
      }

      const validationError = validatePartnerContractFile(selectedFile);

      if (validationError) {
         setLocalError(validationError);
         onFileChange(null);
         return;
      }

      setLocalError('');
      onFileChange(selectedFile);
   }

   return (
      <Stack spacing={2} sx={{ height: '100%', minHeight: 0 }}>
         <TextField
            label={t('partnerContracts.create.titleLabel')}
            placeholder={t('partnerContracts.create.titlePlaceholder')}
            value={title}
            onChange={(event) => onTitleChange(event.target.value)}
            disabled={disabled}
            required
            fullWidth
            size="small"
            error={Boolean(titleError)}
            helperText={titleError || t('partnerContracts.create.titleHint')}
            slotProps={{
               htmlInput: { maxLength: PARTNER_CONTRACT_TITLE_MAX_LENGTH },
            }}
         />

         <Box
            sx={{
               display: 'flex',
               alignItems: 'flex-start',
               justifyContent: 'space-between',
               gap: 2,
               flexWrap: 'wrap',
            }}
         >
            <Stack spacing={0.25} sx={{ minWidth: 0 }}>
               <Typography sx={{ fontSize: 15, fontWeight: 600 }}>
                  {t('common.fields.document')}
               </Typography>

               <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
                  {file
                     ? `${file.name} · ${formatFileSize(file.size)}`
                     : t('partnerContracts.create.documentHint')}
               </Typography>
            </Stack>

            <Button
               variant="contained"
               size="small"
               component="label"
               startIcon={<FileUploadOutlinedIcon />}
               disabled={disabled}
               sx={{ flexShrink: 0 }}
            >
               {t('partnerContracts.upload.action')}

               <input
                  type="file"
                  hidden
                  accept={PARTNER_CONTRACT_FILE_ACCEPT}
                  onChange={handleFileSelected}
               />
            </Button>
         </Box>

         <Box
            sx={{
               display: 'flex',
               alignItems: 'center',
               justifyContent: 'space-between',
               gap: 2,
            }}
         >
            <Typography sx={{ fontSize: 13, fontWeight: 500, minWidth: 0 }}>
               {t('partnerContracts.create.edsSigning')}
            </Typography>

            <Switch
               size="small"
               checked={Boolean(signWithEds)}
               disabled={disabled}
               onChange={(event) => onSignWithEdsChange(event.target.checked)}
               inputProps={{ 'aria-label': t('partnerContracts.create.edsSigning') }}
               sx={{ flexShrink: 0 }}
            />
         </Box>

         {(localError || fileError) && (
            <Alert severity="error">{localError || fileError}</Alert>
         )}

         {previewUrl ? (
            <DocumentFrame src={previewUrl} title={file?.name} />
         ) : (
            <DocumentPlaceholder text={t('partnerContracts.create.documentPlaceholder')} />
         )}

         <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
            {t('partnerContracts.upload.limits', {
               size: PARTNER_CONTRACT_FILE_MAX_SIZE_MB,
            })}
         </Typography>
      </Stack>
   );
}

CreateDocumentColumn.propTypes = {
   title: PropTypes.string.isRequired,
   titleError: PropTypes.string,
   file: PropTypes.instanceOf(File),
   disabled: PropTypes.bool,
   fileError: PropTypes.string,
   signWithEds: PropTypes.bool,
   onTitleChange: PropTypes.func.isRequired,
   onFileChange: PropTypes.func.isRequired,
   onSignWithEdsChange: PropTypes.func.isRequired,
};
