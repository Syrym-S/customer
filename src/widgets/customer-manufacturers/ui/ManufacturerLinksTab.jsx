import { useMemo, useState } from 'react';
// React: useMemo, useState — локальное состояние, эффекты и мемоизация компонента
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import {
   Alert,
   Box,
   Button,
   Chip,
   FormControl,
   InputLabel,
   MenuItem,
   Select,
   Stack,
} from '@mui/material';
// MUI: Alert, Box, Button, Chip, FormControl, InputLabel, MenuItem, Select, Stack —
//    готовые элементы вёрстки
import SendRoundedIcon from '@mui/icons-material/SendRounded';
// Иконка SendRounded из набора MUI
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
// Иконка CheckRounded из набора MUI
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
// Иконка CloseRounded из набора MUI
import UndoRoundedIcon from '@mui/icons-material/UndoRounded';
// Иконка UndoRounded из набора MUI

import { SearchHistoryField } from '../../../shared/ui/SearchHistoryField';
// SearchHistoryField — дочерний компонент
import { searchHistoryBuckets } from '../../../shared/lib/search-history.storage';
// searchHistoryBuckets — из search-history.storage
import {
   EMPTY_ROW_SELECTION,
   getSelectedRowIds,
} from '../../../shared/helpers/data-grid.helpers';
// EMPTY_ROW_SELECTION, getSelectedRowIds — из data-grid.helpers
import {
   ALL_ROW_STATUSES_VALUE,
   MANUFACTURER_ROW_STATUSES,
   buildManufacturerRows,
   countLeadsByManufacturer,
   filterManufacturerRowsByStatus,
   getManufacturerBin,
   getManufacturerId,
   getManufacturerName,
   getManufacturerRowStatusOptions,
   getRowIdsByStatus,
} from '../model/manufacturers.helpers';
// ALL_ROW_STATUSES_VALUE, MANUFACTURER_ROW_STATUSES, buildManufacturerRows,
//    countLeadsByManufacturer, filterManufacturerRowsByStatus, getManufacturerBin,
//    getManufacturerId, getManufacturerName, getManufacturerRowStatusOptions,
//    getRowIdsByStatus — из manufacturers.helpers
import { useManufacturerLinkActions } from '../model/useManufacturerLinkActions';
// useManufacturerLinkActions — хук с логикой этого экрана
import { useManufacturerRequests } from '../model/useManufacturerRequests';
// useManufacturerRequests — хук с логикой этого экрана
import { ManufacturersTable } from './ManufacturersTable';
// ManufacturersTable — дочерний компонент
import { ManufacturerDetailsModal } from './ManufacturerDetailsModal';
// ManufacturerDetailsModal — дочерний компонент
import { useRetainedWhileClosing } from '../../../shared/model/useRetainedWhileClosing';
// useRetainedWhileClosing — хук с логикой этого экрана
import { AddManufacturerModal } from './AddManufacturerModal';
// AddManufacturerModal — дочерний компонент

/**
 * Вкладка производителя.
 *
 * @param {object} props
 * @param {Array} props.manufacturers
 * @param {boolean} [props.isLoading]
 * @param {string} [props.error]
 * @param {Array} props.leads
 * @param {Function} props.reloadManufacturers
 * @param {Function} props.reloadLeads
 * @param {Function} props.onOpenManufacturerLeads
 * @returns {JSX.Element}
 */
export function ManufacturerLinksTab({
   manufacturers,
   isLoading,
   error,
   leads,
   reloadManufacturers,
   reloadLeads,
   onOpenManufacturerLeads,
}) {
   const { t } = useTranslation();

   const [search, setSearch] = useState('');
   const [statusValue, setStatusValue] = useState(ALL_ROW_STATUSES_VALUE);
   const [selectionModel, setSelectionModel] = useState(EMPTY_ROW_SELECTION);
   const [selectedId, setSelectedId] = useState(null);
   const [isSendOpen, setIsSendOpen] = useState(false);

   async function handleListChanged() {
      await reloadManufacturers();
      await reloadLeads();
   }

   const {
      requests,
      isLoading: isRequestsLoading,
      error: requestsError,
      isSubmitting: isRequestSubmitting,
      approveRequests,
      rejectRequests,
      withdrawRequests,
      sendRequest,
   } = useManufacturerRequests({ onSuccess: handleListChanged });

   const {
      attachLeads,
      detachLeads,
      removeManufacturer,
      isSubmitting: isLinkSubmitting,
   } = useManufacturerLinkActions({ onSuccess: handleListChanged });

   const isSubmitting = isLinkSubmitting || isRequestSubmitting;

   const statusOptions = useMemo(() => getManufacturerRowStatusOptions(), []);

   const leadsCounts = useMemo(() => countLeadsByManufacturer(leads), [leads]);

   const rows = useMemo(
      () => buildManufacturerRows(manufacturers, requests),
      [manufacturers, requests],
   );

   const visibleRows = useMemo(() => {
      const byStatus = filterManufacturerRowsByStatus(rows, statusValue);
      const normalizedSearch = search.trim().toLowerCase();

      if (!normalizedSearch) {
         return byStatus;
      }

      return byStatus.filter((row) =>
         [getManufacturerName(row), getManufacturerBin(row)].some((field) =>
            field.toLowerCase().includes(normalizedSearch),
         ),
      );
   }, [rows, search, statusValue]);

   const selectedIds = getSelectedRowIds(
      selectionModel,
      visibleRows,
      getManufacturerId,
   );

   const selectedIncomingIds = getRowIdsByStatus(visibleRows, selectedIds, [
      MANUFACTURER_ROW_STATUSES.INCOMING,
   ]);

   const selectedOutgoingIds = getRowIdsByStatus(visibleRows, selectedIds, [
      MANUFACTURER_ROW_STATUSES.OUTGOING,
   ]);

   const selectedManufacturer =
      manufacturers.find(
         (manufacturer) => getManufacturerId(manufacturer) === selectedId,
      ) ?? null;

   const retainedManufacturer = useRetainedWhileClosing(selectedManufacturer);

   async function handleRemoveManufacturer(manufacturer) {
      const manufacturerId = getManufacturerId(manufacturer);

      const removed = await removeManufacturer(manufacturerId);

      if (removed && selectedId === manufacturerId) {
         setSelectedId(null);
      }
   }

   async function runSelectionAction(action, manufacturerIds) {
      const done = await action(manufacturerIds);

      if (done) {
         setSelectionModel(EMPTY_ROW_SELECTION);
      }
   }

   async function handleSendRequest(manufacturerId) {
      const sent = await sendRequest(manufacturerId);

      if (sent) {
         setIsSendOpen(false);
      }
   }

   return (
      <Stack spacing={2}>
         <SearchHistoryField
            bucket={searchHistoryBuckets.MANUFACTURER_LINKS_SEARCH}
            value={search}
            onChange={setSearch}
            placeholder={t("manufacturers.add.searchHint")}
            fullWidth
         />

         <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            sx={{ alignItems: { xs: 'stretch', sm: 'center' } }}
         >
            <FormControl size="small" sx={{ minWidth: 220 }}>
               <InputLabel id="manufacturer-links-status-label">{t("common.fields.status")}</InputLabel>

               <Select
                  labelId="manufacturer-links-status-label"
                  label={t("common.fields.status")}
                  value={statusValue}
                  onChange={(event) => setStatusValue(event.target.value)}
               >
                  <MenuItem value={ALL_ROW_STATUSES_VALUE}>{t("enums.leadStatusFilter.all")}</MenuItem>

                  {statusOptions.map((option) => (
                     <MenuItem key={option.value} value={option.value}>
                        {option.label}
                     </MenuItem>
                  ))}
               </Select>
            </FormControl>

            <Box sx={{ flexGrow: 1 }} />

            <Button
               variant="contained"
               startIcon={<SendRoundedIcon />}
               onClick={() => setIsSendOpen(true)}
               disabled={isSubmitting}
               sx={{ flexShrink: 0 }}
            >
               {t("manufacturers.requests.send")}
            </Button>
         </Stack>

         <Stack
            direction="row"
            spacing={1}
            sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 1, minHeight: 36 }}
         >
            <Chip
               size="small"
               variant="outlined"
               label={t("common.actions.selected", { count: selectedIds.length })}
            />

            <Button
               size="small"
               variant="contained"
               color="success"
               startIcon={<CheckRoundedIcon />}
               disabled={selectedIncomingIds.length === 0 || isSubmitting}
               onClick={() => runSelectionAction(approveRequests, selectedIncomingIds)}
            >
               {t("manufacturers.requests.approveMany")}
            </Button>

            <Button
               size="small"
               variant="outlined"
               color="error"
               startIcon={<CloseRoundedIcon />}
               disabled={selectedIncomingIds.length === 0 || isSubmitting}
               onClick={() => runSelectionAction(rejectRequests, selectedIncomingIds)}
            >
               {t("manufacturers.requests.rejectMany")}
            </Button>

            <Button
               size="small"
               variant="outlined"
               startIcon={<UndoRoundedIcon />}
               disabled={selectedOutgoingIds.length === 0 || isSubmitting}
               onClick={() =>
                  runSelectionAction(withdrawRequests, selectedOutgoingIds)
               }
            >
               {t("manufacturers.requests.withdrawMany")}
            </Button>
         </Stack>

         {(error || requestsError) && (
            <Alert severity="error">{error || requestsError}</Alert>
         )}

         {/* Загрузку показывает сама таблица — скелетон-оверлеем сетки. */}
         <ManufacturersTable
            manufacturers={visibleRows}
            leadsCounts={leadsCounts}
            selectionModel={selectionModel}
            onSelectionModelChange={setSelectionModel}
            onOpenDetails={(manufacturer) =>
               setSelectedId(getManufacturerId(manufacturer))
            }
            onOpenLeads={(manufacturer) =>
               onOpenManufacturerLeads(getManufacturerId(manufacturer))
            }
            onRemove={handleRemoveManufacturer}
            onApprove={approveRequests}
            onReject={rejectRequests}
            onWithdraw={withdrawRequests}
            isSubmitting={isSubmitting}
            isLoading={isLoading || isRequestsLoading}
         />

         {retainedManufacturer && (
            <ManufacturerDetailsModal
               open={Boolean(selectedManufacturer)}
               manufacturer={retainedManufacturer}
               leads={leads}
               isSubmitting={isSubmitting}
               onClose={() => setSelectedId(null)}
               onAttachLeads={attachLeads}
               onDetachLeads={detachLeads}
            />
         )}

         <AddManufacturerModal
            open={isSendOpen}
            attachedIds={rows.map(getManufacturerId)}
            title={t("manufacturers.requests.sendToManufacturer")}
            submitLabel={t("common.actions.send")}
            submittingLabel={t("common.actions.sendingShort")}
            attachedLabel={t("manufacturers.requests.alreadySent")}
            isSubmitting={isSubmitting}
            onClose={() => setIsSendOpen(false)}
            onSubmit={handleSendRequest}
         />
      </Stack>
   );
}

ManufacturerLinksTab.propTypes = {
   manufacturers: PropTypes.array.isRequired,
   isLoading: PropTypes.bool,
   error: PropTypes.string,
   leads: PropTypes.array.isRequired,
   reloadManufacturers: PropTypes.func.isRequired,
   reloadLeads: PropTypes.func.isRequired,
   onOpenManufacturerLeads: PropTypes.func.isRequired,
};
