import {
   Alert,
   Box,
   Stack,
   ToggleButton,
   ToggleButtonGroup,
   Typography,
} from '@mui/material';
import { useTranslation } from "react-i18next";
import ViewListRoundedIcon from '@mui/icons-material/ViewListRounded';
import GridViewRoundedIcon from '@mui/icons-material/GridViewRounded';
import ViewKanbanRoundedIcon from '@mui/icons-material/ViewKanbanRounded';

import { useLeadsContext } from '../model/useLeadsContext';
import { LeadCard } from './LeadCard';
import { LeadsFilters } from './LeadsFilters';
import { CardsListSkeleton } from '../../../shared/ui/skeletons/CardsListSkeleton';
import { useStoredState } from '../../../shared/lib/useStoredState';
import { LeadDetailsModal } from './LeadDetailsModal';
import { LeadsPagination } from './LeadsPagination';
import { LeadsTable } from './LeadsTable';
import { LeadsKanbanBoard } from './kanban/LeadsKanbanBoard';

const VIEW_MODE_STORAGE_KEY = 'customer_leads_view_mode';

const LEADS_VIEW_MODES = {
   TABLE: 'table',
   CARDS: 'cards',
   // KANBAN: 'kanban',
};

function isLeadsViewMode(value) {
   return Object.values(LEADS_VIEW_MODES).includes(value);
}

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
