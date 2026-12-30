import { useEffect, useState } from 'react';
// React: useEffect, useState — локальное состояние, эффекты и мемоизация компонента
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { useTranslation } from 'react-i18next';
// react-i18next: useTranslation — перевод подписей интерфейса
import { Alert, Box, Button, Skeleton, Stack, Tooltip, Typography } from '@mui/material';
// MUI: Alert, Box, Button, Skeleton, Stack, Tooltip, Typography — готовые элементы вёрстки
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined';
// Иконка DownloadOutlined из набора MUI
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
// Иконка EditOutlined из набора MUI

import { DocumentFrame, DocumentPlaceholder } from './DocumentFrame';
// DocumentFrame, DocumentPlaceholder — из DocumentFrame
import { EditDocumentDialog } from './EditDocumentDialog';
// EditDocumentDialog — дочерний компонент
import { fetchPartnerContractFile } from '../../api/partner-contracts.api';
// fetchPartnerContractFile — запросы к API
import { saveFileFromUrl } from '../../../../shared/lib/download-file';
// saveFileFromUrl — из download-file
import {
   PARTNER_CONTRACT_ACTION,
   PARTNER_CONTRACT_FILE_MAX_SIZE_MB,
   canResendPartnerContract,
   formatDateTime,
   getPartnerContractId,
   getPartnerContractFileName,
   getPartnerContractName,
   getPartnerContractTitle,
} from '../../model/partner-contracts.helpers';
// PARTNER_CONTRACT_ACTION, PARTNER_CONTRACT_FILE_MAX_SIZE_MB, canResendPartnerContract,
//    formatDateTime, getPartnerContractId, getPartnerContractFileName,
//    getPartnerContractName, getPartnerContractTitle — из partner-contracts.helpers

/**
 * Колонка документа договора.
 *
 * @param {object} props
 * @param {object} [props.contract]
 * @param {boolean} [props.loading]
 * @param {string} [props.pendingAction]
 * @param {string} [props.actionError]
 * @param {Function} props.onResend
 * @returns {JSX.Element}
 */
export function ContractDocumentColumn({
   contract,
   loading,
   pendingAction,
   actionError,
   onResend,
}) {
   const { t } = useTranslation();

   const contractId = getPartnerContractId(contract);
   const contractName = contract?.name;

   const [fileUrl, setFileUrl] = useState(null);
   const [isFileLoading, setIsFileLoading] = useState(false);
   const [fileLoadError, setFileLoadError] = useState('');

   const [isDownloading, setIsDownloading] = useState(false);
   const [downloadError, setDownloadError] = useState('');

   const [isEditOpen, setIsEditOpen] = useState(false);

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

   async function handleDownload() {
      if (!fileUrl) {
         return;
      }

      try {
         setIsDownloading(true);
         setDownloadError('');

         await saveFileFromUrl(fileUrl, getPartnerContractFileName(contract));
      } catch {
         setDownloadError(t('partnerContracts.document.downloadFailed'));
      } finally {
         setIsDownloading(false);
      }
   }

   function handleCloseEdit() {
      if (document.activeElement instanceof HTMLElement) {
         document.activeElement.blur();
      }

      setIsEditOpen(false);
   }

   async function handleSaveEdit({ file }) {
      const succeeded = await onResend({ file });

      if (succeeded) {
         setIsEditOpen(false);
      }

      return succeeded;
   }

   const editButton = (
      <Button
         variant="outlined"
         size="small"
         startIcon={<EditOutlinedIcon />}
         disabled={!canResend || isBusy}
         onClick={() => setIsEditOpen(true)}
         sx={{ flexShrink: 0 }}
      >
         {isResending ? t('common.actions.saving') : t('partnerContracts.edit.action')}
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
               <Typography
                  sx={{ fontSize: 15, fontWeight: 600, overflowWrap: 'anywhere' }}
               >
                  {contract
                     ? getPartnerContractTitle(contract)
                     : t('common.fields.document')}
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

            <Stack direction="row" spacing={1} sx={{ flexShrink: 0 }}>
               {canResend ? (
                  editButton
               ) : (
                  <Tooltip title={t('partnerContracts.upload.resendOnly')}>
                     <Box sx={{ flexShrink: 0 }}>{editButton}</Box>
                  </Tooltip>
               )}

               <Button
                  variant="contained"
                  size="small"
                  startIcon={<DownloadOutlinedIcon />}
                  disabled={!fileUrl || isDownloading}
                  onClick={handleDownload}
                  sx={{ flexShrink: 0 }}
               >
                  {isDownloading
                     ? t('partnerContracts.document.downloading')
                     : t('common.actions.download')}
               </Button>
            </Stack>
         </Box>

         {downloadError && <Alert severity="error">{downloadError}</Alert>}

         {fileLoadError && <Alert severity="warning">{fileLoadError}</Alert>}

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
            <DocumentFrame src={fileUrl} title={getPartnerContractTitle(contract)} />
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

         <EditDocumentDialog
            open={isEditOpen}
            contract={contract}
            busy={isBusy}
            error={actionError}
            onClose={handleCloseEdit}
            onSave={handleSaveEdit}
         />
      </Stack>
   );
}

ContractDocumentColumn.propTypes = {
   contract: PropTypes.object,
   loading: PropTypes.bool,
   pendingAction: PropTypes.string,
   actionError: PropTypes.string,
   onResend: PropTypes.func.isRequired,
};
