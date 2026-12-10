import {
   alpha,
   Alert,
   Box,
   Button,
   Chip,
   InputAdornment,
   Stack,
   TextField,
   ToggleButton,
   ToggleButtonGroup,
   Typography,
} from '@mui/material';
import { useTranslation } from "react-i18next";
import ViewListRoundedIcon from '@mui/icons-material/ViewListRounded';
import GridViewRoundedIcon from '@mui/icons-material/GridViewRounded';
import ViewKanbanRoundedIcon from '@mui/icons-material/ViewKanbanRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import CancelRoundedIcon from '@mui/icons-material/CancelRounded';

import { useLeadsContext } from '../model/useLeadsContext';
import {
   getActiveLeadStatusFilterOptions,
   getLeadStatusFilterOptions,
   isArchivedLeadStatus,
} from '../model/lead.helpers';
import { leadsScopes } from '../model/leads-scope.constants';
import { LeadCard } from './LeadCard';
import { CardsListSkeleton } from '../../../shared/ui/skeletons/CardsListSkeleton';
import { LeadDetailsModal } from './LeadDetailsModal';
import { LeadsPagination } from './LeadsPagination';
import { useMemo, useState } from 'react';
import { LeadsTable } from './LeadsTable';
import { LeadsKanbanBoard } from './kanban/LeadsKanbanBoard';

const ALL_STATUSES_VALUE = 'all';

const LEADS_VIEW_MODES = {
   TABLE: 'table',
   CARDS: 'cards',
   // KANBAN: 'kanban',
};

export function LeadsList() {
   const { t } = useTranslation();

   const {
      leads,
      page,
      setPage,
      perPage,
      count,
      setStatusFilter,
      scope,
      setScopeFilter,
      search,
      setSearch,
      num,
      setNum,
      dateFrom,
      setDateFrom,
      dateTo,
      setDateTo,
      isDateRangeValid,
      resetFilters,
      isLoading,
      error,
   } = useLeadsContext();

   const [viewMode, setViewMode] = useState(LEADS_VIEW_MODES.CARDS);
   const [selectedStatuses, setSelectedStatuses] = useState([]);

   const statusFilterOptions = useMemo(
      () =>
         scope === leadsScopes.ACTIVE
            ? getActiveLeadStatusFilterOptions()
            : getLeadStatusFilterOptions(),
      [scope],
   );

   const statusChipOptions = useMemo(
      () => [
         {
            value: ALL_STATUSES_VALUE,
            label: t('enums.leadStatusFilter.all'),
         },
         ...statusFilterOptions,
      ],
      [statusFilterOptions, t],
   );

   const isTotalScope = scope === leadsScopes.ALL;

   const hasActiveFilters = Boolean(search || num || dateFrom || dateTo);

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

   function handleScopeChange(_, nextScope) {
      if (!nextScope) {
         return;
      }

      // A terminal status cannot survive the switch to the active list: keep it
      // selected and the list would always come back empty.
      if (nextScope === leadsScopes.ACTIVE) {
         const survivingStatuses = selectedStatuses.filter(
            (value) => !isArchivedLeadStatus(value),
         );

         if (survivingStatuses.length !== selectedStatuses.length) {
            setSelectedStatuses(survivingStatuses);
            setStatusFilter(survivingStatuses);
         }
      }

      setScopeFilter(nextScope);
   }

   function applyStatuses(nextStatuses) {
      setSelectedStatuses(nextStatuses);
      setStatusFilter(nextStatuses);
   }

   function handleStatusToggle(nextValue) {
      if (nextValue === ALL_STATUSES_VALUE) {
         applyStatuses([]);

         return;
      }

      applyStatuses(
         selectedStatuses.includes(nextValue)
            ? selectedStatuses.filter((value) => value !== nextValue)
            : [...selectedStatuses, nextValue],
      );
   }

   function handleSearchChange(event) {
      setSearch(event.target.value);
   }

   function handleNumChange(event) {
      setNum(event.target.value);
   }

   function handleDateFromChange(event) {
      setDateFrom(event.target.value);
   }

   function handleDateToChange(event) {
      setDateTo(event.target.value);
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
                  // До md заголовок и контролы в одну строку не влезают:
                  // переключатель вида уезжает за край. Поэтому контролы
                  // переносятся на следующую строку.
                  alignItems: {
                     xs: 'flex-start',
                     md: 'center',
                  },
                  flexDirection: {
                     xs: 'column',
                     md: 'row',
                  },
               }}
            >
               <Box>
                  <Typography variant="h6" fontWeight={600}>
                     {t("leads.title")}
                  </Typography>

                  <Typography color="text.secondary" fontSize={14}>
                     {t("leads.subtitle")}
                  </Typography>
               </Box>

               <Box
                  sx={{
                     display: 'flex',
                     flexWrap: 'wrap',
                     gap: 1,
                     alignItems: 'center',
                     width: {
                        xs: '100%',
                        md: 'auto',
                     },
                  }}
               >
                  <ToggleButtonGroup
                     value={scope}
                     exclusive
                     onChange={handleScopeChange}
                     size="small"
                     color="primary"
                     aria-label={t("leads.scope.toggle")}
                     sx={{
                        '& .MuiToggleButton-root': {
                           px: 2,
                           whiteSpace: 'nowrap',
                           textTransform: 'none',
                           color: (theme) =>
                              alpha(theme.palette.text.primary, 0.78),
                        },
                     }}
                  >
                     <ToggleButton value={leadsScopes.ALL}>
                        {t("leads.scope.all")}
                     </ToggleButton>

                     <ToggleButton value={leadsScopes.ACTIVE}>
                        {t("leads.scope.active")}
                     </ToggleButton>
                  </ToggleButtonGroup>

                  <ToggleButtonGroup
                     value={viewMode}
                     exclusive
                     onChange={handleViewModeChange}
                     size="small"
                     color="primary"
                     aria-label={t("leads.viewToggle")}
                     sx={{
                        direction: "ltr",
                        ml: {
                           xs: 'auto',
                           md: 0,
                        },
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
            </Box>

            <Stack spacing={1.5}>
               <Box
                  role="group"
                  aria-label={t("common.fields.status")}
                  sx={{
                     display: 'flex',
                     gap: 1,
                     overflowX: 'auto',
                     pb: 0.5,
                     mx: {
                        xs: -2,
                        md: 0,
                     },
                     px: {
                        xs: 2,
                        md: 0,
                     },
                     scrollbarWidth: 'none',
                     '&::-webkit-scrollbar': {
                        display: 'none',
                     },
                  }}
               >
                  {statusChipOptions.map((option) => {
                     const isAllOption = option.value === ALL_STATUSES_VALUE;
                     const isSelected = isAllOption
                        ? selectedStatuses.length === 0
                        : selectedStatuses.includes(option.value);

                     return (
                        <Chip
                           key={option.value}
                           label={option.label}
                           clickable
                           size="small"
                           color={isSelected ? 'primary' : 'default'}
                           variant={isSelected ? 'filled' : 'outlined'}
                           aria-pressed={isSelected}
                           onClick={() => handleStatusToggle(option.value)}
                           onDelete={
                              isSelected && !isAllOption
                                 ? () => handleStatusToggle(option.value)
                                 : undefined
                           }
                           deleteIcon={
                              <CancelRoundedIcon
                                 aria-label={t("common.actions.clear")}
                              />
                           }
                           sx={{
                              flexShrink: 0,
                              height: 32,
                              borderRadius: 1,
                              fontWeight: isSelected ? 600 : 400,
                              '& .MuiChip-deleteIcon': {
                                 fontSize: 16,
                              },
                           }}
                        />
                     );
                  })}
               </Box>

               <Stack
                  direction={{
                     xs: 'column',
                     md: 'row',
                  }}
                  spacing={1.5}
                  sx={{
                     alignItems: {
                        xs: 'stretch',
                        md: 'flex-start',
                     },
                  }}
               >
                  <TextField
                     value={search}
                     onChange={handleSearchChange}
                     placeholder={t("common.search.byDirection")}
                     size="small"
                     sx={{ flexGrow: 1 }}
                     slotProps={{
                        input: {
                           startAdornment: (
                              <InputAdornment position="start">
                                 <SearchRoundedIcon
                                    color="action"
                                    fontSize="small"
                                 />
                              </InputAdornment>
                           ),
                        },
                     }}
                  />

                  {isTotalScope && (
                     <>
                        <TextField
                           label={t("common.fields.number")}
                           value={num}
                           onChange={handleNumChange}
                           size="small"
                           sx={{
                              width: {
                                 xs: '100%',
                                 md: 140,
                              },
                           }}
                           slotProps={{
                              inputLabel: { shrink: true },
                           }}
                        />

                        <TextField
                           label={t("common.fields.dateFrom")}
                           type="date"
                           value={dateFrom}
                           onChange={handleDateFromChange}
                           size="small"
                           sx={{
                              width: {
                                 xs: '100%',
                                 md: 170,
                              },
                           }}
                           slotProps={{
                              inputLabel: { shrink: true },
                              htmlInput: { max: dateTo || undefined },
                           }}
                        />

                        <TextField
                           label={t("common.fields.dateTo")}
                           type="date"
                           value={dateTo}
                           onChange={handleDateToChange}
                           size="small"
                           sx={{
                              width: {
                                 xs: '100%',
                                 md: 170,
                              },
                           }}
                           slotProps={{
                              inputLabel: { shrink: true },
                              htmlInput: { min: dateFrom || undefined },
                           }}
                        />
                     </>
                  )}

                  {hasActiveFilters && (
                     <Button
                        onClick={resetFilters}
                        size="small"
                        color="inherit"
                        startIcon={<CloseRoundedIcon fontSize="small" />}
                        sx={{
                           whiteSpace: 'nowrap',
                           alignSelf: {
                              xs: 'stretch',
                              md: 'center',
                           },
                        }}
                     >
                        {t("common.actions.clear")}
                     </Button>
                  )}
               </Stack>

               {!isDateRangeValid && (
                  <Alert severity="warning">
                     {t("common.validation.dateOrder")}
                  </Alert>
               )}
            </Stack>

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
