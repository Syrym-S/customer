import { useState } from 'react';
// React: useState — локальное состояние, эффекты и мемоизация компонента
import { useTranslation } from 'react-i18next';
// react-i18next: useTranslation — перевод подписей интерфейса
import {
   Alert,
   Box,
   Stack,
   ToggleButton,
   ToggleButtonGroup,
   Typography,
} from '@mui/material';
// MUI: Alert, Box, Stack, ToggleButton, ToggleButtonGroup, Typography — готовые элементы
//    вёрстки
import ViewListRoundedIcon from '@mui/icons-material/ViewListRounded';
// Иконка ViewListRounded из набора MUI
import GridViewRoundedIcon from '@mui/icons-material/GridViewRounded';
// Иконка GridViewRounded из набора MUI

import { CardsListSkeleton } from '../../../shared/ui/skeletons/CardsListSkeleton';
// CardsListSkeleton — дочерний компонент
import { LeadsPagination } from '../../customer-leads/ui/LeadsPagination';
// LeadsPagination — дочерний компонент
import { useAdvertisementsContext } from '../model/useAdvertisementsContext';
// useAdvertisementsContext — хук с логикой этого экрана
import { AdvertisementCard } from './AdvertisementCard';
// AdvertisementCard — дочерний компонент
import { AdvertisementDetailsModal } from './AdvertisementDetailsModal';
// AdvertisementDetailsModal — дочерний компонент
import { useRetainedWhileClosing } from '../../../shared/model/useRetainedWhileClosing';
// useRetainedWhileClosing — хук с логикой этого экрана
import { AdvertisementsTable } from './AdvertisementsTable';
// AdvertisementsTable — дочерний компонент
import { CreateAdvertisementButton } from './CreateAdvertisementButton';
// CreateAdvertisementButton — дочерний компонент

const ADVERTISEMENTS_VIEW_MODES = {
   TABLE: 'table',
   CARDS: 'cards',
};

/**
 * Список объявлений.
 * @returns {JSX.Element}
 */
export function AdvertisementsList() {
   const { t } = useTranslation();

   const { advertisements, isLoading, error, page, pagesCount, setPage } =
      useAdvertisementsContext();

   const [viewMode, setViewMode] = useState(ADVERTISEMENTS_VIEW_MODES.CARDS);
   const [openedAdvertisement, setOpenedAdvertisement] = useState(null);

   const retainedAdvertisement = useRetainedWhileClosing(openedAdvertisement);

   function handleViewModeChange(_, nextViewMode) {
      if (!nextViewMode) {
         return;
      }

      setViewMode(nextViewMode);
   }

   function handlePageChange(_, nextPage) {
      setPage(nextPage);
   }

   function handleOpenAdvertisement(advertisement) {
      setOpenedAdvertisement(advertisement);
   }

   function handleCloseAdvertisement() {
      setOpenedAdvertisement(null);
   }

   return (
      <Box sx={{ width: '100%', maxWidth: 1200, mx: 'auto', mt: 2 }}>
         <Stack spacing={3}>
            <Stack spacing={1.5}>
               <Box
                  sx={{
                     display: 'flex',
                     justifyContent: 'space-between',
                     gap: 2,
                     alignItems: { xs: 'flex-start', sm: 'center' },
                     flexDirection: { xs: 'column', sm: 'row' },
                  }}
               >
                  <Box>
                     <Typography variant="h6" fontWeight={600}>
                        {t('advertisements.title')}
                     </Typography>

                     <Typography color="text.secondary" fontSize={14}>
                        {t('advertisements.subtitle')}
                     </Typography>
                  </Box>

                  <ToggleButtonGroup
                     value={viewMode}
                     exclusive
                     onChange={handleViewModeChange}
                     size="small"
                     color="primary"
                     aria-label={t('advertisements.viewToggle')}
                     sx={{
                        direction: 'ltr',
                        flexShrink: 0,
                        alignSelf: { xs: 'flex-start', sm: 'center' },
                        '& .MuiToggleButton-root': {
                           px: 1.5,
                           minWidth: 40,
                        },
                     }}
                  >
                     <ToggleButton
                        value={ADVERTISEMENTS_VIEW_MODES.TABLE}
                        aria-label={t('common.view.showAsTable')}
                        title={t('common.view.table')}
                     >
                        <ViewListRoundedIcon fontSize="small" />
                     </ToggleButton>

                     <ToggleButton
                        value={ADVERTISEMENTS_VIEW_MODES.CARDS}
                        aria-label={t('common.view.showAsCards')}
                        title={t('common.view.cards')}
                     >
                        <GridViewRoundedIcon fontSize="small" />
                     </ToggleButton>
                  </ToggleButtonGroup>
               </Box>

               <Box sx={{ alignSelf: 'flex-start' }}>
                  <CreateAdvertisementButton />
               </Box>
            </Stack>

            {error && <Alert severity="error">{error}</Alert>}

            <Box sx={{ borderRadius: 3, overflow: 'hidden' }}>
               {viewMode === ADVERTISEMENTS_VIEW_MODES.TABLE ? (
                  <AdvertisementsTable
                     advertisements={advertisements}
                     isLoading={isLoading}
                     onOpen={handleOpenAdvertisement}
                  />
               ) : isLoading ? (
                  <CardsListSkeleton padding={0} />
               ) : advertisements.length === 0 ? (
                  <Box sx={{ py: 6, textAlign: 'center' }}>
                     <Typography color="text.secondary">
                        {t('advertisements.notFound')}
                     </Typography>
                  </Box>
               ) : (
                  <Stack spacing={2} sx={{ maxWidth: 880, mx: 'auto' }}>
                     {advertisements.map((advertisement) => (
                        <AdvertisementCard
                           key={advertisement.id}
                           advertisement={advertisement}
                           onOpen={handleOpenAdvertisement}
                        />
                     ))}
                  </Stack>
               )}

               <LeadsPagination
                  page={page}
                  count={pagesCount}
                  onChange={handlePageChange}
               />
            </Box>
         </Stack>

         <AdvertisementDetailsModal
            advertisement={retainedAdvertisement}
            open={Boolean(openedAdvertisement)}
            onClose={handleCloseAdvertisement}
         />
      </Box>
   );
}
