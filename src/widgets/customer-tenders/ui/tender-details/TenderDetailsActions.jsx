import {
   Button,
   DialogActions,
   DialogContent,
   DialogContentText,
   DialogTitle,
} from '@mui/material';
// MUI: Button, DialogActions, DialogContent, DialogContentText, DialogTitle — готовые
//    элементы вёрстки
import i18n from '../../../../shared/i18n';
// i18n — вспомогательная функция модуля
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import PlayArrowOutlinedIcon from '@mui/icons-material/PlayArrowOutlined';
// Иконка PlayArrowOutlined из набора MUI
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined';
// Иконка BlockOutlined из набора MUI
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов
import { tenderPropType } from '../../model/tenders.prop-types';
// tenderPropType — из tenders.prop-types
import { useState } from 'react';
// React: useState — локальное состояние, эффекты и мемоизация компонента
import { AppDialog } from '../../../../shared/ui/AppDialog';
// AppDialog — дочерний компонент

/**
 * Блок действий подробностей тендера.
 *
 * @returns {object}
 */
function getConfirmActionConfig() {
   return {
      cancel: {
         title: i18n.t("tenders.manage.cancel"),
         text: i18n.t("tenders.manage.cancelConfirm"),
         confirmText: i18n.t("tenders.manage.cancel"),
         loadingText: i18n.t("tenders.manage.cancelling"),
         color: 'warning',
      },
   };
}

/**
 * Блок действий подробностей тендера.
 *
 * @param {object} props
 * @param {object} [props.tender]
 * @param {boolean} props.isEditing
 * @param {boolean} [props.isSaving=false]
 * @param {boolean} [props.isActionLoading=false]
 * @param {Function} props.onSave
 * @param {Function} [props.onStartTender]
 * @param {Function} [props.onCancelTender]
 * @returns {JSX.Element}
 */
export function TenderDetailsActions({
   tender,
   isEditing,
   isSaving = false,
   isActionLoading = false,
   onSave,
   onStartTender,
   onCancelTender,
}) {
   const { t } = useTranslation();

   const [confirmAction, setConfirmAction] = useState(null);
   const isTenderEditableActionAvailable =
      tender?.status !== 'closed' && tender?.status !== 'cancelled';

   const confirmConfig = getConfirmActionConfig()[confirmAction];

   function handleOpenConfirm(action, event) {
      event?.currentTarget?.blur?.();
      setConfirmAction(action);
   }

   function handleCloseConfirm() {
      if (document.activeElement instanceof HTMLElement) {
         document.activeElement.blur();
      }

      setConfirmAction(null);
   }

   async function handleConfirmAction() {
      if (!confirmAction) {
         return;
      }

      if (confirmAction === 'cancel') {
         await onCancelTender?.();
      }

      setConfirmAction(null);
   }

   return (
      <>
         <DialogActions
            sx={{
               px: 3,
               pb: 2,
               pt: 2,
               justifyContent: 'space-between',
               gap: 1,
               flexWrap: 'wrap',
               borderTop: '1px solid',
               borderColor: 'divider',
            }}
         >
            <div
               style={{
                  display: 'flex',
                  gap: 8,
                  flexWrap: 'wrap',
               }}
            >
               {!isEditing && tender?.status === 'new' && (
                  <Button
                     color='success'
                     variant='contained'
                     startIcon={<PlayArrowOutlinedIcon />}
                     onClick={onStartTender}
                     disabled={isActionLoading}
                  >
                     {t("tenders.manage.start")}
                  </Button>
               )}

               {!isEditing && isTenderEditableActionAvailable && (
                  <Button
                     color='warning'
                     variant='outlined'
                     startIcon={<BlockOutlinedIcon />}
                     onClick={(event) => handleOpenConfirm('cancel', event)}
                     disabled={isActionLoading}
                  >
                     {t("tenders.manage.cancel")}
                  </Button>
               )}
            </div>

            {isEditing && (
               <div
                  style={{
                     display: 'flex',
                     gap: 8,
                     flexWrap: 'wrap',
                  }}
               >
                  <Button
                     variant='contained'
                     onClick={onSave}
                     disabled={isSaving}
                  >
                     {isSaving ? t("common.actions.saving") : t("common.actions.save")}
                  </Button>
               </div>
            )}
         </DialogActions>
         <AppDialog open={Boolean(confirmAction)} onClose={handleCloseConfirm}>
            <DialogTitle>{confirmConfig?.title}</DialogTitle>

            <DialogContent>
               <DialogContentText>{confirmConfig?.text}</DialogContentText>
            </DialogContent>

            <DialogActions sx={{ px: 3, pb: 2 }}>
               <Button onClick={handleCloseConfirm} disabled={isActionLoading}>
                  {t("common.actions.cancel")}
               </Button>

               <Button
                  color={confirmConfig?.color}
                  variant='contained'
                  onClick={handleConfirmAction}
                  disabled={isActionLoading}
               >
                  {isActionLoading
                     ? confirmConfig?.loadingText
                     : confirmConfig?.confirmText}
               </Button>
            </DialogActions>
         </AppDialog>
      </>
   );
}

TenderDetailsActions.propTypes = {
   tender: tenderPropType,
   isEditing: PropTypes.bool.isRequired,
   isSaving: PropTypes.bool,
   isActionLoading: PropTypes.bool,
   onSave: PropTypes.func.isRequired,
   onStartTender: PropTypes.func,
   onCancelTender: PropTypes.func,
};
