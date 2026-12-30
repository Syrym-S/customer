import { useState } from 'react';
// React: useState — локальное состояние, эффекты и мемоизация компонента
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { Alert, Box, Button, Stack, Typography } from '@mui/material';
// MUI: Alert, Box, Button, Stack, Typography — готовые элементы вёрстки
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
// Иконка DescriptionOutlined из набора MUI
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
// Иконка OpenInNewRounded из набора MUI
import { useTranslation } from 'react-i18next';
// react-i18next: useTranslation — перевод подписей интерфейса

import { isNative } from '../../../../shared/config/platform';
// isNative — из platform
import { saveFileFromUrl } from '../../../../shared/lib/download-file';
// saveFileFromUrl — из download-file

/**
 * Компонент документа.
 *
 * @param {object} props
 * @param {string} props.text
 * @returns {JSX.Element}
 */
export function DocumentPlaceholder({ text }) {
   return (
      <Box
         sx={(theme) => ({
            flex: 1,
            minHeight: { xs: 240, md: 360 },
            border: '1px dashed',
            borderColor: 'divider',
            borderRadius: `${theme.radius.md}px`,
            backgroundColor: 'grey.50',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            p: 3,
         })}
      >
         <Typography color="text.secondary" sx={{ fontSize: 14 }}>
            {text}
         </Typography>
      </Box>
   );
}

DocumentPlaceholder.propTypes = {
   text: PropTypes.string.isRequired,
};

/**
 * Карточка документа.
 *
 * @param {object} props
 * @param {string} props.src
 * @param {string} [props.title]
 * @returns {JSX.Element}
 */
function NativeDocumentCard({ src, title }) {
   const { t } = useTranslation();

   const [isOpening, setIsOpening] = useState(false);
   const [openError, setOpenError] = useState('');

   async function handleOpen() {
      try {
         setIsOpening(true);
         setOpenError('');

         await saveFileFromUrl(src, title);
      } catch {
         setOpenError(t('partnerContracts.document.openFailed'));
      } finally {
         setIsOpening(false);
      }
   }

   return (
      <Box
         sx={(theme) => ({
            flex: 1,
            minHeight: { xs: 220, md: 320 },
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: `${theme.radius.md}px`,
            backgroundColor: 'grey.50',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            p: 3,
         })}
      >
         <Stack spacing={1.5} sx={{ alignItems: 'center', textAlign: 'center' }}>
            <Box
               sx={(theme) => ({
                  width: 48,
                  height: 48,
                  borderRadius: `${theme.radius.md}px`,
                  backgroundColor: 'rgba(24, 87, 196, 0.08)',
                  color: 'primary.main',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
               })}
            >
               <DescriptionOutlinedIcon />
            </Box>

            <Typography sx={{ fontSize: 14, fontWeight: 600, overflowWrap: 'anywhere' }}>
               {title}
            </Typography>

            {openError && <Alert severity="error">{openError}</Alert>}

            <Button
               variant="contained"
               size="small"
               startIcon={<OpenInNewRoundedIcon />}
               disabled={isOpening}
               onClick={handleOpen}
            >
               {isOpening
                  ? t('partnerContracts.document.opening')
                  : t('partnerContracts.document.openAction')}
            </Button>
         </Stack>
      </Box>
   );
}

NativeDocumentCard.propTypes = {
   src: PropTypes.string.isRequired,
   title: PropTypes.string,
};

/**
 * Компонент документа.
 *
 * @param {object} props
 * @param {string} props.src
 * @param {string} [props.title]
 * @returns {JSX.Element}
 */
export function DocumentFrame({ src, title }) {
   if (isNative) {
      return <NativeDocumentCard src={src} title={title} />;
   }

   return (
      <Box
         sx={(theme) => ({
            flex: 1,
            minHeight: { xs: 360, md: 0 },
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: `${theme.radius.md}px`,
            overflow: 'hidden',
            backgroundColor: 'grey.100',
         })}
      >
         <Box
            component="iframe"
            src={`${src}#view=FitH`}
            title={title}
            sx={{
               display: 'block',
               width: '100%',
               height: '100%',
               minHeight: { xs: 360, md: 420 },
               border: 0,
            }}
         />
      </Box>
   );
}

DocumentFrame.propTypes = {
   src: PropTypes.string.isRequired,
   title: PropTypes.string,
};
