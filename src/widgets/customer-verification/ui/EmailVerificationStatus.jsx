import { useEffect, useState } from 'react';
// React: useEffect, useState — локальное состояние, эффекты и мемоизация компонента
import { useTranslation } from "react-i18next";
// react-i18next: useTranslation — перевод подписей интерфейса

import {
   Alert,
   Button,
   CircularProgress,
   Stack,
   Typography,
} from '@mui/material';
// MUI: Alert, Button, CircularProgress, Stack, Typography — готовые элементы вёрстки

import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
// Иконка CheckCircleOutlineRounded из набора MUI
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';
// Иконка ErrorOutlineRounded из набора MUI

import { fetchEmailVerificationStatus } from '../api/email-verification.api';
// fetchEmailVerificationStatus — запросы к API

import {
   getIsEmailVerified,
   openEmailVerificationModal,
   subscribeToEmailVerificationStatusChanged,
} from '../model/email-verification.helpers';
// getIsEmailVerified, openEmailVerificationModal,
//    subscribeToEmailVerificationStatusChanged — из email-verification.helpers

/**
 * Индикатор статуса верификации.
 * @returns {JSX.Element}
 */
export function EmailVerificationStatus() {
   const { t } = useTranslation();

   const [isVerified, setIsVerified] = useState(null);
   const [isLoading, setIsLoading] = useState(false);
   const [loadError, setLoadError] = useState('');

   async function loadStatus() {
      try {
         setIsLoading(true);
         setLoadError('');

         const response = await fetchEmailVerificationStatus();

         setIsVerified(getIsEmailVerified(response));
      } catch (error) {
         setLoadError(
            error.response?.data?.message ||
               error.response?.data?.error ||
               error.message ||
               t("verification.checkFailed"),
         );
      } finally {
         setIsLoading(false);
      }
   }

   useEffect(() => {
      loadStatus();

      return subscribeToEmailVerificationStatusChanged((event) => {
         setIsVerified(Boolean(event.detail?.isVerified));
      });
   }, []);

   const wrapperSx = {
      px: 1.5,
      py: 1,
      border: '1px solid',
      borderColor: 'divider',
      borderRadius: 1.5,
   };

   if (isLoading) {
      return (
         <Stack direction="row" alignItems="center" spacing={1} sx={wrapperSx}>
            <CircularProgress size={16} />
            <Typography
               color="text.secondary"
               sx={{ fontSize: 14, lineHeight: 1.4 }}
            >
               {t("verification.checking")}
            </Typography>
         </Stack>
      );
   }

   if (loadError) {
      return (
         <Alert severity="error" sx={{ py: 0.5 }}>
            {loadError}
         </Alert>
      );
   }

   if (isVerified === true) {
      return (
         <Stack
            direction="row"
            alignItems="center"
            spacing={0.75}
            sx={wrapperSx}
         >
            <CheckCircleOutlineRoundedIcon
               color="success"
               sx={{ fontSize: 18 }}
            />
            <Typography
               color="text.secondary"
               sx={{ fontSize: 14, lineHeight: 1.4 }}
            >
               {t("verification.emailConfirmed")}
            </Typography>
         </Stack>
      );
   }

   if (isVerified === false) {
      return (
         <Stack
            direction="row"
            sx={{
               ...wrapperSx,
               alignItems: 'center',
               justifyContent: 'space-between',
               flexWrap: 'wrap',
               width: '100%',
               borderColor: 'warning.main',
               backgroundColor: 'warning.50',
            }}
         >
            <Stack direction="row" alignItems="center" spacing={0.75}>
               <ErrorOutlineRoundedIcon color="warning" sx={{ fontSize: 18 }} />
               <Typography
                  color="text.secondary"
                  sx={{ fontSize: 14, lineHeight: 1.4 }}
               >
                  {t("verification.emailNotConfirmed")}
               </Typography>
            </Stack>
            <Button
               size="small"
               variant="text"
               onClick={openEmailVerificationModal}
               sx={{
                  minWidth: 'auto',
                  height: 24,
                  minHeight: 24,
                  px: 1,
                  py: 0,
                  fontSize: 13,
               }}
            >
               {t("common.actions.confirm")}
            </Button>
         </Stack>
      );
   }

   return null;
}
