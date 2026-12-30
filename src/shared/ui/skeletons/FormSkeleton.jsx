import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { useTranslation } from 'react-i18next';
// react-i18next: useTranslation — перевод подписей интерфейса

import { Box, Skeleton, Stack } from '@mui/material';
// MUI: Box, Skeleton, Stack — готовые элементы вёрстки

// Заглушка загрузки для формы, которая ждёт свои текущие значения. По блоку
// на поле: строка подписи над полосой высотой input.
/**
 * Скелетон-заглушка на время загрузки формы.
 *
 * @param {object} props
 * @param {number} [props.fields=5]
 * @returns {JSX.Element}
 */
export function FormSkeleton({ fields = 5 }) {
   const { t } = useTranslation();

   return (
      <Stack
         spacing={2.5}
         role="status"
         aria-label={t('common.loading.default')}
      >
         {Array.from({ length: fields }, (_, index) => (
            <Box key={index}>
               <Skeleton variant="text" width={140} sx={{ mb: 0.5 }} />

               <Skeleton
                  variant="rounded"
                  height={40}
                  sx={(theme) => ({ borderRadius: `${theme.radius.md}px` })}
               />
            </Box>
         ))}
      </Stack>
   );
}

FormSkeleton.propTypes = {
   fields: PropTypes.number,
};
