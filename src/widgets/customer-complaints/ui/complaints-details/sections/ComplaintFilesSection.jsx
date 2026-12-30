import { useState } from 'react';
// React: useState — локальное состояние, эффекты и мемоизация компонента
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { Box, IconButton, Link, Stack, Typography } from '@mui/material';
// MUI: Box, IconButton, Link, Stack, Typography — готовые элементы вёрстки
import DescriptionOutlined from '@mui/icons-material/DescriptionOutlined';
// Иконка DescriptionOutlined из набора MUI
import ImageOutlined from '@mui/icons-material/ImageOutlined';
// Иконка ImageOutlined из набора MUI
import PictureAsPdfOutlined from '@mui/icons-material/PictureAsPdfOutlined';
// Иконка PictureAsPdfOutlined из набора MUI
import VideocamOutlined from '@mui/icons-material/VideocamOutlined';
// Иконка VideocamOutlined из набора MUI
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined';
// Иконка VisibilityOutlined из набора MUI
import DownloadOutlined from '@mui/icons-material/DownloadOutlined';
// Иконка DownloadOutlined из набора MUI

import {
   isImageFileName,
   isPreviewableImageByName,
   isPreviewableVideoByName,
   isVideoFileName,
} from '../../../model/complaints.helpers';
// isImageFileName, isPreviewableImageByName, isPreviewableVideoByName, isVideoFileName —
//    из complaints.helpers

/**
 * Возвращает icon типа file.
 *
 * @param {string} name
 * @returns {*}
 */
function getFileTypeIcon(name) {
   if (isImageFileName(name)) {
      return <ImageOutlined fontSize="small" />;
   }

   if (isVideoFileName(name)) {
      return <VideocamOutlined fontSize="small" />;
   }

   if (name?.toLowerCase().endsWith('.pdf')) {
      return <PictureAsPdfOutlined fontSize="small" />;
   }

   return <DescriptionOutlined fontSize="small" />;
}

// Already-uploaded files only ever come back as { index, name, url } — no
// mime type or size — so icon/preview eligibility goes off the file
// extension here, unlike ComplaintAttachmentsField's pending (local File)
// rows, which still have a real mime type to work with.
/**
 * Строка файла.
 *
 * @param {object} props
 * @param {object} props.file
 * @returns {JSX.Element}
 */
function FileRow({ file }) {
   const { t } = useTranslation();

   const [isPreviewOpen, setIsPreviewOpen] = useState(false);

   const canPreview =
      isPreviewableImageByName(file.name) || isPreviewableVideoByName(file.name);

   return (
      <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, p: 1.25 }}>
         <Stack direction="row" alignItems="center" spacing={1.25}>
            {getFileTypeIcon(file.name)}

            <Box sx={{ minWidth: 0, flex: 1 }}>
               <Typography noWrap fontSize={13} fontWeight={600}>
                  {file.name}
               </Typography>
            </Box>

            {canPreview && (
               <IconButton
                  size="small"
                  onClick={() => setIsPreviewOpen((prev) => !prev)}
                  aria-label={t("common.actions.preview")}
               >
                  <VisibilityOutlined fontSize="small" />
               </IconButton>
            )}

            <IconButton
               size="small"
               component={Link}
               href={file.url}
               download={file.name}
               aria-label={t("common.actions.download")}
            >
               <DownloadOutlined fontSize="small" />
            </IconButton>
         </Stack>

         {isPreviewOpen && isImageFileName(file.name) && (
            <Box
               component="img"
               src={file.url}
               alt={file.name}
               sx={{ mt: 1, maxWidth: '100%', maxHeight: 220, borderRadius: 1 }}
            />
         )}

         {isPreviewOpen && isVideoFileName(file.name) && (
            <Box
               component="video"
               src={file.url}
               controls
               sx={{ mt: 1, maxWidth: '100%', maxHeight: 220, borderRadius: 1 }}
            />
         )}
      </Box>
   );
}

FileRow.propTypes = {
   file: PropTypes.shape({
      index: PropTypes.number,
      url: PropTypes.string,
      name: PropTypes.string,
   }).isRequired,
};

/**
 * Секция претензии.
 *
 * @param {object} props
 * @param {Array} [props.files]
 * @returns {JSX.Element}
 */
export function ComplaintFilesSection({ files }) {
   const { t } = useTranslation();

   if (!files || files.length === 0) {
      return null;
   }

   return (
      <Box>
         <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 0.75 }}>
            {t("common.fields.files")}
         </Typography>

         <Stack spacing={1}>
            {files.map((file) => (
               <FileRow key={file.index} file={file} />
            ))}
         </Stack>
      </Box>
   );
}

ComplaintFilesSection.propTypes = {
   files: PropTypes.array,
};
