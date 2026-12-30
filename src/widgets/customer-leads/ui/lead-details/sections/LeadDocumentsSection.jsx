import { useState } from 'react';
// React: useState — локальное состояние, эффекты и мемоизация компонента
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов

import {
   Alert,
   Box,
   Button,
   Stack,
   TextField,
   Typography,
} from '@mui/material';
// MUI: Alert, Box, Button, Stack, TextField, Typography — готовые элементы вёрстки
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
// Иконка DescriptionOutlined из набора MUI
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';
// Иконка UploadFileOutlined из набора MUI

import { DetailSection } from '../components/DetailSection';
// DetailSection — дочерний компонент
import { LeadDocumentCard } from '../components/documents/LeadDocumentCard';
// LeadDocumentCard — дочерний компонент
import { DocumentPreviewDialog } from '../components/documents/DocumentPreviewDialog';
// DocumentPreviewDialog — дочерний компонент
import {
   isFinishedLead,
   isCancelledLead,
   isEmergencyLead,
   isFinishedEmergencyLead,
} from '../../../model/lead.helpers';
// isFinishedLead, isCancelledLead, isEmergencyLead, isFinishedEmergencyLead — из
//    lead.helpers

/**
 * Секция документов заказа.
 *
 * @param {object} props
 * @param {object} [props.lead]
 * @param {object[]} props.documents
 * @param {Function} props.onAddDocument
 * @param {Function} props.onDeleteDocument
 * @param {boolean} [props.isUploading=false]
 * @param {string} [props.uploadError='']
 * @param {Array<string|number>} [props.deletingDocumentIds=[]]
 * @returns {JSX.Element}
 */
export function LeadDocumentsSection({
   lead,
   documents,
   onAddDocument,
   onDeleteDocument,
   isUploading = false,
   uploadError = '',
   deletingDocumentIds = [],
}) {
   const { t } = useTranslation();

   const canManageDocuments =
      !isFinishedLead(lead) &&
      !isCancelledLead(lead) &&
      !isEmergencyLead(lead) &&
      !isFinishedEmergencyLead(lead);
   const [selectedDocument, setSelectedDocument] = useState(null);
   const [selectedFileName, setSelectedFileName] = useState('');

   function handleFileChange(event) {
      const file = event.target.files?.[0];

      setSelectedFileName(file?.name || '');
   }

   async function handleSubmit(event) {
      event.preventDefault();

      const form = event.currentTarget;
      const formData = new FormData(event.currentTarget);
      const file = formData.get('file');

      if (!file || !file.name || isUploading) {
         return;
      }

      await onAddDocument({
         name: formData.get('name'),
         context: formData.get('context'),
         file,
      });

      setSelectedFileName('');
      form.reset();
   }

   return (
      <DetailSection icon={<DescriptionOutlinedIcon />} title={t("common.fields.documents")}>
         <Stack spacing={2}>
            {canManageDocuments && (
               <Box
                  component='form'
                  onSubmit={handleSubmit}
                  sx={{
                     display: 'grid',
                     gridTemplateColumns: {
                        xs: '1fr',
                        md: '1fr 1fr auto',
                     },
                     gap: 1,
                     alignItems: 'flex-start',
                  }}
               >
                  <TextField
                     name='name'
                     label={t("common.fields.documentName")}
                     size='small'
                     fullWidth
                  />

                  <TextField
                     name='context'
                     label={t("common.fields.description")}
                     size='small'
                     fullWidth
                  />

                  <Box>
                     <Button
                        component='label'
                        variant={selectedFileName ? 'contained' : 'outlined'}
                        startIcon={<UploadFileOutlinedIcon />}
                        sx={{
                           minHeight: 40,
                           width: {
                              xs: '100%',
                              md: 'auto',
                           },
                        }}
                     >
                        {selectedFileName ? t("common.documents.fileSelected") : t("common.fields.file")}

                        <input
                           name='file'
                           type='file'
                           hidden
                           accept='.pdf,.xls,.xlsx,.jpg,.jpeg,.png,.mp4,.mpeg,.mov,.avi,.mkv,application/pdf,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,image/jpeg,image/png,video/mp4,video/mpeg,video/quicktime,video/x-msvideo,video/x-matroska'
                           onChange={handleFileChange}
                        />
                     </Button>

                     {selectedFileName && (
                        <Typography
                           sx={{
                              mt: 0.5,
                              fontSize: 11,
                              lineHeight: 1.3,
                              color: 'text.secondary',
                              maxWidth: {
                                 xs: '100%',
                                 md: 180,
                              },
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                           }}
                           title={selectedFileName}
                        >
                           {selectedFileName}
                        </Typography>
                     )}
                  </Box>

                  <Button
                     type='submit'
                     variant='contained'
                     disabled={isUploading}
                     sx={{
                        gridColumn: {
                           xs: '1',
                           md: '1 / -1',
                        },
                        justifySelf: 'flex-start',
                     }}
                  >
                     {isUploading ? t("common.actions.adding") : t("common.documents.add")}
                  </Button>
               </Box>
            )}

            {uploadError && <Alert severity='error'>{uploadError}</Alert>}

            {documents.length === 0 ? (
               <Typography color='text.secondary' fontSize={14}>
                  {t("common.documents.empty")}
               </Typography>
            ) : (
               <Stack spacing={1}>
                  {documents.map((document) => (
                     <LeadDocumentCard
                        key={document.id}
                        document={document}
                        onOpen={setSelectedDocument}
                        onDelete={onDeleteDocument}
                        isDeleting={deletingDocumentIds.includes(document.id)}
                        canDelete={canManageDocuments}
                     />
                  ))}
               </Stack>
            )}
         </Stack>

         <DocumentPreviewDialog
            document={selectedDocument}
            onClose={() => setSelectedDocument(null)}
         />
      </DetailSection>
   );
}

LeadDocumentsSection.propTypes = {
   lead: PropTypes.shape({
      status: PropTypes.string,
   }),
   documents: PropTypes.arrayOf(
      PropTypes.shape({
         id: PropTypes.string.isRequired,
         name: PropTypes.string,
         context: PropTypes.string,
         fileName: PropTypes.string,
         fileUrl: PropTypes.string,
         fileType: PropTypes.string,
      }),
   ).isRequired,
   onAddDocument: PropTypes.func.isRequired,
   onDeleteDocument: PropTypes.func.isRequired,
   isUploading: PropTypes.bool,
   uploadError: PropTypes.string,
   deletingDocumentIds: PropTypes.arrayOf(
      PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
   ),
};
