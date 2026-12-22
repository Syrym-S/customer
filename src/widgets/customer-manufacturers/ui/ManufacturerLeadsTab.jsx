import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from "react-i18next";
import PropTypes from 'prop-types';
import {
   Alert,
   Box,
   Button,
   Chip,
   Pagination,
   Stack,
   Typography,
   useMediaQuery,
} from '@mui/material';
import LinkRoundedIcon from '@mui/icons-material/LinkRounded';
import LinkOffRoundedIcon from '@mui/icons-material/LinkOffRounded';

import {
   EMPTY_ROW_SELECTION,
   getSelectedRowIds,
} from '../../../shared/helpers/data-grid.helpers';
import {
   MANUFACTURER_LEADS_PER_PAGE,
   MANUFACTURER_LINK_FILTERS,
   filterLeadsByManufacturer,
   getManufacturerId,
   hasAttachedManufacturer,
   paginate,
   searchLeads,
} from '../model/manufacturers.helpers';
import { useManufacturerLinkActions } from '../model/useManufacturerLinkActions';
import { ManufacturerLeadsFilters } from './ManufacturerLeadsFilters';
import { ManufacturerLeadsTable } from './ManufacturerLeadsTable';
import { ManufacturerLeadDetailsModal } from './ManufacturerLeadDetailsModal';
import { useRetainedWhileClosing } from '../../../shared/model/useRetainedWhileClosing';
import { AttachManufacturerModal } from './AttachManufacturerModal';

const ALL_STATUSES_VALUE = 'all';

export const ALL_MANUFACTURERS_VALUE = 'all';

export function ManufacturerLeadsTab({
   leads,
   isLoading,
   error,
   reloadLeads,
   manufacturerOptions,
   manufacturerFilter,
   onManufacturerFilterChange,
}) {
   const { t } = useTranslation();

   const isSmallMobile = useMediaQuery('(max-width:375px)');

   const [search, setSearch] = useState('');
   const [statusValue, setStatusValue] = useState(ALL_STATUSES_VALUE);
   const [linkState, setLinkState] = useState(MANUFACTURER_LINK_FILTERS.ALL);
   const [selectionModel, setSelectionModel] = useState(EMPTY_ROW_SELECTION);
   const [page, setPage] = useState(1);
   const [openLeadId, setOpenLeadId] = useState(null);
   const [attachTargetIds, setAttachTargetIds] = useState([]);
   const [isAttachModalOpen, setIsAttachModalOpen] = useState(false);

   const filteredLeads = useMemo(() => {
      const byManufacturer = filterLeadsByManufacturer(leads, {
         manufacturerId:
            manufacturerFilter === ALL_MANUFACTURERS_VALUE ? '' : manufacturerFilter,
         linkState: linkState === MANUFACTURER_LINK_FILTERS.ALL ? '' : linkState,
      });

      const byStatus =
         statusValue === ALL_STATUSES_VALUE
            ? byManufacturer
            : byManufacturer.filter((lead) => lead.status === statusValue);

      return searchLeads(byStatus, search);
   }, [leads, linkState, manufacturerFilter, search, statusValue]);

   useEffect(() => {
      setPage(1);
   }, [search, statusValue, linkState, manufacturerFilter]);

   function handleResetFilters() {
      setSearch('');
      setStatusValue(ALL_STATUSES_VALUE);
      setLinkState(MANUFACTURER_LINK_FILTERS.ALL);
      onManufacturerFilterChange(ALL_MANUFACTURERS_VALUE);
   }

   async function handleMutationSuccess() {
      setSelectionModel(EMPTY_ROW_SELECTION);

      await reloadLeads();
   }

   const { attachLeads, detachLeads, isSubmitting } = useManufacturerLinkActions({
      onSuccess: handleMutationSuccess,
   });

   const pagesCount = Math.max(
      1,
      Math.ceil(filteredLeads.length / MANUFACTURER_LEADS_PER_PAGE),
   );

   const pageLeads = paginate(filteredLeads, page, MANUFACTURER_LEADS_PER_PAGE);

   const selectedLeadIds = getSelectedRowIds(selectionModel, pageLeads);

   const selectedAttachedIds = selectedLeadIds.filter((leadId) =>
      hasAttachedManufacturer(leads.find((lead) => lead.id === leadId)),
   );

   const openLead = leads.find((lead) => lead.id === openLeadId) ?? null;
   const retainedLead = useRetainedWhileClosing(openLead);

   const attachTargetLead =
      attachTargetIds.length === 1
         ? leads.find((lead) => lead.id === attachTargetIds[0])
         : null;

   function handleOpenAttachModal(leadIds) {
      if (leadIds.length === 0) {
         return;
      }

      setAttachTargetIds(leadIds);
      setIsAttachModalOpen(true);
   }

   function handleCloseAttachModal() {
      setIsAttachModalOpen(false);
      setAttachTargetIds([]);
   }

   async function handleAttachSubmit(manufacturerId) {
      const attached = await attachLeads(manufacturerId, attachTargetIds);

      if (attached) {
         handleCloseAttachModal();
      }
   }

   return (
      <Stack spacing={2}>
         <ManufacturerLeadsFilters
            search={search}
            onSearchChange={setSearch}
            statusValue={statusValue}
            allStatusesValue={ALL_STATUSES_VALUE}
            onStatusChange={setStatusValue}
            manufacturerFilter={manufacturerFilter}
            allManufacturersValue={ALL_MANUFACTURERS_VALUE}
            manufacturerOptions={manufacturerOptions}
            onManufacturerFilterChange={onManufacturerFilterChange}
            linkState={linkState}
            onLinkStateChange={setLinkState}
            onResetFilters={handleResetFilters}
            resultsCount={filteredLeads.length}
         />

         <Stack
            direction="row"
            spacing={1}
            sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 1, minHeight: 36 }}
         >
            <Chip
               size="small"
               variant="outlined"
               label={t("common.actions.selected", { count: selectedLeadIds.length })}
            />

            <Button
               size="small"
               variant="contained"
               startIcon={<LinkRoundedIcon />}
               disabled={selectedLeadIds.length === 0 || isSubmitting}
               onClick={() => handleOpenAttachModal(selectedLeadIds)}
            >
               {t("manufacturers.link.manufacturerAction")}
            </Button>

            <Button
               size="small"
               color="error"
               variant="outlined"
               startIcon={<LinkOffRoundedIcon />}
               disabled={selectedAttachedIds.length === 0 || isSubmitting}
               onClick={() => detachLeads(selectedAttachedIds)}
            >
               {t("manufacturers.unlink.action")}
            </Button>
         </Stack>

         {error && <Alert severity="error">{error}</Alert>}

         {/* Загрузку показывает сама таблица — скелетон-оверлеем сетки. */}
         <ManufacturerLeadsTable
            leads={pageLeads}
            selectionModel={selectionModel}
            onSelectionModelChange={setSelectionModel}
            onOpenLead={(lead) => setOpenLeadId(lead.id)}
            onAttachLead={(lead) => handleOpenAttachModal([lead.id])}
            onDetachLead={(lead) => detachLeads([lead.id])}
            isSubmitting={isSubmitting}
            isLoading={isLoading}
         />

         {!isLoading && pagesCount > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center' }}>
               <Pagination
                  page={page}
                  count={pagesCount}
                  onChange={(_, nextPage) => setPage(nextPage)}
                  color="primary"
                  shape="rounded"
                  size={isSmallMobile ? 'small' : 'medium'}
                  siblingCount={isSmallMobile ? 0 : 1}
                  boundaryCount={1}
               />
            </Box>
         )}

         {!isLoading && filteredLeads.length > 0 && (
            <Typography
               color="text.secondary"
               fontSize={13}
               sx={{ textAlign: 'center' }}
            >
               {t("manufacturers.shipments.total", { count: filteredLeads.length })}
            </Typography>
         )}

         {retainedLead && (
            <ManufacturerLeadDetailsModal
               open={Boolean(openLead)}
               lead={retainedLead}
               isSubmitting={isSubmitting}
               onClose={() => setOpenLeadId(null)}
               onAttach={(lead) => handleOpenAttachModal([lead.id])}
               onDetach={(lead) => detachLeads([lead.id])}
            />
         )}

         <AttachManufacturerModal
            open={isAttachModalOpen}
            leadIds={attachTargetIds}
            manufacturers={manufacturerOptions}
            currentManufacturerId={
               attachTargetLead?.manufacturer
                  ? getManufacturerId(attachTargetLead.manufacturer)
                  : ''
            }
            isSubmitting={isSubmitting}
            onClose={handleCloseAttachModal}
            onSubmit={handleAttachSubmit}
         />
      </Stack>
   );
}

ManufacturerLeadsTab.propTypes = {
   leads: PropTypes.array.isRequired,
   isLoading: PropTypes.bool,
   error: PropTypes.string,
   reloadLeads: PropTypes.func.isRequired,
   manufacturerOptions: PropTypes.array.isRequired,
   manufacturerFilter: PropTypes.string.isRequired,
   onManufacturerFilterChange: PropTypes.func.isRequired,
};
