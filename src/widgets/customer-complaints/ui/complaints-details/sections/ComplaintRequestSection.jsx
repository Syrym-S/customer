import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import { Box, Typography } from '@mui/material';
// MUI: Box, Typography — готовые элементы вёрстки

/**
 * Секция претензии.
 *
 * @param {object} props
 * @param {string} [props.request]
 * @returns {JSX.Element}
 */
export function ComplaintRequestSection({ request }) {
   const { t } = useTranslation();

   return (
      <Box>
         <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 0.75 }}>
            {t("complaints.create.subject")}
         </Typography>

         <Typography sx={{ whiteSpace: 'pre-wrap' }}>{request || '—'}</Typography>
      </Box>
   );
}

ComplaintRequestSection.propTypes = {
   request: PropTypes.string,
};
