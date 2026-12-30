import { useEffect, useState } from 'react';
// React: useEffect, useState — локальное состояние, эффекты и мемоизация компонента
import i18n from '../../../shared/i18n';
// i18n — вспомогательная функция модуля
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import {
   Alert,
   Box,
   Button,
   CircularProgress,
   DialogActions,
   DialogContent,
   DialogTitle,
   List,
   ListItemButton,
   ListItemText,
   Stack,
   Typography,
} from '@mui/material';
// MUI: Alert, Box, Button, CircularProgress, DialogActions, DialogContent, DialogTitle,
//    List, ListItemButton, ListItemText, Stack, Typography — готовые элементы вёрстки

import {
   getManufacturerBin,
   getManufacturerId,
   getManufacturerName,
} from '../model/manufacturers.helpers';
// getManufacturerBin, getManufacturerId, getManufacturerName — из manufacturers.helpers
import { useManufacturersSearch } from '../model/useManufacturers';
// useManufacturers — хук с логикой этого экрана
import { SearchHistoryField } from '../../../shared/ui/SearchHistoryField';
// SearchHistoryField — дочерний компонент
import { searchHistoryBuckets } from '../../../shared/lib/search-history.storage';
// searchHistoryBuckets — из search-history.storage
import { AppDialog } from '../../../shared/ui/AppDialog';
// AppDialog — дочерний компонент

/**
 * Модальное окно производителя.
 *
 * @param {object} props
 * @param {boolean} props.open
 * @param {Array} props.attachedIds
 * @param {string} [props.title]
 * @param {string} [props.submitLabel]
 * @param {string} [props.submittingLabel]
 * @param {string} [props.attachedLabel]
 * @param {boolean} [props.isSubmitting=false]
 * @param {Function} props.onClose
 * @param {Function} props.onSubmit
 * @returns {JSX.Element}
 */
export function AddManufacturerModal({
   open,
   attachedIds,
   title = i18n.t("manufacturers.add.action"),
   submitLabel = i18n.t("common.actions.add"),
   submittingLabel = i18n.t("manufacturers.add.inProgress"),
   attachedLabel = i18n.t("manufacturers.add.alreadyAdded"),
   isSubmitting = false,
   onClose,
   onSubmit,
}) {
   const { t } = useTranslation();

   const [query, setQuery] = useState('');
   const [selectedId, setSelectedId] = useState('');

   const { results, isLoading, error } = useManufacturersSearch(query);

   useEffect(() => {
      if (open) {
         setQuery('');
         setSelectedId('');
      }
   }, [open]);

   function handleClose() {
      if (isSubmitting) {
         return;
      }

      onClose();
   }

   return (
      <AppDialog
         open={open}
         onClose={handleClose}
         fullWidth
         maxWidth="sm"
         slotProps={{
            paper: {
               sx: {
                  m: { xs: 1, sm: 4 },
                  width: { xs: 'calc(100% - 16px)', sm: 'calc(100% - 64px)' },
                  maxHeight: {
                     xs: 'calc(100% - 16px)',
                     sm: 'calc(100% - 64px)',
                  },
               },
            },
         }}
      >
         <DialogTitle>{title}</DialogTitle>

         <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
               <SearchHistoryField
                  bucket={searchHistoryBuckets.MANUFACTURERS_SEARCH}
                  value={query}
                  onChange={setQuery}
                  placeholder={t("manufacturers.add.searchHint")}
                  fullWidth
                  autoFocus
                  isLoading={isLoading}
               />

               {error && <Alert severity="error">{error}</Alert>}

               <Box
                  sx={{
                     minHeight: 220,
                     maxHeight: 320,
                     overflowY: 'auto',
                     border: '1px solid',
                     borderColor: 'divider',
                     borderRadius: 2,
                  }}
               >
                  {isLoading ? (
                     <Box
                        sx={{
                           height: 220,
                           display: 'flex',
                           alignItems: 'center',
                           justifyContent: 'center',
                        }}
                     >
                        <CircularProgress size={24} />
                     </Box>
                  ) : results.length === 0 ? (
                     <Box sx={{ p: 2 }}>
                        <Typography color="text.secondary" fontSize={14}>
                           {query.trim()
                              ? t("manufacturers.notFound")
                              : t("manufacturers.add.searchPlaceholder")}
                        </Typography>
                     </Box>
                  ) : (
                     <List disablePadding>
                        {results.map((manufacturer) => {
                           const manufacturerId = getManufacturerId(manufacturer);
                           const isAttached = attachedIds.includes(manufacturerId);

                           return (
                              <ListItemButton
                                 key={manufacturerId}
                                 selected={selectedId === manufacturerId}
                                 disabled={isAttached}
                                 onClick={() => setSelectedId(manufacturerId)}
                              >
                                 <ListItemText
                                    primary={getManufacturerName(manufacturer)}
                                    secondary={
                                       isAttached
                                          ? attachedLabel
                                          : t("manufacturers.card.bin", { bin: getManufacturerBin(manufacturer) })
                                    }
                                 />
                              </ListItemButton>
                           );
                        })}
                     </List>
                  )}
               </Box>
            </Stack>
         </DialogContent>

         <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={handleClose} disabled={isSubmitting}>
               {t("common.actions.cancel")}
            </Button>

            <Button
               variant="contained"
               onClick={() =>
                  onSubmit(
                     selectedId,
                     results.find(
                        (manufacturer) =>
                           getManufacturerId(manufacturer) === selectedId,
                     ) ?? null,
                  )
               }
               disabled={isSubmitting || !selectedId}
            >
               {isSubmitting ? submittingLabel : submitLabel}
            </Button>
         </DialogActions>
      </AppDialog>
   );
}

AddManufacturerModal.propTypes = {
   open: PropTypes.bool.isRequired,
   attachedIds: PropTypes.array.isRequired,
   title: PropTypes.string,
   submitLabel: PropTypes.string,
   submittingLabel: PropTypes.string,
   attachedLabel: PropTypes.string,
   isSubmitting: PropTypes.bool,
   onClose: PropTypes.func.isRequired,
   onSubmit: PropTypes.func.isRequired,
};
