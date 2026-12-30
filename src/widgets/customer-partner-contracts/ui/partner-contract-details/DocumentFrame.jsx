import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { Box, Typography } from '@mui/material';
// MUI: Box, Typography — готовые элементы вёрстки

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
 * Компонент документа.
 *
 * @param {object} props
 * @param {string} props.src
 * @param {string} [props.title]
 * @returns {JSX.Element}
 */
export function DocumentFrame({ src, title }) {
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
