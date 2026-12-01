import { isValidElement } from 'react';
import { Box, Typography } from '@mui/material';
import { useTranslation } from "react-i18next";
import PropTypes from 'prop-types';

function toRenderableValue(value) {
   if (typeof value === 'string' || typeof value === 'number') {
      return value;
   }

   if (isValidElement(value)) {
      return value;
   }

   return '';
}

export function InfoBadge({
   label,
   value,
   accent = false,
   fullWidth = false,
   sx = {},
}) {
   const { t } = useTranslation();
   const displayValue = toRenderableValue(value);

   return (
      <Box
         sx={{
            px: 1.5,
            py: 1,
            border: '1px solid',
            borderColor: accent ? 'primary.light' : 'divider',
            borderRadius: 2,
            backgroundColor: accent ? 'rgba(33, 150, 243, 0.06)' : 'grey.50',
            minWidth: 0,
            width: fullWidth ? '100%' : 'auto',
            ...sx,
         }}
      >
         <Typography
            sx={{
               fontSize: 11,
               lineHeight: 1.2,
               color: 'text.secondary',
               mb: 0.25,
            }}
         >
            {label}
         </Typography>

         <Typography
            sx={{
               fontSize: 14,
               lineHeight: 1.35,
               color: accent ? 'primary.main' : 'text.primary',
               fontWeight: accent ? 600 : 500,
            }}
         >
            {displayValue || t("common.empty.notSpecifiedN")}
         </Typography>
      </Box>
   );
}

InfoBadge.propTypes = {
   label: PropTypes.string.isRequired,
   value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
   accent: PropTypes.bool,
   fullWidth: PropTypes.bool,
   sx: PropTypes.object,
};
