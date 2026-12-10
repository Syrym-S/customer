import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from "react-i18next";
import PropTypes from 'prop-types';
import {
   Alert,
   Box,
   Button,
   Checkbox,
   Chip,
   FormControl,
   InputAdornment,
   InputLabel,
   ListItemText,
   MenuItem,
   Pagination,
   Select,
   Stack,
   TextField,
   Typography,
   useMediaQuery,
} from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import LinkRoundedIcon from '@mui/icons-material/LinkRounded';
import LinkOffRoundedIcon from '@mui/icons-material/LinkOffRounded';

import {
   EMPTY_ROW_SELECTION,
   getSelectedRowIds,
} from '../../../shared/helpers/data-grid.helpers';
import { getLeadStatusFilterOptions } from '../../customer-leads/model/lead.helpers';
import {
   MANUFACTURER_LEADS_PER_PAGE,
   MANUFACTURER_LINK_FILTERS,
   filterLeadsByManufacturer,
   getManufacturerId,
   getManufacturerName,
   hasAttachedManufacturer,
   paginate,
   searchLeads,
} from '../model/manufacturers.helpers';
import { useManufacturerLinkActions } from '../model/useManufacturerLinkActions';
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
   const [statusValues, setStatusValues] = useState([]);
   const [linkState, setLinkState] = useState(MANUFACTURER_LINK_FILTERS.ALL);
   const [selectionModel, setSelectionModel] = useState(EMPTY_ROW_SELECTION);
   const [page, setPage] = useState(1);
   const [openLeadId, setOpenLeadId] = useState(null);
   const [attachTargetIds, setAttachTargetIds] = useState([]);
   const [isAttachModalOpen, setIsAttachModalOpen] = useState(false);

   const statusFilterOptions = useMemo(() => getLeadStatusFilterOptions(), []);

   const filteredLeads = useMemo(() => {
      const byManufacturer = filterLeadsByManufacturer(leads, {
         manufacturerId:
            manufacturerFilter === ALL_MANUFACTURERS_VALUE ? '' : manufacturerFilter,
         linkState: linkState === MANUFACTURER_LINK_FILTERS.ALL ? '' : linkState,
      });

      const byStatus =
         statusValues.length === 0
            ? byManufacturer
            : byManufacturer.filter((lead) => statusValues.includes(lead.status));

      return searchLeads(byStatus, search);
   }, [leads, linkState, manufacturerFilter, search, statusValues]);

   useEffect(() => {
      setPage(1);
   }, [search, statusValues, linkState, manufacturerFilter]);

   const statusRenderValue = useMemo(() => {
      if (statusValues.length === 0) {
         return t("enums.leadStatusFilter.all");
      }

      return statusFilterOptions
         .filter((option) => statusValues.includes(option.value))
         .map((option) => option.label)
         .join(', ');
   }, [statusFilterOptions, statusValues, t]);

   function handleStatusValuesChange(event) {
      const nextValues = event.target.value;

      setStatusValues(
         nextValues.includes(ALL_STATUSES_VALUE)
            ? []
            : nextValues,
      );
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
         <TextField
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t("manufacturers.shipments.searchFull")}
            fullWidth
            size="small"
            slotProps={{
               input: {
                  startAdornment: (
                     <InputAdornment position="start">
                        <SearchRoundedIcon color="action" fontSize="small" />
                     </InputAdornment>
                  ),
               },
            }}
         />

         <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={1.5}
            sx={{ alignItems: { xs: 'stretch', md: 'center' } }}
         >
            <FormControl size="small" sx={{ minWidth: 180 }}>
               <InputLabel id="manufacturer-leads-status-label">{t("common.fields.status")}</InputLabel>

               <Select
                  labelId="manufacturer-leads-status-label"
                  label={t("common.fields.status")}
                  multiple
                  displayEmpty
                  value={statusValues}
                  onChange={handleStatusValuesChange}
                  renderValue={() => statusRenderValue}
               >
                  <MenuItem value={ALL_STATUSES_VALUE}>
                     <Checkbox
                        size="small"
                        checked={statusValues.length === 0}
                        sx={{ mr: 1, p: 0 }}
                     />

                     <ListItemText primary={t("enums.leadStatusFilter.all")} />
                  </MenuItem>

                  {statusFilterOptions.map((option) => (
                     <MenuItem key={option.value} value={option.value}>
                        <Checkbox
                           size="small"
                           checked={statusValues.includes(option.value)}
                           sx={{ mr: 1, p: 0 }}
                        />

                        <ListItemText primary={option.label} />
                     </MenuItem>
                  ))}
               </Select>
            </FormControl>

            <FormControl size="small" sx={{ minWidth: 220 }}>
               <InputLabel id="manufacturer-leads-manufacturer-label">
                  {t("common.fields.manufacturer")}
               </InputLabel>

               <Select
                  labelId="manufacturer-leads-manufacturer-label"
                  label={t("common.fields.manufacturer")}
                  value={manufacturerFilter}
                  onChange={(event) => onManufacturerFilterChange(event.target.value)}
               >
                  <MenuItem value={ALL_MANUFACTURERS_VALUE}>
                     {t("manufacturers.filters.allManufacturers")}
                  </MenuItem>

                  {manufacturerOptions.map((manufacturer) => (
                     <MenuItem
                        key={getManufacturerId(manufacturer)}
                        value={getManufacturerId(manufacturer)}
                     >
                        {getManufacturerName(manufacturer)}
                     </MenuItem>
                  ))}
               </Select>
            </FormControl>

            <FormControl size="small" sx={{ minWidth: 180 }}>
               <InputLabel id="manufacturer-leads-link-state-label">
                  {t("manufacturers.filters.linkColumn")}
               </InputLabel>

               <Select
                  labelId="manufacturer-leads-link-state-label"
                  label={t("manufacturers.filters.linkColumn")}
                  value={linkState}
                  onChange={(event) => setLinkState(event.target.value)}
               >
                  <MenuItem value={MANUFACTURER_LINK_FILTERS.ALL}>{t("manufacturers.filters.all")}</MenuItem>

                  <MenuItem value={MANUFACTURER_LINK_FILTERS.ATTACHED}>
                     {t("manufacturers.filters.withManufacturer")}
                  </MenuItem>

                  <MenuItem value={MANUFACTURER_LINK_FILTERS.FREE}>
                     {t("manufacturers.filters.withoutManufacturer")}
                  </MenuItem>
               </Select>
            </FormControl>
         </Stack>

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
