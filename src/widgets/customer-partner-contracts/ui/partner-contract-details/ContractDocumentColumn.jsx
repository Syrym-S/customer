import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { Alert, Box, Button, Skeleton, Stack, Tooltip, Typography } from '@mui/material';
import FileUploadOutlinedIcon from '@mui/icons-material/FileUploadOutlined';

import { DocumentFrame, DocumentPlaceholder } from './DocumentFrame';
import { ConfirmActionDialog } from './ConfirmActionDialog';
import { fetchPartnerContractFile } from '../../api/partner-contracts.api';
import {
   PARTNER_CONTRACT_ACTION,
   PARTNER_CONTRACT_FILE_ACCEPT,
   PARTNER_CONTRACT_FILE_MAX_SIZE_MB,
   canResendPartnerContract,
   formatDateTime,
   isPartnerContractSignable,
   getPartnerContractId,
   getPartnerContractName,
   validatePartnerContractFile,
} from '../../model/partner-contracts.helpers';

export function ContractDocumentColumn({ contract, loading, pendingAction, onResend }) {
   const { t } = useTranslation();

   const contractId = getPartnerContractId(contract);
   const contractName = contract?.name;

   const [fileUrl, setFileUrl] = useState(null);
   const [isFileLoading, setIsFileLoading] = useState(false);
   const [fileLoadError, setFileLoadError] = useState('');

   const [selectedFile, setSelectedFile] = useState(null);
   const [fileError, setFileError] = useState('');
   const [isResendOpen, setIsResendOpen] = useState(false);

   useEffect(() => {
      if (!contractId) {
         setFileUrl(null);
         return undefined;
      }

      let isCancelled = false;
      let objectUrl = null;

      async function loadFile() {
         try {
            setIsFileLoading(true);
            setFileLoadError('');

            const blob = await fetchPartnerContractFile(contractId);

            if (isCancelled) {
               return;
            }

            objectUrl = URL.createObjectURL(blob);
            setFileUrl(objectUrl);
         } catch (error) {
            if (!isCancelled) {
               setFileUrl(null);
               setFileLoadError(
                  error.response?.data?.message ||
                     error.message ||
                     t('partnerContracts.document.loadFailed'),
               );
            }
         } finally {
            if (!isCancelled) {
               setIsFileLoading(false);
            }
         }
      }

      loadFile();

      return () => {
         isCancelled = true;

         if (objectUrl) {
            URL.revokeObjectURL(objectUrl);
         }
      };
   }, [contractId, contractName, t]);

   const canResend = canResendPartnerContract(contract);
   const isBusy = Boolean(pendingAction);
   const isResending = pendingAction === PARTNER_CONTRACT_ACTION.RESEND;

   function handleFileSelected(event) {
      const file = event.target.files?.[0];

      event.target.value = '';

      if (!file) {
         return;
      }

      const validationError = validatePartnerContractFile(file);

      if (validationError) {
         setFileError(validationError);
         setSelectedFile(null);
         return;
      }

      setFileError('');
      setSelectedFile(file);
      setIsResendOpen(true);
   }

   function handleCloseResend() {
      if (document.activeElement instanceof HTMLElement) {
         document.activeElement.blur();
      }

      setIsResendOpen(false);
      setSelectedFile(null);
   }

   async function handleConfirmResend() {
      const succeeded = await onResend({ file: selectedFile });

      if (succeeded) {
         setIsResendOpen(false);
         setSelectedFile(null);
      }
   }

   const uploadButton = (
      <Button
         variant="contained"
         size="small"
         component={canResend ? 'label' : 'button'}
         startIcon={<FileUploadOutlinedIcon />}
         disabled={!canResend || isBusy}
         sx={{ flexShrink: 0 }}
      >
         {isResending
            ? t('partnerContracts.upload.uploading')
            : t('partnerContracts.upload.action')}

         {canResend && (
            <input
               type="file"
               hidden
               accept={PARTNER_CONTRACT_FILE_ACCEPT}
               onChange={handleFileSelected}
            />
         )}
      </Button>
   );

   return (
      <Stack spacing={2} sx={{ height: '100%', minHeight: 0 }}>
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

               <Typography
                  sx={{ fontSize: 13, color: 'text.secondary', overflowWrap: 'anywhere' }}
               >
                  {contract
                     ? `${getPartnerContractName(contract)} · ${formatDateTime(
                          contract.created_at,
                       )}`
                     : t('partnerContracts.document.empty')}
               </Typography>
            </Stack>

            {canResend ? (
               uploadButton
            ) : (
               <Tooltip title={t('partnerContracts.upload.resendOnly')}>
                  <Box sx={{ flexShrink: 0 }}>{uploadButton}</Box>
               </Tooltip>
            )}
         </Box>

         {(fileError || fileLoadError) && (
            <Alert severity={fileError ? 'error' : 'warning'}>
               {fileError || fileLoadError}
            </Alert>
         )}

         {(loading || isFileLoading) && !fileUrl ? (
            <Skeleton
               variant="rounded"
               sx={(theme) => ({
                  flex: 1,
                  minHeight: 360,
                  borderRadius: `${theme.radius.md}px`,
               })}
            />
         ) : fileUrl ? (
            <DocumentFrame src={fileUrl} title={getPartnerContractName(contract)} />
         ) : (
            <DocumentPlaceholder
               text={
                  contract
                     ? t('common.filePreview.noFile')
                     : t('partnerContracts.document.empty')
               }
            />
         )}

         <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
            {t('partnerContracts.upload.limits', {
               size: PARTNER_CONTRACT_FILE_MAX_SIZE_MB,
            })}
         </Typography>

         <ConfirmActionDialog
            open={isResendOpen}
            busy={isBusy}
            title={t('partnerContracts.resend.title')}
            question={t(
               isPartnerContractSignable(contract)
                  ? 'partnerContracts.resend.questionWithFileSignable'
                  : 'partnerContracts.resend.questionWithFile',
               { name: selectedFile?.name },
            )}
            confirmLabel={t('common.actions.send')}
            onClose={handleCloseResend}
            onConfirm={handleConfirmResend}
         />
      </Stack>
   );
}

ContractDocumentColumn.propTypes = {
   contract: PropTypes.object,
   loading: PropTypes.bool,
   pendingAction: PropTypes.string,
   onResend: PropTypes.func.isRequired,
};
