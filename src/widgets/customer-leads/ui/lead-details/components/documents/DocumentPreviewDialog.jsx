import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса

import {
   Box,
   Button,
   DialogActions,
   DialogContent,
   DialogTitle,
   IconButton,
   Tooltip,
   Typography,
} from '@mui/material';
// MUI: Box, Button, DialogActions, DialogContent, DialogTitle, IconButton, Tooltip,
//    Typography — готовые элементы вёрстки
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined';
// Иконка DownloadOutlined из набора MUI
import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined';
// Иконка OpenInNewOutlined из набора MUI

import { DocumentPreview } from './DocumentPreview';
// DocumentPreview — дочерний компонент
import { AppDialog } from '../../../../../../shared/ui/AppDialog';
// AppDialog — дочерний компонент
import { openExternalLink } from '../../../../../../shared/lib/external-link';
// openExternalLink — из external-link
import { saveFileFromUrl } from '../../../../../../shared/lib/download-file';
// saveFileFromUrl — из download-file

/**
 * Диалоговое окно предпросмотра документа.
 *
 * @param {object} props
 * @param {object} [props.document]
 * @param {Function} props.onClose
 * @returns {JSX.Element}
 */
export function DocumentPreviewDialog({ document, onClose }) {
   const { t } = useTranslation();

   return (
      <AppDialog
         open={Boolean(document)}
         onClose={onClose}
         fullWidth
         maxWidth='lg'
         slotProps={{
            paper: {
               sx: {
                  borderRadius: 3,
                  width: 'min(1180px, calc(100vw - 32px))',
                  maxHeight: 'calc(100% - 32px)',
               },
            },
         }}
      >
         <DialogTitle>{document?.name || t("common.fields.document")}</DialogTitle>

         <DialogContent
            sx={{
               px: 2,
               pb: 2,
               overflow: 'hidden',
            }}
         >
            <Typography
               color='text.secondary'
               sx={{
                  fontSize: 13,
                  mb: 2,
               }}
            >
               {document?.context || t("common.empty.descriptionNotSpecified")}
            </Typography>

            <DocumentPreview document={document} />
         </DialogContent>

         <DialogActions
            sx={{
               px: 3,
               pb: 2,
               gap: 1,
               justifyContent: 'space-between',
            }}
         >
            <Box sx={{ display: 'flex', gap: 1 }}>
               {document?.fileUrl && document.fileUrl !== '#' && (
                  <>
                     <Tooltip title={t("common.actions.openInNewTab")}>
                        <IconButton
                           onClick={() => openExternalLink(document.fileUrl)}
                           aria-label={t("common.actions.openInNewTab")}
                        >
                           <OpenInNewOutlinedIcon />
                        </IconButton>
                     </Tooltip>

                     <Tooltip title={t("common.actions.download")}>
                        <IconButton
                           onClick={() =>
                              saveFileFromUrl(
                                 document.fileUrl,
                                 document.fileName || document.name,
                              )
                           }
                           aria-label={t("common.actions.download")}
                        >
                           <DownloadOutlinedIcon />
                        </IconButton>
                     </Tooltip>
                  </>
               )}
            </Box>

            <Button onClick={onClose}>{t("common.actions.close")}</Button>
         </DialogActions>
      </AppDialog>
   );
}

DocumentPreviewDialog.propTypes = {
   document: PropTypes.shape({
      name: PropTypes.string,
      context: PropTypes.string,
      fileName: PropTypes.string,
      fileUrl: PropTypes.string,
      fileType: PropTypes.string,
   }),
   onClose: PropTypes.func.isRequired,
};
