import { useState } from 'react';
// React: useState — локальное состояние, эффекты и мемоизация компонента
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса
import {
   Alert,
   Button,
   DialogActions,
   DialogContent,
   DialogContentText,
   IconButton,
   TextField,
   DialogTitle,
   Tooltip,
   Typography,
} from '@mui/material';
// MUI: Alert, Button, DialogActions, DialogContent, DialogContentText, IconButton,
//    TextField, DialogTitle, Tooltip, Typography — готовые элементы вёрстки
import IosShareRoundedIcon from '@mui/icons-material/IosShareRounded';
// Иконка IosShareRounded из набора MUI
import PropTypes from 'prop-types';
// PropTypes: проверка типов входящих пропсов

import { getLeadShareLinkApi } from '../../api/leads.api';
// getLeadShareLinkApi — запросы к API
import { notifyError } from '../../../../shared/model/notifications.store';
// notifyError — глобальное состояние
import { AppDialog } from '../../../../shared/ui/AppDialog';
// AppDialog — дочерний компонент
import { openExternalLink } from '../../../../shared/lib/external-link';
// openExternalLink — из external-link
import {
   formatApiDate,
   parseApiDate,
} from '../../../../shared/helpers/date.helpers';
// formatApiDate, parseApiDate — из date.helpers

/**
 * Кнопка заказа.
 *
 * @param {object} props
 * @param {string|number} props.leadId
 * @returns {JSX.Element}
 */
export function LeadShareButton({ leadId }) {
   const { t } = useTranslation();

   const [isConfirmOpen, setIsConfirmOpen] = useState(false);
   const [isSharing, setIsSharing] = useState(false);
   const [shareError, setShareError] = useState('');
   const [shareLink, setShareLink] = useState('');
   const [shareExpiresAt, setShareExpiresAt] = useState(null);
   const [isCopied, setIsCopied] = useState(false);

   function handleOpenConfirm(event) {
      event?.currentTarget?.blur?.();
      setShareError('');
      setIsConfirmOpen(true);
   }

   function handleCloseConfirm() {
      if (isSharing) {
         return;
      }

      setIsConfirmOpen(false);
   }

   function handleCloseLinkDialog() {
      setShareLink('');
      setShareExpiresAt(null);
      setIsCopied(false);
   }

   async function handleConfirmShare() {
      setIsSharing(true);
      setShareError('');

      try {
         const data = await getLeadShareLinkApi(leadId);

         setShareLink(data?.url || '');
         setShareExpiresAt(parseApiDate(data?.expires_at));
         setIsConfirmOpen(false);
      } catch (error) {
         const message =
            error.response?.data?.message ||
            error.message ||
            t("leads.share.failed");

         setShareError(message);
         notifyError(message);
      } finally {
         setIsSharing(false);
      }
   }

   async function handleCopyLink() {
      if (!shareLink) {
         return;
      }

      await navigator.clipboard.writeText(shareLink);
      setIsCopied(true);

      window.setTimeout(() => {
         setIsCopied(false);
      }, 1500);
   }

   function handleOpenLink() {
      if (!shareLink) {
         return;
      }

      openExternalLink(shareLink);
   }

   return (
      <>
         <Tooltip title={t("common.actions.share")}>
            <IconButton
               color="primary"
               aria-label={t("common.actions.share")}
               onClick={handleOpenConfirm}
            >
               <IosShareRoundedIcon fontSize="small" />
            </IconButton>
         </Tooltip>

         <AppDialog open={isConfirmOpen} onClose={handleCloseConfirm}>
            <DialogTitle>{t("leads.share.title")}</DialogTitle>

            <DialogContent>
               <DialogContentText>
                  {t("leads.share.confirm")}
               </DialogContentText>

               {shareError && (
                  <Alert severity="error" sx={{ mt: 2 }}>
                     {shareError}
                  </Alert>
               )}
            </DialogContent>

            <DialogActions sx={{ px: 3, pb: 2 }}>
               <Button onClick={handleCloseConfirm} disabled={isSharing}>
                  {t("common.actions.cancel")}
               </Button>

               <Button
                  variant="contained"
                  onClick={handleConfirmShare}
                  disabled={isSharing}
               >
                  {isSharing ? t("leads.share.creating") : t("common.actions.share")}
               </Button>
            </DialogActions>
         </AppDialog>

         <AppDialog
            open={Boolean(shareLink)}
            onClose={handleCloseLinkDialog}
            fullWidth
            maxWidth="sm"
         >
            <DialogTitle>{t("leads.share.link")}</DialogTitle>

            <DialogContent>
               <DialogContentText sx={{ mb: 2 }}>
                  {t("leads.share.hint")}
               </DialogContentText>

               <TextField value={shareLink} fullWidth size="small" disabled />

               {shareExpiresAt && (
                  <Typography
                     variant="body2"
                     color="text.secondary"
                     sx={{ mt: 1.5 }}
                  >
                     {t("leads.share.validUntil")}{' '}
                     {formatApiDate(shareExpiresAt)}
                  </Typography>
               )}
            </DialogContent>

            <DialogActions sx={{ px: 3, pb: 2 }}>
               <Button onClick={handleCloseLinkDialog}>{t("common.actions.close")}</Button>

               <Button variant="outlined" onClick={handleCopyLink}>
                  {isCopied ? t("common.actions.copied") : t("common.actions.copy")}
               </Button>

               <Button variant="contained" onClick={handleOpenLink}>
                  {t("common.actions.goTo")}
               </Button>
            </DialogActions>
         </AppDialog>
      </>
   );
}

LeadShareButton.propTypes = {
   leadId: PropTypes.oneOfType([PropTypes.string, PropTypes.number])
      .isRequired,
};
