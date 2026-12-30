import { useEffect, useMemo, useState } from 'react';
// React: useEffect, useMemo, useState — локальное состояние, эффекты и мемоизация
//    компонента
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import {
   Button,
   DialogActions,
   DialogContent,
   DialogTitle,
   Stack,
   Typography,
} from '@mui/material';
// MUI: Button, DialogActions, DialogContent, DialogTitle, Stack, Typography — готовые
//    элементы вёрстки

import {
   EMPTY_ROW_SELECTION,
   getSelectedRowIds,
} from '../../../shared/helpers/data-grid.helpers';
// EMPTY_ROW_SELECTION, getSelectedRowIds — из data-grid.helpers
import { searchLeads } from '../model/manufacturers.helpers';
// searchLeads — из manufacturers.helpers
import { CompactLeadsGrid } from './CompactLeadsGrid';
// CompactLeadsGrid — дочерний компонент
import { AppDialog } from '../../../shared/ui/AppDialog';
// AppDialog — дочерний компонент
import { SearchHistoryField } from '../../../shared/ui/SearchHistoryField';
// SearchHistoryField — дочерний компонент
import { searchHistoryBuckets } from '../../../shared/lib/search-history.storage';
// searchHistoryBuckets — из search-history.storage

/**
 * Модальное окно заказов.
 *
 * @param {object} props
 * @param {boolean} props.open
 * @param {string} props.manufacturerName
 * @param {Array} props.leads
 * @param {boolean} [props.isSubmitting=false]
 * @param {Function} props.onClose
 * @param {Function} props.onSubmit
 * @returns {JSX.Element}
 */
export function AttachLeadsModal({
   open,
   manufacturerName,
   leads,
   isSubmitting = false,
   onClose,
   onSubmit,
}) {
   const { t } = useTranslation();

   const [search, setSearch] = useState('');
   const [selectionModel, setSelectionModel] = useState(EMPTY_ROW_SELECTION);

   useEffect(() => {
      if (open) {
         setSearch('');
         setSelectionModel(EMPTY_ROW_SELECTION);
      }
   }, [open]);

   const visibleLeads = useMemo(() => searchLeads(leads, search), [leads, search]);

   const selectedLeadIds = getSelectedRowIds(selectionModel, visibleLeads);

   function handleClose() {
      if (isSubmitting) {
         return;
      }

      onClose();
   }

   return (
      <AppDialog open={open} onClose={handleClose} fullWidth maxWidth="md">
         <DialogTitle>{t("manufacturers.tabs.linking")}</DialogTitle>

         <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
               <Typography color="text.secondary" fontSize={14}>
                  {t("manufacturers.link.freeShipmentsHint", { name: manufacturerName })}
               </Typography>

               <SearchHistoryField
                  bucket={searchHistoryBuckets.ATTACH_LEADS_SEARCH}
                  value={search}
                  onChange={setSearch}
                  placeholder={t("manufacturers.shipments.searchByNumber")}
                  fullWidth
               />

               <CompactLeadsGrid
                  leads={visibleLeads}
                  selectionModel={selectionModel}
                  onSelectionModelChange={setSelectionModel}
                  noRowsLabel={t("manufacturers.link.freeShipmentsNotFound")}
                  height={360}
               />
            </Stack>
         </DialogContent>

         <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={handleClose} disabled={isSubmitting}>
               {t("common.actions.cancel")}
            </Button>

            <Button
               variant="contained"
               onClick={() => onSubmit(selectedLeadIds)}
               disabled={isSubmitting || selectedLeadIds.length === 0}
            >
               {isSubmitting
                  ? t("manufacturers.link.inProgress")
                  : t("manufacturers.link.actionWithCount", { count: selectedLeadIds.length })}
            </Button>
         </DialogActions>
      </AppDialog>
   );
}

AttachLeadsModal.propTypes = {
   open: PropTypes.bool.isRequired,
   manufacturerName: PropTypes.string.isRequired,
   leads: PropTypes.array.isRequired,
   isSubmitting: PropTypes.bool,
   onClose: PropTypes.func.isRequired,
   onSubmit: PropTypes.func.isRequired,
};
