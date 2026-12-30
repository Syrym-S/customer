import { useEffect, useState } from 'react';
// React: useEffect, useState — локальное состояние, эффекты и мемоизация компонента
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса

import {
   Box,
   Alert,
   Button,
   DialogActions,
   DialogContent,
   DialogTitle,
   Stack,
   Typography,
} from '@mui/material';
// MUI: Box, Alert, Button, DialogActions, DialogContent, DialogTitle, Stack, Typography —
//    готовые элементы вёрстки
import MarkEmailUnreadRoundedIcon from '@mui/icons-material/MarkEmailUnreadRounded';
// Иконка MarkEmailUnreadRounded из набора MUI

import { resendEmailVerification } from '../api/email-verification.api';
// resendEmailVerification — запросы к API

import {
   getEmailVerificationCooldownLeft,
   getResendVerificationMessage,
   startEmailVerificationCooldown,
} from '../model/email-verification.helpers';
// getEmailVerificationCooldownLeft, getResendVerificationMessage,
//    startEmailVerificationCooldown — из email-verification.helpers
import { AppDialog } from '../../../shared/ui/AppDialog';
// AppDialog — дочерний компонент

/**
 * Модальное окно верификации.
 *
 * @param {object} props
 * @param {object} [props.open]
 * @param {object} [props.onClose]
 * @returns {JSX.Element}
 */
export function EmailVerificationModal({ open, onClose }) {
   const { t } = useTranslation();

   const [isSending, setIsSending] = useState(false);
   const [sendError, setSendError] = useState('');
   const [sendSuccess, setSendSuccess] = useState('');
   const [cooldownLeft, setCooldownLeft] = useState(0);

   async function handleResendVerification() {
      if (cooldownLeft > 0 || isSending) {
         return;
      }

      try {
         setIsSending(true);
         setSendError('');
         setSendSuccess('');

         const response = await resendEmailVerification();

         setSendSuccess(getResendVerificationMessage(response));
         setCooldownLeft(startEmailVerificationCooldown());
      } catch (error) {
         setSendError(
            error.response?.data?.message ||
               error.response?.data?.error ||
               error.message ||
               t("verification.sendFailed"),
         );
      } finally {
         setIsSending(false);
      }
   }

   useEffect(() => {
      if (!open) {
         return undefined;
      }

      setCooldownLeft(getEmailVerificationCooldownLeft());

      const intervalId = window.setInterval(() => {
         setCooldownLeft(getEmailVerificationCooldownLeft());
      }, 1000);

      return () => {
         window.clearInterval(intervalId);
      };
   }, [open]);

   useEffect(() => {
      if (!open) {
         setSendError('');
         setSendSuccess('');
      }
   }, [open]);

   return (
      <AppDialog open={open} onClose={onClose} fullWidth maxWidth='xs'>
         <DialogTitle sx={{ px: 3, pt: 3, pb: 2 }}>
            <Stack direction='row' spacing={1.75} sx={{alignItems: 'center'}}>
               <Box
                  sx={{
                     width: 44,
                     height: 44,
                     borderRadius: '50%',
                     display: 'flex',
                     alignItems: 'center',
                     justifyContent: 'center',
                     bgcolor: 'warning.light',
                     color: 'warning.contrastText',
                     flexShrink: 0,
                  }}
               >
                  <MarkEmailUnreadRoundedIcon />
               </Box>

               <Box sx={{ minWidth: 0 }}>
                  <Typography
                     variant='h6'
                     component='div'
                     sx={{
                        fontWeight: 500,
                        fontSize: {
                           xs: 18,
                           sm: 20,
                        },
                        lineHeight: 1,
                     }}
                  >
                     {t("verification.emailNotConfirmed")}
                  </Typography>
               </Box>
            </Stack>
         </DialogTitle>

         <DialogContent>
            <Stack spacing={2}>
               <Alert
                  severity='warning'
                  variant='outlined'
                  sx={{
                     borderRadius: 2,
                  }}
               >
                  {t("verification.hint")}
               </Alert>

               {cooldownLeft > 0 && (
                  <Typography color='text.secondary' fontSize={13}>
                     {t("verification.resendAvailable", { seconds: cooldownLeft })}
                  </Typography>
               )}

               {sendError && <Alert severity='error'>{sendError}</Alert>}

               {sendSuccess && <Alert severity='success'>{sendSuccess}</Alert>}
            </Stack>
         </DialogContent>

         <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={onClose} disabled={isSending}>
               {t("common.actions.close")}
            </Button>

            <Button
               variant='contained'
               onClick={handleResendVerification}
               disabled={isSending || cooldownLeft > 0}
               sx={{
                  minWidth: 156,
               }}
            >
               {isSending
                  ? t("common.actions.sending")
                  : cooldownLeft > 0
                    ? t("verification.cooldown", { seconds: cooldownLeft })
                    : t("common.actions.send")}
            </Button>
         </DialogActions>
      </AppDialog>
   );
}
