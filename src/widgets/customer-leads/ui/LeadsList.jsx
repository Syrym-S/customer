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
import ViewKanbanRoundedIcon from '@mui/icons-material/ViewKanbanRounded';
// Иконка ViewKanbanRounded из набора MUI

import { useLeadsContext } from '../model/useLeadsContext';
// useLeadsContext — хук с логикой этого экрана
import { LeadCard } from './LeadCard';
// LeadCard — дочерний компонент
import { LeadsFilters } from './LeadsFilters';
// LeadsFilters — дочерний компонент
import { CardsListSkeleton } from '../../../shared/ui/skeletons/CardsListSkeleton';
// CardsListSkeleton — дочерний компонент
import { useStoredState } from '../../../shared/lib/useStoredState';
// useStoredState — хук с логикой этого экрана
import { LeadDetailsModal } from './LeadDetailsModal';
// LeadDetailsModal — дочерний компонент
import { LeadsPagination } from './LeadsPagination';
// LeadsPagination — дочерний компонент
import { LeadsTable } from './LeadsTable';
// LeadsTable — дочерний компонент
import { LeadsKanbanBoard } from './kanban/LeadsKanbanBoard';
// LeadsKanbanBoard — дочерний компонент

const VIEW_MODE_STORAGE_KEY = 'customer_leads_view_mode';

const LEADS_VIEW_MODES = {
   TABLE: 'table',
   CARDS: 'cards',
   // KANBAN: 'kanban',
};

/**
 * Проверяет mode view заказов.
 *
 * @param {*} value
 * @returns {Array}
 */
function isLeadsViewMode(value) {
   return Object.values(LEADS_VIEW_MODES).includes(value);
}

/**
 * Список заказов.
 * @returns {JSX.Element}
 */
export function LeadsList() {
   const { t } = useTranslation();

   const { leads, page, setPage, perPage, count, isLoading, error } =
      useLeadsContext();

   const [viewMode, setViewMode] = useStoredState(
      VIEW_MODE_STORAGE_KEY,
      LEADS_VIEW_MODES.CARDS,
      isLeadsViewMode,
   );

   const pagesCount = Math.max(1, Math.ceil(count / perPage));

   const handlePageChange = (_, value) => {
      setPage(value);
   };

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
            mt: 4,
         }}
      >
         <Stack spacing={3}>
            <Box
               sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 2,
                  alignItems: 'center',
               }}
            >
               <Box sx={{ minWidth: 0 }}>
                  <Typography variant="h6" fontWeight={600}>
                     {t("leads.title")}
                  </Typography>

                  <Typography color="text.secondary" fontSize={14}>
                     {t("leads.subtitle")}
                  </Typography>
               </Box>

               <ToggleButtonGroup
                  value={viewMode}
                  exclusive
                  onChange={handleViewModeChange}
                  size="small"
                  color="primary"
                  aria-label={t("leads.viewToggle")}
                  sx={{
                     direction: "ltr",
                     flexShrink: 0,
                     '& .MuiToggleButton-root': {
                        px: 1.5,
                        minWidth: 40,
                     },
                  }}
               >
                  <ToggleButton
                     value={LEADS_VIEW_MODES.TABLE}
                     aria-label={t("common.view.showAsTable")}
                     title={t("common.view.table")}
                  >
                     <ViewListRoundedIcon fontSize="small" />
                  </ToggleButton>

                  <ToggleButton
                     value={LEADS_VIEW_MODES.CARDS}
                     aria-label={t("common.view.showAsCards")}
                     title={t("common.view.cards")}
                  >
                     <GridViewRoundedIcon fontSize="small" />
                  </ToggleButton>

                  {/* <ToggleButton
                     value={LEADS_VIEW_MODES.KANBAN}
                     aria-label={t("leads.view.showAsKanban")}
                     title={t("leads.view.kanban")}
                  >
                     <ViewKanbanRoundedIcon fontSize="small" />
                  </ToggleButton> */}
               </ToggleButtonGroup>
            </Box>

            <LeadsFilters />

            {error && <Alert severity="error">{error}</Alert>}

            <Box
               sx={{
                  borderRadius: 3,
                  overflow: 'hidden',
               }}
            >
               {/* Каждый вид показывает загрузку сам: таблица —
                   скелетон-оверлеем сетки, карточки и канбан — через
                   CardsListSkeleton. Пустое состояние не должно
                   выигрывать у загрузки: пока запрос в полёте, лидов
                   ещё нет. */}
               {viewMode === LEADS_VIEW_MODES.TABLE ? (
                  <LeadsTable leads={leads} isLoading={isLoading} />
               ) : viewMode === LEADS_VIEW_MODES.CARDS ? (
                  isLoading ? (
                     <CardsListSkeleton padding={0} />
                  ) : leads.length === 0 ? (
                     <Box
                        sx={{
                           py: 4,
                           textAlign: 'center',
                        }}
                     >
                        <Typography color="text.secondary">
                           {t("leads.notFound")}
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
                        {leads.map((lead) => (
                           <LeadCard key={lead.id} lead={lead} />
                        ))}
                     </Stack>
                  )
               ) : isLoading ? (
                  <CardsListSkeleton maxWidth={720} padding={2} />
               ) : (
                  <LeadsKanbanBoard leads={leads} />
               )}

               <LeadsPagination
                  page={page}
                  count={pagesCount}
                  onChange={handlePageChange}
               />
            </Box>
         </Stack>

         <LeadDetailsModal />
      </Box>
   );
}
