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
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import ViewListRoundedIcon from '@mui/icons-material/ViewListRounded';
// Иконка ViewListRounded из набора MUI
import GridViewRoundedIcon from '@mui/icons-material/GridViewRounded';
// Иконка GridViewRounded из набора MUI

import { SearchHistoryField } from '../../../shared/ui/SearchHistoryField';
// SearchHistoryField — дочерний компонент
import { searchHistoryBuckets } from '../../../shared/lib/search-history.storage';
// searchHistoryBuckets — из search-history.storage
import { TenderCard } from './TenderCard';
// TenderCard — дочерний компонент
import { CardsListSkeleton } from '../../../shared/ui/skeletons/CardsListSkeleton';
// CardsListSkeleton — дочерний компонент
import { TenderDetailsModal } from './TenderDetailsModal';
// TenderDetailsModal — дочерний компонент
import { useTendersContext } from '../model/useTendersContext';
// useTendersContext — хук с логикой этого экрана
import { TendersPagination } from './TendersPagination';
// TendersPagination — дочерний компонент
import { useState } from 'react';
// React: useState — локальное состояние, эффекты и мемоизация компонента
import { TendersTable } from './TendersTable';
// TendersTable — дочерний компонент
import { CreateTenderButton } from './CreateTenderButton';
// CreateTenderButton — дочерний компонент

const TENDERS_VIEW_MODES = {
   TABLE: 'table',
   CARDS: 'cards',
};

/**
 * Список тендеров.
 * @returns {JSX.Element}
 */
export function TendersList() {
   const { t } = useTranslation();

   const {
      tenders,
      page,
      setPage,
      perPage,
      count,
      isLoading,
      error,
      search,
      setSearch,
   } = useTendersContext();

   const [viewMode, setViewMode] = useState(TENDERS_VIEW_MODES.CARDS);

   const pagesCount = Math.max(1, Math.ceil(count / perPage));

   function handlePageChange(_, value) {
      setPage(value);
   }

   function handleViewModeChange(_, nextViewMode) {
      if (!nextViewMode) {
         return;
      }

      setViewMode(nextViewMode);
   }

   return (
      <Box
         sx={{
            width: '100%',
            maxWidth: 1200,
            mx: 'auto',
         }}
      >
         <Stack spacing={3}>
            <Stack spacing={1.5}>
               <Box
                  sx={{
                     display: 'flex',
                     justifyContent: 'space-between',
                     gap: 2,
                     alignItems: {
                        xs: 'flex-start',
                        sm: 'center',
                     },
                     flexDirection: {
                        xs: 'column',
                        sm: 'row',
                     },
                  }}
               >
                  <Box>
                     <Typography variant="h6" fontWeight={600}>
                        {t("tenders.title")}
                     </Typography>

                     <Typography color="text.secondary" fontSize={14}>
                        {t("tenders.subtitle")}
                     </Typography>
                  </Box>

                  <Stack
                     direction={{
                        xs: 'column',
                        sm: 'row',
                     }}
                     spacing={1}
                     sx={{
                        width: {
                           xs: '100%',
                           sm: 'auto',
                        },
                        alignItems: {
                           xs: 'stretch',
                           sm: 'center',
                        },
                     }}
                  >
                     <ToggleButtonGroup
                        value={viewMode}
                        exclusive
                        onChange={handleViewModeChange}
                        size="small"
                        color="primary"
                        aria-label={t("tenders.viewToggle")}
                        sx={{
                           direction: "ltr",
                           alignSelf: {
                              xs: 'stretch',
                              sm: 'auto',
                           },
                           '& .MuiToggleButton-root': {
                              px: 1.5,
                              minWidth: 40,
                           },
                        }}
                     >
                        <ToggleButton
                           value={TENDERS_VIEW_MODES.TABLE}
                           aria-label={t("common.view.showAsTable")}
                           title={t("common.view.table")}
                        >
                           <ViewListRoundedIcon fontSize="small" />
                        </ToggleButton>

                        <ToggleButton
                           value={TENDERS_VIEW_MODES.CARDS}
                           aria-label={t("common.view.showAsCards")}
                           title={t("common.view.cards")}
                        >
                           <GridViewRoundedIcon fontSize="small" />
                        </ToggleButton>
                     </ToggleButtonGroup>
                  </Stack>
               </Box>

               <Box sx={{ alignSelf: 'flex-start' }}>
                  <CreateTenderButton />
               </Box>
            </Stack>

            <SearchHistoryField
               bucket={searchHistoryBuckets.TENDERS_SEARCH}
               value={search}
               onChange={setSearch}
               placeholder={t("common.search.byNumOrName")}
               fullWidth
            />

            {error && <Alert severity="error">{error}</Alert>}

            <Box
               sx={{
                  borderRadius: 3,
                  overflow: 'hidden',
               }}
            >
               {/* Каждый вид показывает загрузку сам: таблица —
                   скелетон-оверлеем сетки, карточки — через
                   CardsListSkeleton. Пустое состояние не должно выигрывать
                   у загрузки: пока запрос в полёте, тендеров ещё нет. */}
               {viewMode === TENDERS_VIEW_MODES.TABLE ? (
                  <TendersTable tenders={tenders} isLoading={isLoading} />
               ) : isLoading ? (
                  <CardsListSkeleton padding={0} />
               ) : tenders.length === 0 ? (
                  <Box
                     sx={{
                        py: 4,
                        textAlign: 'center',
                     }}
                  >
                     <Typography color="text.secondary">
                        {t("tenders.notFound")}
                     </Typography>
                  </Box>
               ) : (
                  <Stack
                     spacing={2}
                     sx={{
                        maxWidth: 880,
                        mx: 'auto',
                     }}
                  >
                     {tenders.map((tender) => (
                        <TenderCard key={tender.id} tender={tender} />
                     ))}
                  </Stack>
               )}

               <TendersPagination
                  page={page}
                  count={pagesCount}
                  onChange={handlePageChange}
               />
            </Box>
         </Stack>

         <TenderDetailsModal />
      </Box>
   );
}
