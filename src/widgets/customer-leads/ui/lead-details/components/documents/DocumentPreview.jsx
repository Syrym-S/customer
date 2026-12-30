import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса

import { Box, Typography } from '@mui/material';
// MUI: Box, Typography — готовые элементы вёрстки

/**
 * Проверяет документа pdf.
 *
 * @param {*} document
 * @returns {*}
 */
function isPdfDocument(document) {
   const fileType = document?.fileType || '';
   const fileName = document?.fileName || '';

   return (
      fileType === 'application/pdf' || fileName.toLowerCase().endsWith('.pdf')
   );
}

/**
 * Проверяет документа image.
 *
 * @param {*} document
 * @returns {*}
 */
function isImageDocument(document) {
   const fileType = document?.fileType || '';
   const fileName = document?.fileName?.toLowerCase() || '';

   return (
      fileType.startsWith('image/') ||
      fileName.endsWith('.jpg') ||
      fileName.endsWith('.jpeg') ||
      fileName.endsWith('.png') ||
      fileName.endsWith('.webp')
   );
}

/**
 * Проверяет документа video.
 *
 * @param {*} document
 * @returns {*}
 */
function isVideoDocument(document) {
   const fileType = document?.fileType || '';
   const fileName = document?.fileName?.toLowerCase() || '';

   return (
      fileType.startsWith('video/') ||
      fileName.endsWith('.mp4') ||
      fileName.endsWith('.webm') ||
      fileName.endsWith('.mov') ||
      fileName.endsWith('.avi')
   );
}

/**
 * Проверяет url preview.
 *
 * @param {*} document
 * @returns {boolean}
 */
function hasPreviewUrl(document) {
   return Boolean(document?.fileUrl && document.fileUrl !== '#');
}

/**
 * Предпросмотр документа.
 *
 * @param {object} props
 * @param {object} [props.document]
 * @returns {JSX.Element}
 */
export function DocumentPreview({ document }) {
   const { t } = useTranslation();

   if (!document) {
      return null;
   }

   if (!hasPreviewUrl(document)) {
      return (
         <PreviewFallback text={t("common.filePreview.noFile")} />
      );
   }

   if (isPdfDocument(document)) {
      return (
         <Box
            sx={{
               height: {
                  xs: '70vh',
                  sm: '75vh',
               },
               border: '1px solid',
               borderColor: 'divider',
               borderRadius: 2,
               overflow: 'hidden',
               backgroundColor: 'grey.100',
            }}
         >
            <Box
               component='iframe'
               src={`${document.fileUrl}#view=FitH`}
               title={document.fileName || document.name || 'PDF preview'}
               sx={{
                  display: 'block',
                  width: '100%',
                  height: '100%',
                  border: 0,
               }}
            />
         </Box>
      );
   }

   if (isImageDocument(document)) {
      return (
         <Box
            sx={{
               maxHeight: '75vh',
               border: '1px solid',
               borderColor: 'divider',
               borderRadius: 2,
               overflow: 'auto',
               backgroundColor: 'grey.100',
               display: 'flex',
               justifyContent: 'center',
               p: 2,
            }}
         >
            <Box
               component='img'
               src={document.fileUrl}
               alt={document.name || document.fileName || t("common.fields.document")}
               sx={{
                  maxWidth: '100%',
                  height: 'auto',
                  display: 'block',
               }}
            />
         </Box>
      );
   }

   if (isVideoDocument(document)) {
      return (
         <Box
            sx={{
               maxHeight: '75vh',
               border: '1px solid',
               borderColor: 'divider',
               borderRadius: 2,
               overflow: 'hidden',
               backgroundColor: 'common.black',
            }}
         >
            <Box
               component='video'
               src={document.fileUrl}
               controls
               sx={{
                  display: 'block',
                  width: '100%',
                  maxHeight: '75vh',
               }}
            />
         </Box>
      );
   }

   return (
      <PreviewFallback text={t("common.filePreview.unsupported")} />
   );
}

/**
 * Компонент заглушки предпросмотра.
 *
 * @param {object} props
 * @param {string} props.text
 * @returns {JSX.Element}
 */
function PreviewFallback({ text }) {
   return (
      <Box
         sx={{
            minHeight: 260,
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 2,
            backgroundColor: 'grey.50',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            p: 3,
         }}
      >
         <Typography color='text.secondary' sx={{ fontSize: 14 }}>
            {text}
         </Typography>
      </Box>
   );
}

const documentPropType = PropTypes.shape({
   name: PropTypes.string,
   context: PropTypes.string,
   fileName: PropTypes.string,
   fileUrl: PropTypes.string,
   fileType: PropTypes.string,
});

DocumentPreview.propTypes = {
   document: documentPropType,
};

PreviewFallback.propTypes = {
   text: PropTypes.string.isRequired,
};
