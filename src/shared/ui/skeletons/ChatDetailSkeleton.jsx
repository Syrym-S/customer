import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { useTranslation } from 'react-i18next';
// react-i18next: useTranslation — перевод подписей интерфейса

import { Box, Skeleton, Stack } from '@mui/material';
// MUI: Box, Skeleton, Stack — готовые элементы вёрстки

import { isNative } from '../../config/platform';
// isNative — из platform

const BUBBLES = [
   { mine: false, width: '62%', height: 44 },
   { mine: true, width: '48%', height: 36 },
   { mine: false, width: '72%', height: 56 },
   { mine: true, width: '55%', height: 44 },
   { mine: false, width: '40%', height: 36 },
   { mine: true, width: '66%', height: 52 },
];

/**
 * Скелетон-заглушка на время загрузки подробностей чата.
 *
 * @param {object} props
 * @param {number} [props.count=BUBBLES.length]
 * @returns {JSX.Element}
 */
export function ChatDetailSkeleton({ count = BUBBLES.length }) {
   const { t } = useTranslation();

   return (
      <Box
         role="status"
         aria-label={t('common.loading.default')}
         sx={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}
      >
         <Box
            sx={{
               display: 'flex',
               alignItems: 'center',
               gap: 1,
               px: 1,
               py: 1,
               pt: isNative ? 'calc(var(--safe-top) + 8px)' : 1,
               borderBottom: '1px solid',
               borderColor: 'divider',
               flexShrink: 0,
            }}
         >
            <Skeleton variant="circular" width={isNative ? 40 : 34} height={isNative ? 40 : 34} />

            <Skeleton variant="circular" width={36} height={36} sx={{ ml: 0.5 }} />

            <Stack spacing={0.5} sx={{ flex: 1, minWidth: 0 }}>
               <Skeleton variant="text" width="45%" height={isNative ? 18 : 16} />

               <Skeleton variant="text" width="30%" height={isNative ? 14 : 13} />
            </Stack>
         </Box>

         <Box
            sx={{
               flex: 1,
               minHeight: 0,
               overflow: 'hidden',
               px: 1.5,
               py: 1.5,
               display: 'flex',
               flexDirection: 'column',
               gap: 1,
            }}
         >
            {BUBBLES.slice(0, count).map((bubble, index) => (
               <Box
                  key={index}
                  sx={{
                     display: 'flex',
                     justifyContent: bubble.mine ? 'flex-end' : 'flex-start',
                  }}
               >
                  <Skeleton
                     variant="rounded"
                     width={bubble.width}
                     height={bubble.height}
                     sx={{ borderRadius: 2, maxWidth: '78%' }}
                  />
               </Box>
            ))}
         </Box>

         <Box
            sx={{
               borderTop: '1px solid',
               borderColor: 'divider',
               flexShrink: 0,
               display: 'flex',
               alignItems: 'center',
               gap: 1,
               px: 1.5,
               py: 1.5,
               pb: isNative ? 'calc(12px + var(--safe-bottom))' : 1.5,
            }}
         >
            <Skeleton variant="circular" width={isNative ? 40 : 34} height={isNative ? 40 : 34} />

            <Skeleton variant="rounded" sx={{ flex: 1, borderRadius: 1 }} height={isNative ? 40 : 36} />

            <Skeleton variant="circular" width={isNative ? 40 : 34} height={isNative ? 40 : 34} />
         </Box>
      </Box>
   );
}

ChatDetailSkeleton.propTypes = {
   count: PropTypes.number,
};
