import { useMemo, useState } from 'react';
// React: useMemo, useState — локальное состояние, эффекты и мемоизация компонента
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import {
   Box,
   Button,
   Chip,
   DialogActions,
   DialogContent,
   DialogTitle,
   Stack,
   Table,
   TableBody,
   TableCell,
   TableContainer,
   TableRow,
   Typography,
} from '@mui/material';
// MUI: Box, Button, Chip, DialogActions, DialogContent, DialogTitle, Stack, Table,
//    TableBody, TableCell, TableContainer, TableRow, Typography — готовые элементы вёрстки
import LinkRoundedIcon from '@mui/icons-material/LinkRounded';
// Иконка LinkRounded из набора MUI
import LinkOffRoundedIcon from '@mui/icons-material/LinkOffRounded';
// Иконка LinkOffRounded из набора MUI

import { DialogCloseButton } from '../../../shared/ui/DialogCloseButton';
// DialogCloseButton — дочерний компонент
import {
   EMPTY_ROW_SELECTION,
   getSelectedRowIds,
} from '../../../shared/helpers/data-grid.helpers';
// EMPTY_ROW_SELECTION, getSelectedRowIds — из data-grid.helpers
import { formatLeadDate } from '../../customer-leads/model/lead.helpers';
// formatLeadDate — из lead.helpers
import {
   getManufacturerBin,
   getManufacturerId,
   getManufacturerLinkedAt,
   getManufacturerName,
} from '../model/manufacturers.helpers';
// getManufacturerBin, getManufacturerId, getManufacturerLinkedAt, getManufacturerName — из
//    manufacturers.helpers
import { CompactLeadsGrid } from './CompactLeadsGrid';
// CompactLeadsGrid — дочерний компонент
import { AttachLeadsModal } from './AttachLeadsModal';
// AttachLeadsModal — дочерний компонент
import { AppDialog } from '../../../shared/ui/AppDialog';
// AppDialog — дочерний компонент

/**
 * Таблица данных производителя.
 *
 * @param {object} props
 * @param {object} props.manufacturer
 * @returns {JSX.Element}
 */
function ManufacturerDataTable({ manufacturer }) {
   const { t } = useTranslation();

   const linkedAt = getManufacturerLinkedAt(manufacturer);

   const rows = [
      { label: t("common.fields.name"), value: getManufacturerName(manufacturer) },
      { label: t("common.fields.bin"), value: getManufacturerBin(manufacturer) },
      { label: 'ID', value: getManufacturerId(manufacturer) || '—' },
      {
         label: t("manufacturers.card.linkedToCustomer"),
         value: linkedAt ? formatLeadDate(linkedAt) : '—',
      },
   ];

   return (
      <Box
         sx={{
            p: { xs: 1.25, sm: 1.5 },
            backgroundColor: 'background.paper',
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 2,
         }}
      >
         <Typography
            sx={{
               fontSize: 13,
               fontWeight: 600,
               color: 'text.secondary',
               mb: 0.5,
            }}
         >
            {t("manufacturers.card.title")}
         </Typography>

         <TableContainer component={Box}>
            <Table size="small">
               <TableBody>
                  {rows.map((row) => (
                     <TableRow key={row.label}>
                        <TableCell
                           sx={{ width: '40%', color: 'text.secondary', pl: 0 }}
                        >
                           {row.label}:
                        </TableCell>

                        <TableCell sx={{ fontWeight: 500 }}>{row.value}</TableCell>
                     </TableRow>
                  ))}
               </TableBody>
            </Table>
         </TableContainer>
      </Box>
   );
}

ManufacturerDataTable.propTypes = {
   manufacturer: PropTypes.object.isRequired,
};

/**
 * Модальное окно подробностей производителя.
 *
 * @param {object} props
 * @param {object} props.manufacturer
 * @param {Array} props.leads
 * @param {boolean} [props.isSubmitting=false]
 * @param {Function} props.onClose
 * @param {Function} props.onAttachLeads
 * @param {Function} props.onDetachLeads
 * @returns {JSX.Element}
 */
export function ManufacturerDetailsModal({
   manufacturer,
   leads,
   isSubmitting = false,
   onClose,
   onAttachLeads,
   onDetachLeads,
}) {
   const { t } = useTranslation();

   const [selectionModel, setSelectionModel] = useState(EMPTY_ROW_SELECTION);
   const [isAttachLeadsOpen, setIsAttachLeadsOpen] = useState(false);

   const manufacturerId = getManufacturerId(manufacturer);

   const attachedLeads = useMemo(
      () => leads.filter((lead) => lead.manufacturer?.id === manufacturerId),
      [leads, manufacturerId],
   );

   const freeLeads = useMemo(
      () => leads.filter((lead) => !lead.manufacturer?.id),
      [leads],
   );

   const selectedLeadIds = getSelectedRowIds(selectionModel, attachedLeads);

   async function handleDetach(leadIds) {
      const detached = await onDetachLeads(leadIds);

      if (detached) {
         setSelectionModel(EMPTY_ROW_SELECTION);
      }
   }

   async function handleAttach(leadIds) {
      const attached = await onAttachLeads(manufacturerId, leadIds);

      if (attached) {
         setIsAttachLeadsOpen(false);
      }
   }

   return (
      <AppDialog
         open
         onClose={isSubmitting ? undefined : onClose}
         fullWidth
         maxWidth="md"
         slotProps={{
            paper: {
               sx: { borderRadius: 4, position: 'relative' },
            },
         }}
      >
         <DialogCloseButton onClick={onClose} disabled={isSubmitting} />

         <DialogTitle sx={{ pl: 3, pr: 7, pt: 3, pb: 1.5 }}>
            <Typography
               sx={{
                  fontSize: { xs: '18px', sm: '20px' },
                  fontWeight: 600,
                  lineHeight: 1.3,
               }}
            >
               {getManufacturerName(manufacturer)}
            </Typography>

            <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: 'wrap', gap: 1 }}>
               <Chip
                  size="small"
                  variant="outlined"
                  label={t("manufacturers.card.bin", { bin: getManufacturerBin(manufacturer) })}
               />

               <Chip
                  size="small"
                  variant="outlined"
                  label={t("manufacturers.card.shipmentsCount", { count: attachedLeads.length })}
               />
            </Stack>
         </DialogTitle>

         <DialogContent sx={{ px: 3 }}>
            <Stack spacing={2}>
               <ManufacturerDataTable manufacturer={manufacturer} />

               <Box>
                  <Stack
                     direction={{ xs: 'column', sm: 'row' }}
                     spacing={1}
                     sx={{
                        alignItems: { xs: 'flex-start', sm: 'center' },
                        justifyContent: 'space-between',
                        mb: 1,
                     }}
                  >
                     <Typography sx={{ fontSize: 15, fontWeight: 600 }}>
                        {t("manufacturers.card.linkedShipments")}
                     </Typography>

                     <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
                        <Button
                           size="small"
                           variant="contained"
                           startIcon={<LinkRoundedIcon />}
                           onClick={() => setIsAttachLeadsOpen(true)}
                           disabled={isSubmitting}
                        >
                           {t("manufacturers.link.shipmentsAction")}
                        </Button>

                        <Button
                           size="small"
                           color="error"
                           variant="outlined"
                           startIcon={<LinkOffRoundedIcon />}
                           onClick={() => handleDetach(selectedLeadIds)}
                           disabled={isSubmitting || selectedLeadIds.length === 0}
                        >
                           {t("manufacturers.unlink.actionWithCount", { count: selectedLeadIds.length })}
                        </Button>
                     </Stack>
                  </Stack>

                  <CompactLeadsGrid
                     leads={attachedLeads}
                     selectionModel={selectionModel}
                     onSelectionModelChange={setSelectionModel}
                     rowActionLabel={t("manufacturers.unlink.action")}
                     onRowAction={(lead) => handleDetach([lead.id])}
                     isRowActionDisabled={isSubmitting}
                     noRowsLabel={t("manufacturers.card.noLinkedShipments")}
                  />
               </Box>
            </Stack>
         </DialogContent>

         <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={onClose} disabled={isSubmitting}>
               {t("common.actions.close")}
            </Button>
         </DialogActions>

         {isAttachLeadsOpen && (
            <AttachLeadsModal
               open
               manufacturerName={getManufacturerName(manufacturer)}
               leads={freeLeads}
               isSubmitting={isSubmitting}
               onClose={() => setIsAttachLeadsOpen(false)}
               onSubmit={handleAttach}
            />
         )}
      </AppDialog>
   );
}

ManufacturerDetailsModal.propTypes = {
   manufacturer: PropTypes.object.isRequired,
   leads: PropTypes.array.isRequired,
   isSubmitting: PropTypes.bool,
   onClose: PropTypes.func.isRequired,
   onAttachLeads: PropTypes.func.isRequired,
   onDetachLeads: PropTypes.func.isRequired,
};
